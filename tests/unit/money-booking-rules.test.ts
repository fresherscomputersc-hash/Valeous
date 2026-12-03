import { describe, expect, it } from 'vitest';
import { MockPaymentProvider } from '@/server/payments/mock-provider';
import { maskEmail, maskPhone, FOUR_EYES_THRESHOLD_PAISE } from '@/server/services/admin.service';
import {
  ALLOWED_BOOKING_TRANSITIONS,
  assertValidBookingTransition,
} from '@/server/services/booking.service';
import { ALLOWED_CAMPAIGN_TRANSITIONS } from '@/server/services/campaign.service';
import {
  calculateCommissionSplit,
  postBalancedLedgerTransaction,
} from '@/server/services/ledger.service';
import {
  formatIstTimestamp,
  requestCreatorWithdrawal,
  requestOrganisationPayout,
} from '@/server/services/passport.service';
import { computeRefundAmountPaise } from '@/server/services/refund.service';
import { createReservationHold, HOLD_TTL_SECONDS } from '@/server/services/reservation.service';

describe('Unit (VLS-308): Money, Booking, Ledger, Refund, Payment & Masking Rules', () => {
  it('validates 12-state booking state machine transitions & rejects invalid ones', () => {
    expect(() => assertValidBookingTransition('Draft', 'Held')).not.toThrow();
    expect(() => assertValidBookingTransition('Held', 'Pending Payment')).not.toThrow();
    expect(() => assertValidBookingTransition('Pending Payment', 'Pending Approval')).not.toThrow();
    expect(() => assertValidBookingTransition('Pending Payment', 'Confirmed')).not.toThrow();
    expect(() => assertValidBookingTransition('Confirmed', 'Checked In')).not.toThrow();
    expect(() => assertValidBookingTransition('Checked In', 'Completed')).not.toThrow();
    expect(() => assertValidBookingTransition('Completed', 'Closed')).not.toThrow();
    expect(() => assertValidBookingTransition('Completed', 'Disputed')).not.toThrow();
    expect(() => assertValidBookingTransition('Disputed', 'Refunded')).not.toThrow();
    expect(() => assertValidBookingTransition('Refund Pending', 'Refunded')).not.toThrow();
    expect(() => assertValidBookingTransition('Refunded', 'Closed')).not.toThrow();

    expect(Object.keys(ALLOWED_BOOKING_TRANSITIONS)).toHaveLength(12);
    expect(() => assertValidBookingTransition('Draft', 'Confirmed')).toThrow(/Cannot transition/);
    expect(() => assertValidBookingTransition('Closed', 'Refunded')).toThrow(/Cannot transition/);
    expect(() =>
      assertValidBookingTransition('Draft', 'InvalidState' as unknown as 'Held')
    ).toThrow(/Unknown booking state/);
  });

  it('defines complete 10-stage campaign transition graph', () => {
    expect(Object.keys(ALLOWED_CAMPAIGN_TRANSITIONS)).toEqual([
      'Create',
      'Publish',
      'Apply',
      'Select',
      'Agree',
      'Submit',
      'Review',
      'Revise',
      'Complete',
      'Pay',
    ]);
    expect(ALLOWED_CAMPAIGN_TRANSITIONS.Review).toEqual(['Revise', 'Complete']);
    expect(ALLOWED_CAMPAIGN_TRANSITIONS.Pay).toEqual([]);
  });

  it('computes commission splits and rejects invalid ledger drafts strictly', async () => {
    const split = calculateCommissionSplit(180_000, 1000, 4000);
    expect(split).toEqual({
      eligibleNetPaise: 180_000,
      totalCommissionPaise: 18_000,
      creatorPaise: 7_200,
      platformPaise: 10_800,
      businessNetPaise: 162_000,
    });

    expect(() => calculateCommissionSplit(-100)).toThrow(/non-negative integer/);
    expect(() => calculateCommissionSplit(10.5)).toThrow(/non-negative integer/);

    await expect(
      postBalancedLedgerTransaction({
        kind: 'TOO_FEW',
        entries: [
          {
            accountCode: 'PAYMENT_CLEARING',
            accountType: 'ASSET',
            ownerType: 'PLATFORM',
            ownerId: 'platform',
            direction: 'D',
            amountPaise: 100,
          },
        ],
      })
    ).rejects.toThrow(/at least 2 entries/);

    await expect(
      postBalancedLedgerTransaction({
        kind: 'ZERO_AMT',
        entries: [
          {
            accountCode: 'PAYMENT_CLEARING',
            accountType: 'ASSET',
            ownerType: 'PLATFORM',
            ownerId: 'platform',
            direction: 'D',
            amountPaise: 0,
          },
          {
            accountCode: 'BUSINESS_PAYABLE',
            accountType: 'LIABILITY',
            ownerType: 'ORGANISATION',
            ownerId: 'org-1',
            direction: 'C',
            amountPaise: 0,
          },
        ],
      })
    ).rejects.toThrow(/positive integer/);
  });

  it('computes cancellation refunds safely from policy snapshots', () => {
    expect(computeRefundAmountPaise(212_400, JSON.stringify({ refundPercent: 100 }))).toBe(212_400);
    expect(computeRefundAmountPaise(212_400, JSON.stringify({ refundPercent: 50 }))).toBe(106_200);
    expect(computeRefundAmountPaise(212_400, JSON.stringify({ refundPercent: 0 }))).toBe(0);
    expect(computeRefundAmountPaise(212_400, 'not-json')).toBe(212_400);
    expect(computeRefundAmountPaise(212_400, JSON.stringify({ refundPercent: 150 }))).toBe(212_400);
  });

  it('validates MockPaymentProvider signing, replay window, intents, and simulated scenarios', async () => {
    const provider = new MockPaymentProvider();

    await expect(
      provider.createPaymentIntent({
        bookingId: 'bk-1',
        amountPaise: 0,
        currency: 'INR',
        idempotencyKey: 'k1',
      })
    ).rejects.toThrow(/positive integer/);

    const intent = await provider.createPaymentIntent({
      bookingId: '12345678-1111-4111-8111-111111111111',
      amountPaise: 212_400,
      currency: 'INR',
      idempotencyKey: 'k2',
    });
    expect(intent.status).toBe('CREATED');

    const status = await provider.getPaymentStatus(intent.providerOrderId);
    expect(status.status).toBe('CAPTURED');

    const ref = await provider.refundPayment({
      providerPaymentId: 'pay_123',
      amountPaise: 212_400,
      idempotencyKey: 'r1',
      reason: 'Customer cancel',
    });
    expect(ref.status).toBe('REFUNDED');

    const simOk = provider.buildSimulatedWebhook({
      scenario: 'success',
      orderId: intent.providerOrderId,
      amountPaise: 212_400,
    });
    expect(provider.verifyWebhookSignature(simOk.rawBody, simOk.signatureHeader)).toBe(true);
    expect(provider.verifyWebhookSignature(simOk.rawBody, null)).toBe(false);
    expect(provider.verifyWebhookSignature(simOk.rawBody, 'invalid')).toBe(false);

    // Expired timestamp outside 300s replay window must fail
    const oldSig = provider.signWebhookPayload(simOk.rawBody, Math.floor(Date.now() / 1000) - 600);
    expect(provider.verifyWebhookSignature(simOk.rawBody, oldSig)).toBe(false);

    // Wrong digest length must fail timingSafeEqual check
    expect(
      provider.verifyWebhookSignature(simOk.rawBody, `t=${Math.floor(Date.now() / 1000)},v1=abc`)
    ).toBe(false);

    expect(provider.parseWebhookEvent(simOk.rawBody).eventId).toBe(simOk.event.eventId);
    expect(() => provider.parseWebhookEvent(JSON.stringify({ type: 'incomplete' }))).toThrow(
      /Malformed mock webhook/
    );

    const simDup = provider.buildSimulatedWebhook({
      scenario: 'duplicate',
      orderId: intent.providerOrderId,
      amountPaise: 212_400,
    });
    expect(simDup.event.eventId).toContain('evt_dup_');
  });

  it('validates hold preconditions, payout minimums, IST formatter, and PII masking helpers', async () => {
    expect(HOLD_TTL_SECONDS).toBe(300);
    expect(FOUR_EYES_THRESHOLD_PAISE).toBe(100_000);
    expect(formatIstTimestamp(new Date('2026-12-01T12:00:00.000Z'))).toContain('2026');

    expect(maskEmail('biswas.qa@valueous.in')).toBe('bi***@valueous.in');
    expect(maskEmail('invalid')).toBe('***');
    expect(maskPhone(null)).toBeNull();
    expect(maskPhone('1234')).toBe('****');
    expect(maskPhone('+919876543210')).toBe('+91******3210');

    await expect(createReservationHold('u1', 'short', {})).rejects.toMatchObject({
      status: 400,
      code: 'VALIDATION_ERROR',
    });
    await expect(
      createReservationHold('u1', 'valid-idem-key-01', { slotId: 'not-uuid', quantity: 1 })
    ).rejects.toMatchObject({
      status: 400,
      code: 'VALIDATION_ERROR',
    });

    await expect(
      requestCreatorWithdrawal({ creatorId: 'c1', actorUserId: 'u1', amountPaise: 10_000 })
    ).rejects.toMatchObject({
      status: 400,
      code: 'PAYOUT_BELOW_MINIMUM',
    });

    await expect(
      requestOrganisationPayout({ organisationId: 'o1', actorUserId: 'u1', amountPaise: 0 })
    ).rejects.toMatchObject({
      status: 400,
      code: 'VALIDATION_ERROR',
    });
  });
});
