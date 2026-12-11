import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { computeDiscountPercent, serializeService } from '@/server/services/catalogue.service';
import { engagementItemSchema } from '@/server/services/engagement.service';
import { computeReservationPricing } from '@/server/services/reservation.service';
import {
  parseStoreOrderPayload,
  verifyStoreWebhookSignature,
} from '@/server/services/sales-wallet.service';

describe('Unit: Business service serialization', () => {
  it('preserves exact pricePaise, capacity, inclusions, exclusions, and cancellationPolicy', () => {
    const serialized = serializeService({
      id: '11111111-1111-4111-8111-111111111111',
      organisationId: '22222222-2222-4222-8222-222222222222',
      branchId: null,
      categoryId: null,
      title: '4 Seat Table',
      description: 'Reserved dining table for 4 guests',
      durationMin: 90,
      defaultCapacity: 6,
      basePricePaise: 49900,
      mrpPaise: 69900,
      currency: 'INR',
      inclusionsJson: JSON.stringify(['Welcome drink', 'Priority seating']),
      exclusionsJson: JSON.stringify(['Valet parking']),
      policyId: null,
      cancellationPolicyText: 'Free cancellation up to 12 hours before slot.',
      status: 'ACTIVE',
      requiresApproval: false,
      createdAt: '2026-12-09T10:00:00.000Z',
      updatedAt: '2026-12-09T10:00:00.000Z',
    });

    expect(serialized.pricePaise).toBe(49900);
    expect(serialized.mrpPaise).toBe(69900);
    expect(serialized.capacity).toBe(6);
    expect(serialized.inclusions).toEqual(['Welcome drink', 'Priority seating']);
    expect(serialized.exclusions).toEqual(['Valet parking']);
    expect(serialized.cancellationPolicy).toBe('Free cancellation up to 12 hours before slot.');
  });

  it('handles malformed inclusions/exclusions JSON and null cancellationPolicy safely', () => {
    const serialized = serializeService({
      id: '11111111-1111-4111-8111-111111111111',
      organisationId: '22222222-2222-4222-8222-222222222222',
      branchId: null,
      categoryId: null,
      title: 'Fallback Check',
      description: 'Checks safe fallback behavior',
      durationMin: 60,
      defaultCapacity: 4,
      basePricePaise: 49900,
      mrpPaise: null,
      currency: 'INR',
      inclusionsJson: 'not-valid-json',
      exclusionsJson: '{}',
      policyId: null,
      cancellationPolicyText: null,
      status: 'ACTIVE',
      requiresApproval: false,
      createdAt: '2026-12-09T10:00:00.000Z',
      updatedAt: '2026-12-09T10:00:00.000Z',
    });

    expect(serialized.inclusions).toEqual([]);
    expect(serialized.exclusions).toEqual([]);
    expect(serialized.cancellationPolicy).toBe('Free cancellation up to 24 hours before slot.');
  });

  it('computes discountPercent and savingsPaise accurately', () => {
    expect(computeDiscountPercent(120000, 96000)).toBe(20);
    expect(computeDiscountPercent(null, 96000)).toBe(0);
    expect(computeDiscountPercent(96000, 96000)).toBe(0);

    const validItem = engagementItemSchema.safeParse({
      itemType: 'service',
      itemId: '11111111-1111-4111-8111-111111111111',
    });
    expect(validItem.success).toBe(true);

    const invalidItem = engagementItemSchema.safeParse({
      itemType: 'invalid',
      itemId: 'not-a-uuid',
    });
    expect(invalidItem.success).toBe(false);
  });

  it('computes reservation pricing totals and savings in paise', () => {
    const discounted = computeReservationPricing(249900, 320000, 2);
    expect(discounted).toEqual({
      originalPricePaise: 640000,
      payablePaise: 499800,
      savingsPaise: 140200,
      discountPercent: 22,
      currency: 'INR',
    });

    const noDiscount = computeReservationPricing(199900, null, 1);
    expect(noDiscount).toEqual({
      originalPricePaise: 199900,
      payablePaise: 199900,
      savingsPaise: 0,
      discountPercent: 0,
      currency: 'INR',
    });
  });

  it('verifies HMAC signatures and parses payloads for custom, Shopify, and WooCommerce webhooks', () => {
    const secret = 'test-webhook-secret';
    const rawBody = JSON.stringify({
      id: 98765,
      total_price: '2499.00',
      discount_codes: [{ code: 'glow-ananya' }],
      line_items: [{ quantity: 2 }, { quantity: 1 }],
    });

    const shopifySig = createHmac('sha256', secret).update(rawBody, 'utf8').digest('base64');
    expect(
      verifyStoreWebhookSignature({
        secret,
        rawBody,
        signatureHeader: shopifySig,
        provider: 'shopify',
      })
    ).toBe(true);
    expect(
      verifyStoreWebhookSignature({
        secret,
        rawBody,
        signatureHeader: 'wrong',
        provider: 'shopify',
      })
    ).toBe(false);

    const parsedShopify = parseStoreOrderPayload(JSON.parse(rawBody), 'shopify');
    expect(parsedShopify.promoCode).toBe('GLOW-ANANYA');
    expect(parsedShopify.quantity).toBe(3);
    expect(parsedShopify.grossAmountRupees).toBe('2499.00');
    expect(parsedShopify.orderReference).toBe('98765');

    const parsedWoo = parseStoreOrderPayload(
      {
        id: 4455,
        total: '1199.00',
        coupon_lines: [{ code: 'rohan15' }],
        line_items: [{ quantity: 2 }],
      },
      'woocommerce'
    );
    expect(parsedWoo.promoCode).toBe('ROHAN15');
    expect(parsedWoo.quantity).toBe(2);
    expect(parsedWoo.grossAmountRupees).toBe('1199.00');
    expect(parsedWoo.orderReference).toBe('4455');
  });
});
