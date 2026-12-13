import React from 'react';
import Link from 'next/link';
import { Flame, Layers, Search, Wallet } from 'lucide-react';
import {
  listAllCategories,
  listMarketplaceProductsPaginated,
} from '@/server/services/marketplace.service';
import { ProductCard, type ProductCardItem } from '@/components/marketplace/ProductCard';
import { HeroSlider } from '@/components/marketplace/HeroSlider';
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

  const [categories, paginated] = await Promise.all([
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
    <div className="space-y-6">
      {/* Auto-Sliding Hero Showcase */}
      <HeroSlider />

      {/* Compact Quick-Explore Strip (Amazon/Myntra density, zero wasted space) */}
      <section className="grid gap-3 sm:grid-cols-3">
        <Link
          href="/categories"
          className="surface-card flex items-center gap-3 bg-gradient-to-r from-brand-50/70 to-white p-4 transition hover:border-brand-400"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
            <Layers className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-extrabold text-ink-950">All Categories</p>
            <p className="text-xs text-ink-600">Beauty, Wellness, Dining, Fitness &amp; Events</p>
          </div>
        </Link>

        <Link
          href="/pay-models"
          className="surface-card flex items-center gap-3 bg-gradient-to-r from-creator-50/80 to-white p-4 transition hover:border-creator-400"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-creator-700 text-white">
            <Wallet className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-extrabold text-ink-950">Any Pay Model</p>
            <p className="text-xs text-ink-600">Fixed ₹, % Commission, QR Pass &amp; Slot Holds</p>
          </div>
        </Link>

        <Link
          href="/popular"
          className="surface-card flex items-center gap-3 bg-gradient-to-r from-amber-50/80 to-white p-4 transition hover:border-amber-400"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-terracotta text-white">
            <Flame className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-extrabold text-ink-950">Newest &amp; Popular</p>
            <p className="text-xs text-ink-600">Trending picks &amp; almost-gone deals</p>
          </div>
        </Link>
      </section>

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
            title="No matching product campaigns"
            description="Try clearing your search filters, or sign in as a Business to list a new product."
            actionHref="/"
            actionLabel="Show All Products"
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
