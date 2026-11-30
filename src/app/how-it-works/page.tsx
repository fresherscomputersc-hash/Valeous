import React from 'react';
import Link from 'next/link';
import { Briefcase, CheckCircle2, Link2, ShieldCheck, Ticket, Wallet } from 'lucide-react';

export const metadata = {
  title: 'How VALUEOUS Works',
};

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-10 py-4">
      <div className="text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-ink-950 sm:text-4xl">
          How VALUEOUS works
        </h1>
        <p className="mt-2 text-sm text-ink-600">
          Transparent promo-code performance marketing for Brands and Creators.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {[
          {
            icon: Briefcase,
            title: '1. Brands list products & fund wallet',
            body: 'Businesses post products with either a Fixed ₹ per-unit payout or a Percentage (%) commission, plus an optional buyer discount %, and top up their Campaign Wallet.',
          },
          {
            icon: CheckCircle2,
            title: '2. Creators apply & get approved',
            body: 'Creators pitch how they will promote the product. Brands inspect the creator’s public portfolio (/creators/handle) and approve with 1 click.',
          },
          {
            icon: Link2,
            title: '3. Tracked code + /r/CODE short-link',
            body: 'Approved creators get a clean promo code (e.g. GLOW-ANANYA), a click-tracked /r/GLOW-ANANYA redirect link, and an ASCI-compliant #ad caption.',
          },
          {
            icon: Ticket,
            title: '4. Automated webhook, CSV or counter sync',
            body: 'Customer orders sync automatically via HMAC-signed Store Webhooks, Bulk CSV import, or manual counter entry with duplicate-order protection.',
          },
          {
            icon: ShieldCheck,
            title: '5. Optional 7-day return clearance',
            body: 'Brands can settle commissions immediately or use a 7-day return/COD clearance hold so cancelled orders can be cleanly refunded.',
          },
          {
            icon: Wallet,
            title: '6. UPI / Bank withdrawals + UTR slips',
            body: 'Creators withdraw available balances straight to verified UPI IDs or Bank IMPS accounts and download printable UTR payout vouchers.',
          },
        ].map((step) => (
          <div key={step.title} className="surface-card space-y-2 p-6">
            <step.icon className="h-5 w-5 text-brand-600" />
            <h2 className="text-base font-semibold text-ink-950">{step.title}</h2>
            <p className="text-xs leading-relaxed text-ink-600">{step.body}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/register?role=BUSINESS" className="btn-primary text-xs">
          Start as a business
        </Link>
        <Link href="/register?role=INFLUENCER" className="btn-secondary text-xs">
          Join as a creator
        </Link>
      </div>
    </div>
  );
}
