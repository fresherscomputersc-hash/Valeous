'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Award, Briefcase, Check, ShieldCheck, User } from 'lucide-react';
import { clsx } from 'clsx';

type RoleId = 'BUSINESS' | 'INFLUENCER' | 'CUSTOMER';

interface RoleDetail {
  id: RoleId;
  tabLabel: string;
  headline: string;
  psychologyHook: string;
  bullets: string[];
  ctaLabel: string;
  ctaHref: string;
  artifactTitle: string;
  artifactLines: { label: string; value: string; mono?: boolean }[];
  toneClass: string;
  badgeClass: string;
}

const ROLES: RoleDetail[] = [
  {
    id: 'BUSINESS',
    tabLabel: 'For Businesses',
    headline: 'Zero retainer risk. Pay only when a tracked code sells.',
    psychologyHook:
      'Stop paying upfront agency fees for impressions that never convert. Fund your INR wallet once, approve creators in one click, and reverse cancelled COD orders during the 7-day clearance window.',
    bullets: [
      'Set fixed ₹/unit or % commission + optional buyer discount',
      'Auto-sync orders via HMAC Store Webhooks or Bulk CSV',
      'Inspect creator portfolios (/creators/handle) before approving',
    ],
    ctaLabel: 'Create Business account',
    ctaHref: '/register?role=BUSINESS',
    artifactTitle: 'Sample Business Wallet Ledger',
    artifactLines: [
      { label: 'Monthly subscription', value: '₹0.00', mono: true },
      { label: 'Order #VLS-4091 (GLOW-ANANYA)', value: 'Verified', mono: false },
      { label: 'Creator commission + 10% fee', value: '−₹220.00', mono: true },
      { label: '7-day COD return protection', value: 'Active', mono: false },
    ],
    toneClass: 'border-business-200 bg-surface-business text-business-600',
    badgeClass: 'bg-business-600 text-white hover:bg-business-700',
  },
  {
    id: 'INFLUENCER',
    tabLabel: 'For Creators',
    headline: 'Keep 100% of your advertised INR payout. Withdraw via UPI.',
    psychologyHook:
      'No chasing brands over WhatsApp for invoices or getting paid in freebies. Every campaign states the exact ₹ per sale upfront, includes an ASCI #ad kit, and settles straight to your UPI or bank account.',
    bullets: [
      'Personal promo code + click-tracked /r/CODE link',
      'Ready-to-post ASCI #ad disclosure captions',
      'Withdraw cleared earnings from ₹200 with UTR vouchers',
    ],
    ctaLabel: 'Create free Creator account',
    ctaHref: '/register?role=INFLUENCER',
    artifactTitle: 'Sample Creator Payout Voucher',
    artifactLines: [
      { label: 'Assigned promo code', value: 'GLOW-ANANYA', mono: true },
      { label: 'Short-link', value: '/r/GLOW-ANANYA', mono: true },
      { label: 'Advertised payout', value: '₹200.00 / sale', mono: true },
      { label: 'Platform cut from creator', value: '0%', mono: true },
    ],
    toneClass: 'border-creator-200 bg-surface-creator text-creator-800',
    badgeClass: 'bg-creator-700 text-white hover:bg-creator-800',
  },
  {
    id: 'CUSTOMER',
    tabLabel: 'For Customers',
    headline: 'Skip expired coupon spam. Shop offers backed by real proof.',
    psychologyHook:
      'Public coupon sites waste your time with broken codes. Every code on VALUEOUS is issued directly by a brand to a specific creator—with transparent proof tags showing whether they visited, researched, or tested it.',
    bullets: [
      'Verified creator codes with real checkout discounts',
      'Clear retail MRP and discount % on every offer',
      'Save offers in your Value Passport & leave proof reviews',
    ],
    ctaLabel: 'Create Customer account',
    ctaHref: '/register?role=CUSTOMER',
    artifactTitle: 'Sample Verified Buyer Offer',
    artifactLines: [
      { label: 'Retail MRP', value: '₹1,299.00', mono: true },
      { label: 'Verified creator discount', value: '15% OFF (−₹195)', mono: true },
      { label: 'Creator proof tag', value: 'Researched', mono: false },
      { label: 'Coupon aggregator spam', value: 'Blocked', mono: false },
    ],
    toneClass: 'border-brand-200 bg-surface-customer text-brand-700',
    badgeClass: 'bg-brand-600 text-white hover:bg-brand-700',
  },
];

export function RoleShowcase() {
  const [activeRole, setActiveRole] = useState<RoleId>('BUSINESS');
  const current = ROLES.find((r) => r.id === activeRole) ?? ROLES[0];

  return (
    <div className="surface-card p-6 sm:p-8">
      {/* Role Tabs */}
      <div
        className="flex items-center gap-2 overflow-x-auto whitespace-nowrap border-b border-ink-100 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="tablist"
        aria-label="Select your role on VALUEOUS"
      >
        {ROLES.map((r) => {
          const selected = r.id === activeRole;
          const Icon =
            r.id === 'BUSINESS' ? Briefcase : r.id === 'INFLUENCER' ? Award : User;
          return (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveRole(r.id)}
              className={clsx(
                'inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-fast',
                selected
                  ? 'bg-ink-950 text-white'
                  : 'border border-ink-200/80 bg-surface-canvas text-ink-700 hover:bg-ink-100/80 hover:text-ink-950'
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{r.tabLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Role Detail Split */}
      <div
        key={current.id}
        className="animate-stage-arrive mt-7 grid items-center gap-8 lg:grid-cols-12"
      >
        <div className="space-y-4 lg:col-span-7">
          <h3 className="font-display text-2xl font-bold tracking-[-0.025em] text-ink-950 sm:text-[28px] sm:leading-[1.15]">
            {current.headline}
          </h3>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-600 sm:text-[15px]">
            {current.psychologyHook}
          </p>

          <ul className="space-y-2.5 pt-1 text-[13px] text-ink-800">
            {current.bullets.map((b) => (
              <li key={b} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-creator-700" aria-hidden="true" />
                <span>{b}</span>
              </li>
            ))}
          </ul>

          <div className="pt-2">
            <Link
              href={current.ctaHref}
              className={clsx(
                'inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-colors duration-fast',
                current.badgeClass
              )}
            >
              <span>{current.ctaLabel}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Role Artifact Preview */}
        <div className={clsx('rounded-2xl border p-5 sm:p-6 lg:col-span-5', current.toneClass)}>
          <div className="flex items-center justify-between gap-2 border-b border-current/15 pb-3">
            <span className="text-xs font-bold tracking-tight">{current.artifactTitle}</span>
            <ShieldCheck className="h-4 w-4 opacity-80" aria-hidden="true" />
          </div>
          <dl className="mt-3 divide-y divide-current/10 text-xs">
            {current.artifactLines.map((line) => (
              <div key={line.label} className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-ink-700">{line.label}</dt>
                <dd
                  className={clsx(
                    'font-semibold text-ink-950 tabular-nums',
                    line.mono && 'font-mono'
                  )}
                >
                  {line.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
