import React from 'react';
import Link from 'next/link';
import { Mail, MapPin, ShieldCheck } from 'lucide-react';

export const metadata = {
  title: 'Contact & Compliance Support',
  description:
    'Contact VALUEOUS for payout support, brand webhook onboarding, GSTIN/PAN verification, or ASCI compliance.',
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 py-4">
      <div>
        <p className="text-xs font-medium text-brand-600">Support &amp; compliance</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-ink-950">
          Support, onboarding &amp; compliance
        </h1>
        <p className="mt-2 text-sm text-ink-600">
          Need help connecting your store webhook, verifying GSTIN/PAN, or reconciling a UTR payout?
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div className="surface-card space-y-2 p-6 text-xs">
          <Mail className="h-5 w-5 text-brand-600" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-ink-950">Creator &amp; payout desk</h2>
          <p className="font-mono text-ink-600">payouts@valueous.local</p>
          <p className="text-ink-500">UPI, Bank IMPS, and UTR voucher queries.</p>
        </div>

        <div className="surface-card space-y-2 p-6 text-xs">
          <ShieldCheck className="h-5 w-5 text-business-600" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-ink-950">Brand webhooks &amp; billing</h2>
          <p className="font-mono text-ink-600">brands@valueous.local</p>
          <p className="text-ink-500">INR wallet top-ups, GSTIN, and store sync.</p>
        </div>

        <div className="surface-card space-y-2 p-6 text-xs">
          <MapPin className="h-5 w-5 text-creator-700" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-ink-950">Operations hub</h2>
          <p className="text-ink-700">Bhubaneswar, Odisha, India</p>
          <p className="text-ink-500">All monetary ledgers settled in INR (₹).</p>
        </div>
      </div>

      <div className="surface-card flex flex-wrap items-center justify-between gap-4 p-6 text-xs">
        <p className="text-ink-600">
          Review our{' '}
          <Link href="/terms" className="font-medium text-brand-600 hover:underline">
            Terms &amp; ASCI Disclosure Rules
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="font-medium text-brand-600 hover:underline">
            Privacy &amp; Data Policy
          </Link>
          .
        </p>
        <Link href="/" className="btn-secondary text-xs">
          Back to Marketplace
        </Link>
      </div>
    </div>
  );
}
