import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, Wallet } from 'lucide-react';

export const metadata = {
  title: 'Pricing & Platform Fees',
  description:
    'Free for Customers and Creators. Performance-only 10% fee on settled commissions for D2C Businesses.',
};

export default function PricingPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="rounded-3xl border border-ink-200 bg-gradient-to-br from-emerald-950 via-creator-900 to-business-700 px-6 py-10 text-white sm:px-10">
        <div className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-creator-200">
            <Wallet className="h-4 w-4" />
            Zero Retainers • 100% Outcome-Based INR Ledger
          </span>
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
            Simple, Performance-Only Pricing
          </h1>
          <p className="text-sm text-creator-100">
            Free forever for Customers and Creators. Businesses pay only when a verified sale or
            booking settles—backed by double-entry accounting in integer paise.
          </p>
        </div>
      </section>

      {/* Live INR Settlement Example */}
      <section className="surface-card bg-surface-warm/70 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-ink-950">
            Live INR Settlement Example (₹1,299 Skincare Order • 15% Off)
          </h2>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-800">
            SUM(Debits) == SUM(Credits)
          </span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-ink-200 bg-white p-4">
            <p className="text-xs font-semibold text-ink-500">Customer Pays</p>
            <p className="mt-1 text-2xl font-black text-brand-700">₹1,104</p>
            <p className="mt-0.5 text-[11px] text-emerald-700 font-semibold">
              Saved ₹195 (15% buyer discount)
            </p>
          </div>
          <div className="rounded-2xl border border-creator-200 bg-creator-50/70 p-4">
            <p className="text-xs font-semibold text-creator-800">Creator Earns</p>
            <p className="mt-1 text-2xl font-black text-creator-900">₹200</p>
            <p className="mt-0.5 text-[11px] text-creator-700 font-semibold">
              100% credited via UPI / IMPS
            </p>
          </div>
          <div className="rounded-2xl border border-business-200 bg-business-50 p-4">
            <p className="text-xs font-semibold text-business-600">Brand Wallet Debit</p>
            <p className="mt-1 text-2xl font-black text-business-700">₹220</p>
            <p className="mt-0.5 text-[11px] text-ink-600 font-semibold">
              ₹200 Creator + ₹20 (10% platform fee)
            </p>
          </div>
        </div>
      </section>

      {/* Plans Grid */}
      <section className="grid gap-6 md:grid-cols-3">
        <div className="surface-card flex flex-col justify-between p-6">
          <div className="space-y-3">
            <p className="text-xs font-extrabold text-brand-700 uppercase">For Customers</p>
            <p className="text-3xl font-black text-ink-950">₹0 Free</p>
            <p className="text-xs text-ink-600">
              Zero booking surcharges. Transparent pricing &amp; policies before checkout.
            </p>
            <ul className="space-y-2 pt-2 text-xs text-ink-700">
              {[
                'Smart Value Passport wallet (IST)',
                '5-minute exclusive slot holds',
                'High-contrast single-use QR pass',
                'Clear refund & cancellation rules',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />

    <div className="mx-auto max-w-5xl space-y-10 py-4">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-ink-950 sm:text-4xl">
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

          <Link href="/customer/explore" className="btn-secondary mt-6 w-full justify-center text-xs">
            Explore Offers
          </Link>
        </div>

        <div className="surface-card flex flex-col justify-between border-creator-300 bg-creator-50/30 p-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold text-creator-800 uppercase">For Creators</p>
              <span className="rounded-full bg-creator-200 px-2.5 py-0.5 text-[10px] font-bold text-creator-950">
                100% Keep
              </span>
            </div>
            <p className="text-3xl font-black text-ink-950">₹0 Forever</p>
            <p className="text-xs text-ink-600">
              Keep 100% of advertised product commissions. Zero withdrawal platform cuts.
            </p>
            <ul className="space-y-2 pt-2 text-xs text-ink-700">
              {[
                'Unlimited campaign enrollments',
                'Custom promo codes + /r/CODE links',
                'Content Studio with ASCI proof badges',
                'UPI & Bank IMPS withdrawals + UTR slips',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />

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

            <Sparkles className="h-4 w-4" />
            Create Free Creator Account
          </Link>
        </div>

        <div className="surface-card flex flex-col justify-between border-business-300 bg-business-50/50 p-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold text-business-700 uppercase">For Businesses</p>
              <span className="rounded-full bg-business-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
                Pay Per Outcome
              </span>
            </div>
            <p className="text-3xl font-black text-ink-950">
              10% <span className="text-sm font-semibold text-ink-600">of commission</span>
            </p>
            <p className="text-xs text-ink-600">
              ₹0 monthly SaaS fee. Only pay when a verified order or slot booking completes.
            </p>
            <ul className="space-y-2 pt-2 text-xs text-ink-700">
              {[
                'Fixed ₹ or % commission rules',
                'HMAC-signed Store Webhooks & CSV import',
                '7-day return protection & refund reversal',
                'KYC, branch/staff & availability calendar',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />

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

            <span>List Your Business</span>
            <ArrowRight className="h-4 w-4" />

            List your first product

          </Link>
        </div>
      </section>

      <div className="flex items-center justify-center gap-2 text-xs font-semibold text-ink-600">
        <ShieldCheck className="h-4 w-4 text-brand-600" />
        <span>Need enterprise volume slabs?</span>
        <Link href="/contact" className="font-bold text-brand-700 hover:underline">
          Contact VALUEOUS Compliance &amp; Partnerships
        </Link>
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
