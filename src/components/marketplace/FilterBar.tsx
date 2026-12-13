import React from 'react';
import Link from 'next/link';
import { Search, SlidersHorizontal } from 'lucide-react';

export interface FilterCategory {
  id: string;
  name: string;
  slug: string;
}

export function FilterBar({
  categories,
  q = '',
  category = '',
  commissionType = '',
  sort = 'newest',
}: {
  categories: FilterCategory[];
  q?: string;
  category?: string;
  commissionType?: string;
  sort?: string;
}) {
  const hasActiveFilters = Boolean(q || category || commissionType);

  return (
    <section aria-label="Filter product campaigns" className="surface-card p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2 md:hidden">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-700">
          <SlidersHorizontal className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
          Filter campaigns
        </span>
        {hasActiveFilters ? (
          <Link href="/" className="text-xs font-medium text-brand-600 hover:underline">
            Clear all
          </Link>
        ) : null}
      </div>

      <form method="get" action="/" className="grid gap-3 sm:grid-cols-12">
        <div className="relative sm:col-span-4">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-400"
            aria-hidden="true"
          />
          <input
            type="search"
            name="q"
            aria-label="Search products or brands"
            defaultValue={q}
            placeholder="Search products or brands…"
            className="input-field pl-9"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            name="category"
            aria-label="Category"
            defaultValue={category}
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
            defaultValue={commissionType}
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
            defaultValue={sort}
            className="input-field"
          >
            <option value="newest">Newest first</option>
            <option value="highest_payout">Highest payout / sale</option>
            <option value="popular">Most creators enrolled</option>
          </select>
        </div>

        <div className="sm:col-span-1">
          <button type="submit" className="btn-primary w-full justify-center">
            Apply
          </button>
        </div>
      </form>
    </section>
  );
}
