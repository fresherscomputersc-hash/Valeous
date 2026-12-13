import React from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, Flame, MapPin, Sparkles, Ticket, TrendingUp } from 'lucide-react';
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
    originalPaise: 319872,
    href: '/services/ayurvedic-kumkumadi-night-elixir',
    cta: 'Book Slot',
  },
];

const FEATURED_EVENT = {
  id: 'evt-bengaluru-summit-2026',
  badge: 'CONFERENCE | Expo Stalls',
  title: 'Bengaluru Founders & Consumer Craft Summit 2026',
  priceLabel: 'From ₹499',
  dateSeats: '12 Dec, 06:08 pm | 446/660 seats left',
  venue: 'BIC Domlur Auditorium & Courtyard • Bengaluru',
  organizer: 'By The Copper Roast Experiences',
  href: '/services/evt-bengaluru-summit-2026',
  cta: 'View Event & Book',
};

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

      <section aria-label="Featured conferences and summits" className="space-y-4">
        <h2 className="text-xl font-extrabold text-ink-950">Featured Events &amp; Summits</h2>
        <article className="surface-card flex flex-col justify-between gap-4 border border-ink-200 bg-gradient-to-br from-surface-warm via-white to-brand-50/50 p-6 md:flex-row md:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-business-700 px-3 py-1 text-[11px] font-extrabold tracking-wide text-white uppercase">
                <Ticket className="h-3 w-3" aria-hidden="true" />
                {FEATURED_EVENT.badge}
              </span>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-extrabold text-amber-900">
                {FEATURED_EVENT.priceLabel}
              </span>
            </div>

            <h3 className="text-lg font-black tracking-tight text-ink-950 sm:text-xl">
              {FEATURED_EVENT.title}
            </h3>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-ink-700">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                {FEATURED_EVENT.dateSeats}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-accent-terracotta" aria-hidden="true" />
                {FEATURED_EVENT.venue}
              </span>
            </div>

            <p className="text-xs font-bold text-brand-700">{FEATURED_EVENT.organizer}</p>
          </div>

          <div className="shrink-0">
            <Link
              href={FEATURED_EVENT.href}
              className="btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 px-5 text-xs"
            >
              <span>{FEATURED_EVENT.cta}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </article>
      </section>
    </div>
  );
}
