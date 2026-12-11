import { createHmac, timingSafeEqual } from 'node:crypto';
import { getEnv } from '@/lib/env';
import type {
  CreatePaymentIntentInput,
  PaymentIntentResult,
  PaymentProvider,
  RefundPaymentInput,
  RefundPaymentResult,
  VerifiedWebhookEvent,
} from './provider';

export class RazorpayPaymentProvider implements PaymentProvider {
  readonly name = 'razorpay';

  private getCredentials() {
    const env = getEnv();
    if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
      throw new Error('RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be configured.');
    }
    return {
      keyId: env.RAZORPAY_KEY_ID,
      keySecret: env.RAZORPAY_KEY_SECRET,
      webhookSecret: env.RAZORPAY_WEBHOOK_SECRET || env.WEBHOOK_HMAC_SECRET,
    };
  }

  private authHeader(): string {
    const { keyId, keySecret } = this.getCredentials();
    return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;
  }

  async createPaymentIntent(input: CreatePaymentIntentInput): Promise<PaymentIntentResult> {
    if (!Number.isInteger(input.amountPaise) || input.amountPaise <= 0) {
      throw new Error('amountPaise must be a positive integer');
    }

    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: this.authHeader(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: input.amountPaise,
        currency: input.currency,
        receipt: input.bookingId.slice(0, 40),
        notes: { bookingId: input.bookingId },
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Razorpay order creation failed (${res.status}): ${errText}`);
    }

    const order = (await res.json()) as { id: string; amount: number; currency: 'INR' };
    return {
      provider: this.name,
      providerOrderId: order.id,
      providerPaymentId: null,
      amountPaise: order.amount,
      currency: order.currency,
      status: 'CREATED',
    };
  }

  async getPaymentStatus(providerOrderId: string): Promise<PaymentIntentResult> {
    const res = await fetch(
      `https://api.razorpay.com/v1/orders/${encodeURIComponent(providerOrderId)}`,
      { headers: { Authorization: this.authHeader() } }
    );
    if (!res.ok) {
      throw new Error(`Razorpay order fetch failed (${res.status})`);
    }
    const order = (await res.json()) as { id: string; amount: number; status: string };
    return {
      provider: this.name,
      providerOrderId: order.id,
      providerPaymentId: null,
      amountPaise: order.amount,
      currency: 'INR',
      status: order.status === 'paid' ? 'CAPTURED' : 'PENDING',
    };
  }

  async refundPayment(input: RefundPaymentInput): Promise<RefundPaymentResult> {
    const res = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(input.providerPaymentId)}/refund`,
      {
        method: 'POST',
        headers: {
          Authorization: this.authHeader(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: input.amountPaise,
          notes: input.reason ? { reason: input.reason } : undefined,
        }),
      }
    );
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Razorpay refund failed (${res.status}): ${errText}`);
    }
    const refund = (await res.json()) as { id: string; amount: number; status: string };
    return {
      provider: this.name,
      providerRefundId: refund.id,
      amountPaise: refund.amount,
      status: refund.status === 'processed' ? 'REFUNDED' : 'PENDING',
    };
  }

  verifyWebhookSignature(rawBody: string, signatureHeader: string | null): boolean {
    if (!signatureHeader) return false;
    const { webhookSecret } = this.getCredentials();
    const expected = createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
    const a = Buffer.from(signatureHeader.trim(), 'utf8');
    const b = Buffer.from(expected, 'utf8');
    return a.length === b.length && timingSafeEqual(a, b);
  }

  parseWebhookEvent(rawBody: string): VerifiedWebhookEvent {
    const body = JSON.parse(rawBody) as {
      event?: string;
      created_at?: number;
      payload?: {
        payment?: {
          entity?: { id?: string; order_id?: string; amount?: number };
        };
      };
    };
    const paymentEntity = body.payload?.payment?.entity;
    if (!body.event || !paymentEntity?.id || !paymentEntity?.order_id) {
      throw new Error('Malformed Razorpay webhook payload');
    }

    const mappedType: VerifiedWebhookEvent['type'] =
      body.event === 'payment.captured'
        ? 'payment.captured'
        : body.event === 'refund.processed'
          ? 'refund.processed'
          : 'payment.failed';

    return {
      provider: this.name,
      eventId: `${body.event}_${paymentEntity.id}`,
      type: mappedType,
      paymentId: paymentEntity.id,
      orderId: paymentEntity.order_id,
      amountPaise: Number(paymentEntity.amount ?? 0),
      currency: 'INR',
      occurredAt: body.created_at
        ? new Date(body.created_at * 1000).toISOString()
        : new Date().toISOString(),
    };
  }
}
