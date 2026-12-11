import { NextRequest, NextResponse } from 'next/server';
import { toErrorResponse } from '@/lib/errors';
import { enforcePersistentRateLimit } from '@/lib/rate-limit';
import { getRequestMeta } from '@/server/auth/session';
import {
  ingestExternalStoreOrderWebhook,
  type StoreWebhookProvider,
} from '@/server/services/sales-wallet.service';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ webhookKey: string }> }
) {
  try {
    const { webhookKey } = await context.params;
    const meta = await getRequestMeta(request);
    await enforcePersistentRateLimit({
      namespace: 'webhook:orders',
      key: `${webhookKey}:${meta.ipAddress}`,
      limit: 120,
      windowMs: 60 * 1000,
    });

    const rawBody = await request.text();
    const shopifySig = request.headers.get('x-shopify-hmac-sha256');
    const wooSig = request.headers.get('x-wc-webhook-signature');
    const customSig = request.headers.get('x-promobridge-signature');

    let provider: StoreWebhookProvider = 'custom';
    let signatureHeader = customSig;
    if (shopifySig) {
      provider = 'shopify';
      signatureHeader = shopifySig;
    } else if (wooSig) {
      provider = 'woocommerce';
      signatureHeader = wooSig;
    }

    const result = await ingestExternalStoreOrderWebhook({
      webhookKey,
      rawBody,
      signatureHeader,
      provider,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    return toErrorResponse(err);
  }
}
