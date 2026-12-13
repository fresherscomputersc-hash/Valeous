import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Coffee,
  Dumbbell,
  Flower2,
  Sparkles,
  Ticket,
  Utensils,
} from 'lucide-react';

export const metadata = {
  title: 'All Categories',
};

const CATEGORIES = [
  {
    id: 'beauty',
    slug: 'beauty-skincare',
    name: 'Beauty & Skincare',
    tagline: 'Ayurvedic elixirs, vitamin C serums, clean botanicals & salon rituals.',
    offerCount: '42+ verified offers',
    avgSaving: '15% – 25% buyer off',
    icon: Sparkles,
    gradient: 'from-rose-50 via-amber-50/70 to-white',
    badgeColor: 'bg-rose-100 text-rose-800',
  },
  {
    id: 'wellness',
    slug: 'wellness-spa',
    name: 'Wellness & Spa',
    tagline: 'Deep tissue recovery, sound baths, breathwork & Ayurvedic therapies.',
    offerCount: '28+ local studios',
    avgSaving: 'Free 24h cancellation',
    icon: Flower2,
    gradient: 'from-emerald-50 via-teal-50/60 to-white',
    badgeColor: 'bg-emerald-100 text-emerald-800',
  },
  {
    id: 'dining',
    slug: 'food-beverage',
    name: 'Dining & Specialty Coffee',
    tagline: 'Micro-roasters, chef tasting menus, artisanal bakeries & in-store passes.',
    offerCount: '35+ partner venues',
    avgSaving: '20% In-Store Pass',
    icon: Coffee,
    gradient: 'from-amber-50 via-orange-50/60 to-white',
    badgeColor: 'bg-amber-100 text-amber-900',
  },
  {
    id: 'fitness',
    slug: 'fitness-recovery',
    name: 'Fitness & Recovery',
    tagline: '1-on-1 mobility diagnostics, pilates, strength coaching & ice baths.',
    offerCount: '19+ coaching labs',
    avgSaving: 'Instant slot hold',
    icon: Dumbbell,
    gradient: 'from-sky-50 via-brand-50/60 to-white',
    badgeColor: 'bg-brand-100 text-brand-900',
  },
  {
    id: 'events',
    slug: 'workshops-events',
    name: 'Workshops & Conferences',
    tagline: 'Founders summits, pottery edits, live tastings & creator meetups.',
    offerCount: '14+ upcoming events',
    avgSaving: 'Single-use QR pass',
    icon: Ticket,
    gradient: 'from-indigo-50 via-purple-50/50 to-white',
    badgeColor: 'bg-indigo-100 text-indigo-900',
  },
  {
    id: 'culinary',
    slug: 'artisan-food',
    name: 'Artisan Pantry & D2C',
    tagline: 'Small-batch cold brews, fermented foods, functional snacks & teas.',
    offerCount: '22+ D2C brands',
    avgSaving: '₹150 – ₹450 creator payout',
    icon: Utensils,
    gradient: 'from-lime-50 via-emerald-50/50 to-white',
    badgeColor: 'bg-lime-100 text-lime-900',
  },
];

export default function CategoriesPage() {
  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-ink-200 bg-gradient-to-br from-business-600 via-brand-800 to-brand-600 px-6 py-8 text-white sm:px-10">
        <p className="text-xs font-bold text-brand-200 uppercase">Browse By Category</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
          Curated D2C Brands &amp; Local Experiences
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-brand-100">
          Every category blends proof-backed Creator recommendations with transparent INR pricing,
          clear inclusions/exclusions, and instant Value Passport savings.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((cat) => (
          <article
            key={cat.id}
            id={cat.id}
            className={`surface-card flex flex-col justify-between bg-gradient-to-br ${cat.gradient} p-6 transition hover:-translate-y-0.5 hover:shadow-md`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-sm">
                  <cat.icon className="h-5 w-5 text-brand-700" />
                </span>
                <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${cat.badgeColor}`}>
                  {cat.offerCount}
                </span>
              </div>

              <h2 className="text-xl font-extrabold text-ink-950">{cat.name}</h2>
              <p className="text-xs leading-relaxed text-ink-700">{cat.tagline}</p>
              <p className="text-xs font-bold text-brand-800">{cat.avgSaving}</p>
            </div>

            <div className="mt-5 flex gap-2 pt-2">
              <Link
                href={`/?category=${encodeURIComponent(cat.slug)}`}
                className="btn-primary flex-1 justify-center text-xs"
              >
                <span>View Campaigns</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link href="/customer/explore" className="btn-secondary text-xs">
                Book Slots
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
