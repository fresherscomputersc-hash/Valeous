import React from 'react';
import Link from 'next/link';
import {

  ArrowRight,
  Briefcase,
  CheckCircle2,
  Link2,
  QrCode,
  ShieldCheck,
  Sparkles,
  Ticket,
  UserCheck,
  Wallet,
} from 'lucide-react';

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

const JOURNEY_STEPS = [
  {
    num: '01',
    icon: Briefcase,
    title: 'Brands List Products or Slots & Fund INR Wallet',
    body: 'Businesses publish D2C products or bookable local services with transparent inclusions, exclusions, cancellation policies, and Fixed ₹ or % Creator rewards.',
    accent: 'bg-business-600 text-white',
  },
  {
    num: '02',
    icon: UserCheck,
    title: 'Creators Verify (5k+) & Enroll',
    body: 'Verified Creators browse open campaigns, enroll with 1 click, and receive a personal promo code (e.g. GLOW-ANANYA) + tracked /r/CODE link.',
    accent: 'bg-creator-700 text-white',
  },
  {
    num: '03',
    icon: Sparkles,
    title: 'Proof-Badged Recommendations (ASCI Ready)',
    body: 'Every Creator post requires a mandatory proof_type badge (Visited, Researched, Gifted, or Paid) so Customers know the exact context behind every pick.',
    accent: 'bg-brand-600 text-white',
  },
  {
    num: '04',
    icon: QrCode,
    title: '5-Min Hold, Webhook Checkout & QR Pass',
    body: 'Customers hold slots for 300 seconds, pay via verified checkout, and receive a high-contrast single-use QR pass. Bookings confirm only via HMAC webhooks.',
    accent: 'bg-accent-terracotta text-white',
  },
  {
    num: '05',
    icon: Link2,
    title: 'Automated Webhook, CSV or Counter Sync',
    body: 'Orders sync via HMAC-SHA256 Store Webhooks, Bulk CSV import, or counter QR scans—with duplicate-order and self-referral protection.',
    accent: 'bg-amber-600 text-white',
  },
  {
    num: '06',
    icon: Wallet,
    title: 'Four-Eyes UPI / Bank Settlement + UTR',
    body: 'Creators withdraw available INR balances directly to UPI/IMPS. High-value payouts enforce two-admin Four-Eyes approval with printable UTR receipts.',
    accent: 'bg-emerald-700 text-white',
  },
];

export default function HowItWorksPage() {
  return (

    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="rounded-3xl border border-ink-200 bg-gradient-to-br from-business-700 via-brand-800 to-brand-600 px-6 py-10 text-white sm:px-10">
        <div className="max-w-3xl space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-amber-200">
            <ShieldCheck className="h-4 w-4" />
            End-to-End Discovery-to-Commerce Architecture
          </span>
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
            How VALUEOUS Connects Customers, Creators &amp; Businesses
          </h1>
          <p className="text-sm leading-relaxed text-brand-100">
            No guesswork, no inflated vanity metrics, and no agency retainers. Every recommendation
            carries proof, every booking has upfront policies, and every rupee settles on an
            immutable double-entry INR ledger.
          </p>
        </div>
      </section>

      {/* 3 Role Pillars */}
      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            role: 'For Customers',
            color: 'border-brand-200 bg-surface-customer/60',
            points: [
              'See price, inclusions, exclusions & cancellation policy before checkout',
              '5-minute exclusive slot hold while paying',
              'Single-use QR pass & Smart Value Passport wallet',
            ],
            href: '/customer/explore',
            cta: 'Explore Services',
          },
          {
            role: 'For Creators',
            color: 'border-creator-200 bg-surface-creator/60',
            points: [
              'Content Studio with mandatory proof_type disclosure badges',
              '10-stage campaign tracker + promo code > click attribution',
              'Instant UPI/bank withdrawals with UTR slips',
            ],
            href: '/register?role=INFLUENCER',
            cta: 'Join Creator Studio',
          },
          {
            role: 'For Businesses',
            color: 'border-business-200 bg-surface-business',
            points: [
              'KYC wizard, branch/staff manager & IST slot calendar',
              'HMAC-signed Store Webhooks + 7-day return protection',
              'Pay only 10% platform fee on verified creator commissions',
            ],
            href: '/register?role=BUSINESS',
            cta: 'Start as a Business',
          },
        ].map((card) => (
          <div key={card.role} className={`surface-card flex flex-col justify-between p-6 ${card.color}`}>
            <div className="space-y-3">
              <h2 className="text-lg font-extrabold text-ink-950">{card.role}</h2>
              <ul className="space-y-2 text-xs text-ink-700">
                {card.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link href={card.href} className="btn-primary mt-5 w-full justify-center text-xs">
              <span>{card.cta}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ))}
      </section>

      {/* 6-Step Visual Flow */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-extrabold text-ink-950">
            6-Step Verified Outcome Lifecycle
          </h2>
          <Link href="/pricing" className="text-xs font-bold text-brand-700 hover:underline">
            View Transparent Pricing →
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {JOURNEY_STEPS.map((step) => (
            <div key={step.num} className="surface-card space-y-3 p-5">
              <div className="flex items-center justify-between">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${step.accent}`}
                >
                  <step.icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs font-black text-ink-400">STEP {step.num}</span>
              </div>
              <h3 className="text-base font-extrabold text-ink-950">{step.title}</h3>
              <p className="text-xs leading-relaxed text-ink-600">{step.body}</p>

    <div className="mx-auto max-w-5xl space-y-12 py-4">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-ink-950 sm:text-4xl">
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


      {/* Bottom CTA Strip */}
      <section className="surface-card flex flex-wrap items-center justify-between gap-4 bg-surface-warm p-6">
        <div className="flex items-center gap-3">
          <Ticket className="h-7 w-7 text-brand-700" />
          <div>
            <p className="text-base font-extrabold text-ink-950">Ready to try VALUEOUS live?</p>
            <p className="text-xs text-ink-600">
              Explore categories or sign in to test Customer, Creator, and Business flows.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/categories" className="btn-secondary text-xs">
            Browse Categories
          </Link>
          <Link href="/register" className="btn-primary text-xs">
            Create Free Account
          </Link>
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
