import React from 'react';
import Link from 'next/link';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Link2,
  ShieldCheck,
  Ticket,
  User,
  Wallet,
} from 'lucide-react';
import { StepCard } from '@/components/ui/StepCard';

export const metadata = {
  title: 'How VALUEOUS Works',
  description:
    'Understand how Businesses fund INR wallets, Creators share tracked promo codes with ASCI #ad kits, and Customers redeem verified offers.',
};

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-12 py-4">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-medium text-brand-600">Platform workflow</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink-950 sm:text-4xl">
          How VALUEOUS works
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-600">
          A transparent three-step loop connecting Indian D2C brands, creators, and buyers—with every rupee tracked in an INR double-entry ledger.
        </p>
      </div>

      {/* Core 3-step summary */}
      <div className="grid gap-5 md:grid-cols-3">
        <StepCard
          stepNumber="01"
          roleLabel="Business"
          title="List products & fund INR wallet"
          description="Set a fixed ₹ or % commission rule plus an optional buyer discount %. Fund your Campaign Wallet so payouts are ready."
          badgeClass="border-business-200 bg-surface-business text-business-600"
          icon={<Briefcase className="h-4 w-4" />}
        />
        <StepCard
          stepNumber="02"
          roleLabel="Creator"
          title="Enroll & share tracked codes"
          description="Submit a short pitch, get approved, and receive a personal promo code, /r/CODE short-link, and ASCI #ad caption kit."
          badgeClass="border-creator-200 bg-surface-creator text-creator-800"
          icon={<Award className="h-4 w-4" />}
        />
        <StepCard
          stepNumber="03"
          roleLabel="Customer"
          title="Redeem & settle in INR"
          description="Customers redeem verified codes. Orders sync via webhook or CSV, clear optional 7-day return holds, and pay out via UPI/IMPS."
          badgeClass="border-brand-200 bg-surface-customer text-brand-700"
          icon={<User className="h-4 w-4" />}
        />
      </div>

      {/* Detailed operational guarantees */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight text-ink-950">
          Operational details &amp; safeguards
        </h2>
        <div className="grid gap-5 md:grid-cols-2">
          {[
            {
              icon: CheckCircle2,
              title: '1-click creator approval & public portfolios',
              body: 'Brands review a creator’s pitch alongside their public portfolio (/creators/handle) before issuing a promo code.',
            },
            {
              icon: Link2,
              title: 'Unique /r/CODE links & ASCI #ad kits',
              body: 'Each approved enrollment gets a dedicated code (e.g. GLOW-ANANYA), click-tracked /r/CODE redirect, and compliant #ad disclosure copy.',
            },
            {
              icon: Ticket,
              title: 'Webhook, Bulk CSV, or manual order sync',
              body: 'Store orders reconcile through HMAC-signed webhooks, CSV imports, or manual counter entry with duplicate-order protection.',
            },
            {
              icon: ShieldCheck,
              title: 'Optional 7-day return clearance hold',
              body: 'Brands can settle commissions immediately or hold them in PENDING_CLEARANCE for 7 days so cancelled or COD-returned orders reverse cleanly.',
            },
            {
              icon: Wallet,
              title: 'UPI & Bank IMPS withdrawals with UTR slips',
              body: 'Creators withdraw cleared balances from ₹200 directly to verified UPI VPAs or bank accounts and download printable UTR payout vouchers.',
            },
          ].map((item) => (
            <div key={item.title} className="surface-card flex items-start gap-3.5 p-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <item.icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-ink-950">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-600">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="surface-card flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <h2 className="text-base font-semibold text-ink-950">Choose your account type</h2>
          <p className="mt-0.5 text-xs text-ink-600">
            Role-tailored dashboards with INR settlement built in.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/register?role=BUSINESS" className="btn-primary text-xs">
            Start as a Business
          </Link>
          <Link href="/register?role=INFLUENCER" className="btn-secondary text-xs">
            Join as a Creator
          </Link>
          <Link href="/register?role=CUSTOMER" className="btn-secondary text-xs">
            Browse as a Customer
          </Link>
        </div>
      </div>
    </div>
  );
}
