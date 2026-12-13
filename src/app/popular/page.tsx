import React from 'react';
import Link from 'next/link';
import { ArrowRight, Flame, Sparkles, TrendingUp } from 'lucide-react';
import { formatInr } from '@/lib/format';

export const metadata = {
  title: 'Newest, Popular & Sellout Deals',
};

const POPULAR_PICKS = [
  {
    id: 'pop-1',
    tag: 'Selling Out Fast • 2 slots left',
    title: '20% Off Signature Reserve Pour-Over & Pastry Tasting',
    provider: 'The Copper Roast & Roastery · Bengaluru',
    rating: '4.9',
    pricePaise: 96000,
    originalPaise: 120000,
    href: '/customer/explore',
    cta: 'Get Pass',
  },
  {
    id: 'pop-2',
    tag: 'Most Creators Enrolled',
    title: 'Vitamin C & Saffron Radiance Serum (30ml)',
    provider: 'VedaGlow Botanicals · Bhubaneswar',
    rating: '4.8',
    pricePaise: 116910,
    originalPaise: 129900,
    href: '/?sort=popular',
    cta: 'View Offer',
  },
  {
    id: 'pop-3',
    tag: 'Newest Arrival',
    title: 'Ayurvedic Kumkumadi Night Recovery Elixir',
    provider: 'Prana Studio Indiranagar · Bengaluru',
    rating: '4.9',
    pricePaise: 249900,
    originalPaise: 320000,
    href: '/services/svc-wellness-01',
    cta: 'Book Slot',
  },
];

export default function PopularPage() {
  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-ink-200 bg-gradient-to-br from-amber-900 via-accent-terracotta to-business-700 px-6 py-8 text-white sm:px-10">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200 uppercase">
          <Flame className="h-4 w-4" />
          Trending &amp; Almost Gone
        </p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
          Popular Choices, Newest Drops &amp; Sellout Alerts
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-amber-100">
          Jump straight into the highest-converting Creator campaigns, newest local slots, and
          limited-capacity passes before they sell out.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/?sort=newest" className="btn-secondary text-xs">
            <Sparkles className="h-4 w-4 text-brand-600" />
            Newest First
          </Link>
          <Link href="/?sort=popular" className="btn-secondary text-xs">
            <TrendingUp className="h-4 w-4 text-creator-700" />
            Most Popular
          </Link>
          <Link href="/?sort=highest_payout" className="btn-secondary text-xs">
            <Flame className="h-4 w-4 text-accent-terracotta" />
            Highest Payout
          </Link>
        </div>
      </div>

      <section id="sellout" className="space-y-4">
        <h2 className="text-xl font-extrabold text-ink-950">
          Featured Popular &amp; Sellout Picks
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {POPULAR_PICKS.map((item) => (
            <article key={item.id} className="surface-card flex flex-col justify-between p-5">
              <div className="space-y-2.5">
                <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-900">
                  {item.tag}
                </span>
                <p className="text-xs font-semibold text-ink-600">
                  {item.provider} · ★ {item.rating}
                </p>
                <h3 className="text-base font-extrabold text-ink-950">{item.title}</h3>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-black text-brand-700">
                    {formatInr(item.pricePaise)}
                  </span>
                  <span className="text-xs text-ink-400 line-through">
                    {formatInr(item.originalPaise)}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-2">
                <Link href={item.href} className="btn-primary w-full justify-center text-xs">
                  <span>{item.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
