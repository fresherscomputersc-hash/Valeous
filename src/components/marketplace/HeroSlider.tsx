'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  QrCode,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';

interface Slide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  highlight: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  gradient: string;
  stats: Array<{ label: string; value: string }>;
}

const SLIDES: Slide[] = [
  {
    id: 'creator-commerce',
    badge: 'FEATURED • VERIFIED INR SETTLEMENT',
    title: 'Pay only for verified sales. Earn in INR per order.',
    subtitle:
      'Indian D2C brands fund an INR wallet and set per-sale rewards. Creators share tracked promo codes with ASCI disclosure badges — and buyers get real discounts.',
    highlight: '100% UPI/IMPS Settlement • Zero Retainers',
    ctaLabel: 'Browse Open Campaigns',
    ctaHref: '/categories',
    secondaryLabel: 'See Pay Models',
    secondaryHref: '/pay-models',
    gradient: 'from-business-700 via-brand-900 to-brand-700',
    stats: [
      { label: 'Customer Pays', value: '₹1,104' },
      { label: 'Creator Earns', value: '₹200' },
      { label: 'Buyer Discount', value: '15% OFF' },
    ],
  },
  {
    id: 'local-passes',
    badge: 'CURATED LOCAL EDIT • INSTANT QR PASS',
    title: 'Discover micro-roasters, spas & workshops near you.',
    subtitle:
      'Book verified local experiences with upfront pricing, clear inclusions & exclusions, 5-minute slot holds, and instant single-use QR check-in passes.',
    highlight: 'Up to 20% Off In-Store & Free 24h Cancellation',
    ctaLabel: 'Explore Local Services',
    ctaHref: '/customer/explore',
    secondaryLabel: 'Trending & Sellout',
    secondaryHref: '/popular',
    gradient: 'from-emerald-950 via-creator-900 to-business-700',
    stats: [
      { label: 'Slot Hold Window', value: '05:00 min' },
      { label: 'In-Store Pass', value: '20% OFF' },
      { label: 'QR Check-In', value: 'Single-Use' },
    ],
  },
  {
    id: 'smart-passport',
    badge: 'NEED-TO-OFFER • SMART VALUE PASSPORT',
    title: 'Tell brands what you need. Compare offers side-by-side.',
    subtitle:
      'Post a Need-to-Offer request once, receive tailored quotes from verified businesses & creators, and redeem single-use IST offers from your Value Passport.',
    highlight: 'Atomic IST Redemption • Proof-Badged Reviews',
    ctaLabel: 'Open Value Passport',
    ctaHref: '/customer/passport',
    secondaryLabel: 'How It Works',
    secondaryHref: '/how-it-works',
    gradient: 'from-amber-950 via-accent-terracotta to-business-700',
    stats: [
      { label: 'Proof Badges', value: 'Visited / Paid' },
      { label: 'Refund Policy', value: 'Upfront' },
      { label: 'Ledger Currency', value: 'INR (₹)' },
    ],
  },
];

export function HeroSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [paused]);

  const slide = SLIDES[active];

  return (
    <section
      aria-label="What VALUEOUS does"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`relative overflow-hidden rounded-3xl border border-ink-200/80 bg-gradient-to-br ${slide.gradient} px-6 py-8 text-white shadow-lg transition-all duration-500 sm:px-10 sm:py-10`}
    >
      <div className="grid items-center gap-6 lg:grid-cols-12">
        {/* Left Copy */}
        <div className="space-y-4 lg:col-span-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[11px] font-bold tracking-normal text-amber-200">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{slide.badge}</span>
          </span>

          <h1 className="text-2xl font-black tracking-tight sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
            {slide.title}
          </h1>

          <p className="max-w-2xl text-sm leading-relaxed tracking-[-0.015em] text-white/85">
            {slide.subtitle}
          </p>

          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-creator-200">
            <ShieldCheck className="h-4 w-4" />
            <span>{slide.highlight}</span>
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href={slide.ctaHref}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-extrabold text-business-700 shadow-sm transition hover:bg-brand-50"
            >
              <span>{slide.ctaLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={slide.secondaryHref}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
            >
              <span>{slide.secondaryLabel}</span>
            </Link>
          </div>
        </div>

        {/* Right Live Snapshot Card */}
        <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md lg:col-span-5">
          <div className="flex items-center justify-between border-b border-white/15 pb-3 text-xs">
            <span className="font-bold text-white">Live VALUEOUS Snapshot</span>
            <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200">
              Slide {active + 1} / {SLIDES.length}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {slide.stats.map((st) => (
              <div
                key={st.label}
                className="rounded-xl border border-white/15 bg-black/20 p-3 text-center"
              >
                <p className="text-[11px] font-medium text-white/75">{st.label}</p>
                <p className="mt-1 text-sm font-black text-white sm:text-base">{st.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/80">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-creator-300" />
              ASCI #ad &amp; proof_type verified
            </span>
            <span className="inline-flex items-center gap-1">
              <Wallet className="h-3.5 w-3.5 text-amber-300" />
              UPI UTR settled
            </span>
            <span className="inline-flex items-center gap-1">
              <QrCode className="h-3.5 w-3.5 text-brand-200" />
              QR pass ready
            </span>
          </div>
        </div>
      </div>

      {/* Slider Controls */}
      <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4">
        <div className="flex items-center gap-2">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Go to slide ${idx + 1}: ${s.badge}`}
              onClick={() => setActive(idx)}
              className={`h-2.5 rounded-full transition-all ${
                idx === active ? 'w-8 bg-white' : 'w-2.5 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => setActive((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => setActive((prev) => (prev + 1) % SLIDES.length)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
