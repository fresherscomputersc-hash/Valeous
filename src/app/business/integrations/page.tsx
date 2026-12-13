import React from 'react';
import { CheckCircle2, KeyRound, Send } from 'lucide-react';
import { BusinessIntegrationsClient } from '@/features/business/BusinessIntegrationsClient';

export default function BusinessIntegrationsPage() {
  return (
    <div className="space-y-6">
      {/* "How it will work?" Visual Explainer (PDF Page 5) */}
      <section className="surface-card bg-gradient-to-r from-business-50 via-white to-brand-50/50 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-extrabold text-ink-950">
              How Store Order Webhooks Work
            </h1>
            <p className="mt-0.5 text-xs text-ink-600">
              3-step automated attribution from your Shopify, WooCommerce, or custom checkout to
              VALUEOUS.
            </p>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-800">
            Zero Manual Entry
          </span>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-ink-200 bg-white p-4 text-xs">
            <Send className="h-4 w-4 text-brand-600" />
            <p className="mt-2 font-extrabold text-ink-950">
              1. Customer Uses Creator Code
            </p>
            <p className="mt-1 text-ink-600">
              At your store checkout, the buyer applies a Creator promo code (e.g.{' '}
              <code className="font-mono">GLOW-ANANYA</code>).
            </p>
          </div>
          <div className="rounded-xl border border-ink-200 bg-white p-4 text-xs">
            <KeyRound className="h-4 w-4 text-amber-600" />
            <p className="mt-2 font-extrabold text-ink-950">
              2. Your Server Signs Payload (HMAC)
            </p>
            <p className="mt-1 text-ink-600">
              Sign the JSON order body with your secret below and POST to your unique Webhook URL.
            </p>
          </div>
          <div className="rounded-xl border border-ink-200 bg-white p-4 text-xs">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <p className="mt-2 font-extrabold text-ink-950">
              3. Instant Ledger &amp; Payout Credit
            </p>
            <p className="mt-1 text-ink-600">
              VALUEOUS verifies the signature, prevents duplicate orders, and credits the Creator’s
              UPI wallet.
            </p>
          </div>
        </div>
      </section>

      <BusinessIntegrationsClient />
    </div>
  );
}
