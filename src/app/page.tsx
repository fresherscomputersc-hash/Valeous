import React from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import {
  listAllCategories,
  listMarketplaceProductsPaginated,
} from '@/server/services/marketplace.service';
import { ProductCard, type ProductCardItem } from '@/components/marketplace/ProductCard';
import { HeroCtaButtons } from '@/components/marketplace/HeroCtaButtons';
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
    <div className="space-y-10">
      {/* Hero */}
      <section className="rounded-2xl border border-ink-200 bg-white px-6 py-8 sm:px-10 sm:py-12">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-brand-600">
              VALUEOUS · Customer × Creator × Business
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink-950 sm:text-[42px] sm:leading-[1.12]">
              Trusted creators recommend. Customers discover. Businesses grow.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-600 sm:text-base">
              Customers find products curated by creators they trust. Creators enroll, share tracked codes and links, and withdraw verified earnings to UPI. Businesses fund campaign wallets and pay only for tracked outcomes.
            </p>

            <HeroCtaButtons />
          </div>

          <div className="rounded-xl border border-ink-200 bg-ink-50 p-5 lg:col-span-5">
            <p className="text-xs font-medium text-ink-500">How value flows</p>
            <ol className="mt-3 divide-y divide-ink-200/80 text-sm">
              {[
                {
                  num: '01',
                  role: 'Business',
                  title: 'List products & fund INR wallet',
                  detail: 'Set fixed ₹ or % commission and optional buyer discount.',
                  badgeClass: 'bg-surface-business text-business-600 border-business-200',
                },
                {
                  num: '02',
                  role: 'Creator',
                  title: 'Enroll & share tracked codes',
                  detail: 'Receive a personal promo code, /r/CODE link, and ASCI #ad kit.',
                  badgeClass: 'bg-surface-creator text-creator-800 border-creator-200',
                },
                {
                  num: '03',
                  role: 'Customer',
                  title: 'Discover proof-backed offers',
                  detail: 'Redeem verified codes and leave structured proof reviews.',
                  badgeClass: 'bg-surface-customer text-brand-700 border-brand-200',
                },
              ].map((step) => (
                <li key={step.num} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                  <span className="mt-0.5 text-xs font-semibold text-ink-400 tabular-nums">
                    {step.num}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-ink-950">{step.title}</span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${step.badgeClass}`}
                      >
                        {step.role}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-600">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section aria-label="Filter product campaigns" className="surface-card p-5">
        <form method="get" action="/" className="grid gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              type="search"
              name="q"
              defaultValue={sp.q || ''}
              placeholder="Search products or brands…"
              className="input-field pl-9"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              name="category"
              aria-label="Category"
              defaultValue={sp.category || ''}
              className="input-field"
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
              className="input-field"
            >
              <option value="">Any payout model</option>
              <option value="FIXED_PER_SALE">Fixed ₹ per sale</option>
              <option value="PERCENTAGE">% Commission</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <select
              name="sort"
              aria-label="Sort campaigns"
              defaultValue={sp.sort || 'newest'}
              className="input-field"
            >
              <option value="newest">Newest first</option>
              <option value="highest_payout">Highest payout / sale</option>
              <option value="popular">Most creators enrolled</option>
            </select>
          </div>

          <div className="sm:col-span-1">
            <button type="submit" className="btn-primary w-full justify-center py-2.5">
              Go
            </button>
          </div>
        </form>
      </section>

      {/* Product Campaign Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-ink-950 tabular-nums">
              Open product campaigns ({paginated.totalCount})
            </h2>
            <p className="text-xs text-ink-600">
              Pick a product, check how much you earn per sale, and enroll to receive your personal promo code.
            </p>
          </div>
          {sp.q || sp.category || sp.commissionType ? (
            <Link href="/" className="text-xs font-medium text-brand-600 hover:underline">
              Clear filters
            </Link>
          ) : null}
        </div>

        {paginated.items.length === 0 ? (
          <EmptyState
            title="No matching product campaigns"
            description="Try clearing your search filters, or sign in as a Business to list a new product."
            actionHref="/"
            actionLabel="Show all products"
          />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {paginated.items.map((item) => (
                <ProductCard key={item.id} item={item as ProductCardItem} />
              ))}
            </div>

            {paginated.totalPages > 1 ? (
              <div className="flex items-center justify-between pt-4 text-xs tabular-nums">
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
                      Previous
                    </Link>
                  ) : null}
                  {paginated.page < paginated.totalPages ? (
                    <Link
                      href={buildPageHref(paginated.page + 1)}
                      className="btn-secondary py-1.5 text-xs"
                    >
                      Next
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
