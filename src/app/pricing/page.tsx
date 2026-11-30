import React from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';

export const metadata = {
  title: 'Pricing & Platform Fees',
  description:
    'Free for Customers and Creators. Performance-only 10% fee on settled commissions for D2C Businesses.',
};

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-10 py-4">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-medium text-brand-600">Transparent INR pricing</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink-950 sm:text-4xl">
          Simple, performance-only pricing
        </h1>
        <p className="mt-2 text-sm text-ink-600">
          Zero agency retainers or listing fees. Businesses pay only when a creator’s promo code drives a verified sale.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Customer */}
        <div className="surface-card flex flex-col justify-between border-brand-200 p-6">
          <div className="space-y-4">
            <p className="text-xs font-medium text-brand-700">For Customers</p>
            <p className="text-3xl font-semibold tracking-tight text-ink-950 tabular-nums">
              ₹0 <span className="text-sm font-normal text-ink-500">forever free</span>
            </p>
            <p className="text-xs text-ink-600">
              Discover verified offers and proof-backed recommendations at no cost.
            </p>
            <ul className="space-y-2.5 text-xs text-ink-700">
              {[
                'Verified creator promo codes',
                'Clear buyer discount % and retail MRP',
                'Value Passport to save & track offers',
                'Submit structured proof reviews',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link
            href="/register?role=CUSTOMER"
            className="btn-secondary mt-6 w-full justify-center text-xs"
          >
            Create Customer account
          </Link>
        </div>

        {/* Creator */}
        <div className="surface-card flex flex-col justify-between border-creator-200 p-6">
          <div className="space-y-4">
            <p className="text-xs font-medium text-creator-800">For Creators</p>
            <p className="text-3xl font-semibold tracking-tight text-ink-950 tabular-nums">
              ₹0 <span className="text-sm font-normal text-ink-500">0% commission cut</span>
            </p>
            <p className="text-xs text-ink-600">
              Keep 100% of every advertised product commission you earn.
            </p>
            <ul className="space-y-2.5 text-xs text-ink-700">
              {[
                'Unlimited campaign enrollments',
                'Personal promo codes + /r/CODE short-links',
                'Public creator portfolio (/creators/handle)',
                'UPI & Bank IMPS withdrawals from ₹200',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-creator-700" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link
            href="/register?role=INFLUENCER"
            className="btn-primary mt-6 w-full justify-center text-xs"
          >
            Create free Creator account
          </Link>
        </div>

        {/* Business */}
        <div className="surface-card flex flex-col justify-between border-business-200 p-6">
          <div className="space-y-4">
            <p className="text-xs font-medium text-business-600">
              For D2C Brands &amp; Businesses
            </p>
            <p className="text-3xl font-semibold tracking-tight text-ink-950 tabular-nums">
              10% fee <span className="text-sm font-normal text-ink-500">on commissions</span>
            </p>
            <p className="text-xs text-ink-600">
              Only charged when an approved creator’s code generates a verified sale.
            </p>
            <ul className="space-y-2.5 text-xs text-ink-700">
              {[
                '₹0 monthly subscription or listing fee',
                'Fixed ₹/unit or % commission rules',
                'HMAC Store Webhooks & Bulk CSV Import',
                '7-day return clearance & 1-click reversal',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-business-600" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link
            href="/register?role=BUSINESS"
            className="btn-primary mt-6 w-full justify-center text-xs"
          >
            List your first product
          </Link>
        </div>
      </div>

      {/* Transparent payout calculation example */}
      <section className="surface-card p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-ink-950">
          How payouts &amp; fees are calculated
        </h2>
        <p className="mt-1 text-xs text-ink-600">
          Example of a single verified order on a ₹1,000 product with a ₹200 fixed creator commission:
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-creator-200 bg-surface-creator p-4">
            <p className="text-xs font-medium text-creator-800">Creator receives</p>
            <p className="mt-1 text-2xl font-semibold text-creator-950 tabular-nums">₹200.00</p>
            <p className="mt-1 text-[11px] text-creator-800">
              100% of advertised commission
            </p>
          </div>

          <div className="rounded-xl border border-ink-200 bg-ink-50 p-4">
            <p className="text-xs font-medium text-ink-600">Platform fee (10%)</p>
            <p className="mt-1 text-2xl font-semibold text-ink-950 tabular-nums">₹20.00</p>
            <p className="mt-1 text-[11px] text-ink-600">
              10% of the ₹200 commission
            </p>
          </div>

          <div className="rounded-xl border border-business-200 bg-surface-business p-4">
            <p className="text-xs font-medium text-business-600">Business wallet debit</p>
            <p className="mt-1 text-2xl font-semibold text-business-700 tabular-nums">₹220.00</p>
            <p className="mt-1 text-[11px] text-business-600">
              Reversed cleanly if order is refunded during 7-day hold
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
