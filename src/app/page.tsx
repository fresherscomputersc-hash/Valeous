import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  IndianRupee,
  Layers,
  QrCode,
  Search,
  TrendingUp,
  UserCheck,
  Wallet,
} from 'lucide-react';
import {
  listAllCategories,
  listMarketplaceProductsPaginated,
} from '@/server/services/marketplace.service';
import { ProductCard, type ProductCardItem } from '@/components/marketplace/ProductCard';
import { HeroSlider } from '@/components/marketplace/HeroSlider';
import { RoleShowcase } from '@/components/marketplace/RoleShowcase';
import { TerracottaBistroCard } from '@/components/marketplace/TerracottaBistroCard';
import { EmptyState } from '@/components/ui/EmptyState';

export default async function HomeMarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    commissionType?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const pageNum = Math.max(1, Number(sp.page) || 1);

  let categories: Awaited<ReturnType<typeof listAllCategories>> = [];
  let paginated: Awaited<ReturnType<typeof listMarketplaceProductsPaginated>> = {
    items: [],
    totalCount: 0,
    page: 1,
    pageSize: 9,
    totalPages: 1,
  };
  let dbOffline = false;

  try {
    [categories, paginated] = await Promise.all([
      listAllCategories(),
      listMarketplaceProductsPaginated({
        q: sp.q,
        categorySlug: sp.category,
        commissionType: sp.commissionType,
        sort: sp.sort,
        page: pageNum,
        pageSize: 9,
      }),
    ]);
  } catch {
    dbOffline = true;
  }

  function buildPageHref(targetPage: number) {
    const p = new URLSearchParams();
    if (sp.q) p.set('q', sp.q);
    if (sp.category) p.set('category', sp.category);
    if (sp.commissionType) p.set('commissionType', sp.commissionType);
    if (sp.sort) p.set('sort', sp.sort);
    if (targetPage > 1) p.set('page', String(targetPage));
    const qs = p.toString();
    return qs ? `/?${qs}` : '/';
  }

  return (
    <div className="space-y-8">
      {/* Auto-Sliding Hero Showcase */}
      <HeroSlider />

      {/* Featured Local Guide & Table Reservation Spotlight */}
      <section
        aria-label="Featured local guide and dining spotlight"
        className="grid gap-5 lg:grid-cols-12"
      >
        <div className="surface-card flex flex-col justify-between p-6 sm:p-7 lg:col-span-7">
          <div className="space-y-3">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-ink-950 sm:text-2xl">
                The Indiranagar Slow Living Edit
              </h2>
              <p className="mt-1 text-xs font-medium text-ink-500">
                Curated by <span className="font-semibold text-ink-900">Ananya Sen</span> · Bengaluru
              </p>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-ink-600">
              Hand-picked neighbourhood roasteries, Ayurvedic recovery studios, and independent
              dining rooms with instant QR pass check-in and verified creator rewards.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 divide-x divide-ink-200/80 border-t border-ink-100 pt-4">
            <div className="pr-4">
              <p className="flex items-center gap-1.5 text-xs font-medium text-ink-500">
                <IndianRupee className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                Gross Ticket Revenue
              </p>
              <p className="mt-1 font-mono text-xl font-bold tracking-tight text-ink-950 tabular-nums">
                ₹9,998
              </p>
            </div>
            <div className="pl-4">
              <p className="flex items-center gap-1.5 text-xs font-medium text-creator-700">
                <TrendingUp className="h-3.5 w-3.5 text-creator-700" aria-hidden="true" />
                Organiser Net Earnings
              </p>
              <p className="mt-1 font-mono text-xl font-bold tracking-tight text-creator-800 tabular-nums">
                ₹7,161
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-ink-100 pt-4">
            <span className="text-xs font-medium text-ink-500">
              Verified local venues · Instant QR check-in
            </span>
            <Link
              href="/customer/explore?city=Bengaluru"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:text-brand-800 hover:underline"
            >
              <span>Explore 3 Venues</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <TerracottaBistroCard />
        </div>
      </section>

      {/* Quick-Explore Strip */}
      <section className="grid gap-3 sm:grid-cols-3">
        <Link
          href="/categories"
          className="surface-card flex items-center gap-3.5 p-4 transition hover:border-brand-400"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <Layers className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-ink-950">All Categories</p>
            <p className="text-xs text-ink-500">Beauty, Wellness, Dining, Fitness &amp; Events</p>
          </div>
        </Link>

        <Link
          href="/pay-models"
          className="surface-card flex items-center gap-3.5 p-4 transition hover:border-creator-400"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-creator-50 text-creator-700">
            <Wallet className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-ink-950">Any Pay Model</p>
            <p className="text-xs text-ink-500">Fixed ₹, % Commission, QR Pass &amp; Slot Holds</p>
          </div>
        </Link>

        <Link
          href="/popular"
          className="surface-card flex items-center gap-3.5 p-4 transition hover:border-accent-terracotta/50"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-terracotta/10 text-accent-terracotta">
            <Flame className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-ink-950">Newest &amp; Popular</p>
            <p className="text-xs text-ink-500">Trending picks &amp; almost-gone deals</p>
          </div>
        </Link>
      </section>

      {/* For Customers & For Creators — Dedicated High-Converting Value Cards */}
      <section
        aria-label="For Customers and For Creators"
        className="grid gap-5 lg:grid-cols-2"
      >
        <div className="surface-card flex flex-col justify-between p-6 sm:p-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                For Customers
              </span>
              <span className="font-mono text-[11px] font-medium text-ink-500">
                VERIFIED SAVINGS
              </span>
            </div>
            <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-ink-950 sm:text-[28px] sm:leading-[1.15]">
              Shop verified creator codes. Redeem with an instant QR pass.
            </h2>
            <p className="text-sm leading-relaxed text-ink-600">
              Skip broken coupon aggregators. Every discount on VALUEOUS is backed by a live brand
              campaign, transparent MRP savings, and 5-minute slot holds for local experiences.
            </p>
            <ul className="space-y-2 pt-1 text-xs font-medium text-ink-800">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                <span>Real checkout discounts issued directly by verified brands</span>
              </li>
              <li className="flex items-center gap-2">
                <QrCode className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                <span>Single-use QR check-in passes &amp; upfront 24h cancellation terms</span>
              </li>
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-ink-100 pt-5">
            <Link
              href="/customer/explore"
              className="btn-primary rounded-full px-5 text-xs"
            >
              <span>Explore Offers</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/customer/passport"
              className="btn-secondary rounded-full px-5 text-xs"
            >
              Open Value Passport
            </Link>
          </div>
        </div>

        <div className="surface-card flex flex-col justify-between p-6 sm:p-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-full bg-creator-50 px-3 py-1 text-xs font-semibold text-creator-800">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                For Creators
              </span>
              <span className="font-mono text-[11px] font-medium text-creator-700">
                0% PLATFORM CUT
              </span>
            </div>
            <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-ink-950 sm:text-[28px] sm:leading-[1.15]">
              Keep 100% of your advertised INR payout. Withdraw via UPI.
            </h2>
            <p className="text-sm leading-relaxed text-ink-600">
              Enroll in open brand campaigns in one tap, receive your custom promo code and
              click-tracked <span className="font-mono text-xs text-ink-900">/r/CODE</span> link,
              and settle cleared earnings straight to UPI or bank.
            </p>
            <ul className="space-y-2 pt-1 text-xs font-medium text-ink-800">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-creator-700" aria-hidden="true" />
                <span>Exact fixed ₹ or % commission visible before you apply</span>
              </li>
              <li className="flex items-center gap-2">
                <Wallet className="h-4 w-4 shrink-0 text-creator-700" aria-hidden="true" />
                <span>Withdraw from ₹200 with verified UTR settlement receipts</span>
              </li>
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-ink-100 pt-5">
            <Link
              href="/register?role=INFLUENCER"
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-creator-700 px-5 py-2 text-xs font-semibold text-white transition hover:bg-creator-800"
            >
              <span>Start Earning in INR</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/pay-models"
              className="btn-secondary rounded-full px-5 text-xs"
            >
              See Commission Math
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive 3-Sided Role Ledger & Voucher Explorer */}
      <RoleShowcase />

      {/* Inline Filter Bar */}
      <section aria-label="Filter product campaigns" className="surface-card p-4">
        <form method="get" action="/" className="grid gap-2.5 sm:grid-cols-12">
          <div className="relative sm:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              name="q"
              defaultValue={sp.q || ''}
              placeholder="Filter campaigns or brands…"
              className="input-field pl-9 text-xs"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              name="category"
              aria-label="Category"
              defaultValue={sp.category || ''}
              className="input-field text-xs"
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <select
              name="commissionType"
              aria-label="Commission model"
              defaultValue={sp.commissionType || ''}
              className="input-field text-xs"
            >
              <option value="">Any pay model</option>
              <option value="FIXED_PER_SALE">Fixed ₹ per sale</option>
              <option value="PERCENTAGE">% Commission</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <select
              name="sort"
              aria-label="Sort campaigns"
              defaultValue={sp.sort || 'newest'}
              className="input-field text-xs"
            >
              <option value="newest">Newest first</option>
              <option value="highest_payout">Highest payout / sale</option>
              <option value="popular">Popular choices</option>
            </select>
          </div>

          <div className="sm:col-span-1">
            <button type="submit" className="btn-primary w-full justify-center py-2 text-xs">
              Apply
            </button>
          </div>
        </form>
      </section>

      {/* Product Campaign Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-ink-950 sm:text-2xl">
              Open Product Campaigns ({paginated.totalCount})
            </h2>
            <p className="text-xs text-ink-600">
              Compare buyer savings and creator INR payouts in one glance.
            </p>
          </div>
          {sp.q || sp.category || sp.commissionType ? (
            <Link href="/" className="text-xs font-bold text-brand-700 hover:underline">
              Clear filters
            </Link>
          ) : null}
        </div>

        {paginated.items.length === 0 ? (
          <EmptyState
            title={
              dbOffline
                ? 'Local database is offline'
                : 'No matching product campaigns'
            }
            description={
              dbOffline
                ? 'Start Docker Desktop and run `docker compose up -d postgres redis` (plus `npm run db:seed`) to load live campaigns.'
                : 'Try clearing your search filters, or sign in as a Business to list a new product.'
            }
            actionHref="/"
            actionLabel={dbOffline ? 'Retry connection' : 'Show All Products'}
          />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {paginated.items.map((item) => (
                <ProductCard key={item.id} item={item as ProductCardItem} />
              ))}
            </div>

            {paginated.totalPages > 1 ? (
              <div className="flex items-center justify-between pt-3 text-xs">
                <span className="text-ink-500">
                  Page {paginated.page} of {paginated.totalPages} ({paginated.totalCount}{' '}
                  campaigns)
                </span>
                <div className="flex gap-2">
                  {paginated.page > 1 ? (
                    <Link
                      href={buildPageHref(paginated.page - 1)}
                      className="btn-secondary py-1.5 text-xs"
                    >
                      ← Previous
                    </Link>
                  ) : null}
                  {paginated.page < paginated.totalPages ? (
                    <Link
                      href={buildPageHref(paginated.page + 1)}
                      className="btn-secondary py-1.5 text-xs"
                    >
                      Next →
                    </Link>
                  ) : null}
                </div>
              </div>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
}
