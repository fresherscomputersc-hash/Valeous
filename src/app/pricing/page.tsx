import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, Wallet } from 'lucide-react';

export const metadata = {
  title: 'Pricing & Platform Fees',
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
    </div>
  );
}
