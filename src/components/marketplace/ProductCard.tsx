import React from 'react';
import Link from 'next/link';

import { ArrowRight, Bookmark, Sparkles, Star, Users } from 'lucide-react';

import { ArrowRight, Tag, Users } from 'lucide-react';

import { formatInr } from '@/lib/format';

export interface ProductCardItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  imageAlt: string | null;
  retailPricePaise: number;
  commissionType: 'FIXED_PER_SALE' | 'PERCENTAGE';
  commissionFixedPaise: number | null;
  commissionPercent: number | null;
  buyerDiscountPercent: number;
  estimatedUnitCommissionPaise: number;
  categoryName: string;
  brandName: string;
  businessSlug: string;
  activeInfluencersCount?: number;
}

export function ProductCard({ item }: { item: ProductCardItem }) {

  const discountedPaise =
    item.buyerDiscountPercent > 0
      ? Math.round(item.retailPricePaise * (1 - item.buyerDiscountPercent / 100))
      : item.retailPricePaise;

  const commissionLabel =
    item.commissionType === 'FIXED_PER_SALE'
      ? `${formatInr(item.commissionFixedPaise)} / sale`
      : `${item.commissionPercent}% (~${formatInr(item.estimatedUnitCommissionPaise)}/sale)`;

  return (
    <article className="surface-card group flex flex-col overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Image Header with Uplifted Badges */}

  const payoutHeadline =
    item.commissionType === 'FIXED_PER_SALE'
      ? `${formatInr(item.commissionFixedPaise)} / sale`
      : `${formatInr(item.estimatedUnitCommissionPaise)} / sale (${item.commissionPercent}%)`;

  const payoutFormula =
    item.commissionType === 'FIXED_PER_SALE'
      ? `Fixed ${formatInr(item.commissionFixedPaise)} per verified order`
      : `${item.commissionPercent}% of ${formatInr(item.retailPricePaise)} retail`;

  const discountLabel =
    item.buyerDiscountPercent > 0
      ? `${item.buyerDiscountPercent}% buyer discount`
      : 'Standard retail price';

  return (
    <article className="surface-card group flex flex-col overflow-hidden transition-colors duration-fast hover:border-ink-300">

      <Link
        href={`/products/${item.slug}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-surface-warm"
      >
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt={item.imageAlt || `${item.title} by ${item.brandName}`}
            width={640}
            height={400}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        ) : (

          <div className="flex h-full items-center justify-center bg-gradient-to-br from-surface-warm via-amber-50 to-brand-50 text-xs font-bold text-ink-500">
            {item.categoryName}
          </div>
        )}

        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {item.buyerDiscountPercent > 0 ? (
            <span className="rounded-full bg-brand-700 px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow-sm">
              {item.buyerDiscountPercent}% OFF

          <div className="flex h-full items-center justify-center text-xs font-medium text-ink-500">
            Product campaign
          </div>
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full border border-ink-200 bg-white/95 px-2.5 py-1 text-xs font-medium text-ink-900">
            {item.categoryName}
          </span>
          {item.buyerDiscountPercent > 0 ? (
            <span className="rounded-full bg-business-600 px-2.5 py-1 text-xs font-medium text-white tabular-nums">
              {item.buyerDiscountPercent}% off for buyers

            </span>
          ) : null}
          <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-ink-900 shadow-sm">
            {item.categoryName}
          </span>
        </div>

        <span
          aria-hidden="true"
          className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink-700 shadow-sm"
        >
          <Bookmark className="h-3.5 w-3.5" />
        </span>
      </Link>


      {/* Compact, Uplifted Content Body (minimizing empty space) */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <Link
              href={`/brands/${item.businessSlug}`}
              className="truncate font-bold text-brand-700 hover:underline"
            >
              {item.brandName}
            </Link>
            <span className="inline-flex shrink-0 items-center gap-0.5 font-bold text-amber-600">
              <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
              4.8
            </span>
          </div>

          <h3 className="line-clamp-2 text-base font-extrabold leading-snug text-ink-950 group-hover:text-brand-700">
            <Link href={`/products/${item.slug}`}>{item.title}</Link>
          </h3>

          <p className="line-clamp-2 text-xs leading-relaxed text-ink-600">
            {item.description}
          </p>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-ink-500">
          <Link
            href={`/brands/${item.businessSlug}`}
            className="font-medium text-ink-700 transition-colors hover:text-brand-600"
          >
            {item.brandName}
          </Link>
          <span className="tabular-nums font-medium text-ink-800">
            MRP {formatInr(item.retailPricePaise)}
          </span>
        </div>

        <h3 className="mt-1.5 line-clamp-2 text-base font-semibold tracking-tight text-ink-950 transition-colors group-hover:text-brand-600">
          <Link href={`/products/${item.slug}`}>{item.title}</Link>
        </h3>


          {/* Price + Creator Payout Side-by-Side (eliminates empty right whitespace) */}
          <div className="grid grid-cols-2 gap-2 pt-1.5">
            <div className="rounded-xl bg-surface-warm px-3 py-2">
              <p className="text-[10px] font-semibold text-ink-500">Buyer Price</p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-sm font-black text-ink-950">
                  {formatInr(discountedPaise)}
                </span>
                {item.buyerDiscountPercent > 0 && (
                  <span className="text-[11px] text-ink-400 line-through">
                    {formatInr(item.retailPricePaise)}
                  </span>
                )}
              </div>
            </div>


            <div className="rounded-xl border border-creator-200 bg-creator-50/80 px-3 py-2">
              <p className="flex items-center gap-1 text-[10px] font-bold text-creator-800">
                <Sparkles className="h-3 w-3" />
                Creator Earns
              </p>
              <p className="truncate text-xs font-extrabold text-creator-950">
                {commissionLabel}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-ink-100 pt-2.5 text-xs">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500">
            <Users className="h-3.5 w-3.5 text-creator-700" />
            {item.activeInfluencersCount ?? 0} creators promoting

        {/* Consistent Unit Economics Summary */}
        <div className="mt-4 rounded-lg border border-creator-200 bg-surface-creator px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-creator-800">Creator payout</span>
            <span className="text-[11px] font-medium text-ink-600 tabular-nums">
              {discountLabel}
            </span>
          </div>
          <p className="mt-0.5 text-sm font-semibold text-creator-950 tabular-nums">
            {payoutHeadline}
          </p>
          <p className="mt-0.5 text-[11px] text-creator-800/90 tabular-nums">
            {payoutFormula}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-ink-200/70 pt-3 mt-4 text-xs">
          <span className="inline-flex items-center gap-1.5 text-ink-500 tabular-nums">
            {typeof item.activeInfluencersCount === 'number' ? (
              <>
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {item.activeInfluencersCount}{' '}
                  {item.activeInfluencersCount === 1 ? 'creator' : 'creators'}
                </span>
              </>
            ) : (
              <>
                <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Verified campaign</span>
              </>
            )}

          </span>

          <Link
            href={`/products/${item.slug}`}

            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-brand-700"
          >
            <span>View &amp; Earn</span>
            <ArrowRight className="h-3.5 w-3.5" />

            className="inline-flex min-h-[36px] items-center gap-1 font-medium text-brand-600 transition-colors hover:text-brand-700"
          >
            <span>View offer &amp; payout</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-fast group-hover:translate-x-0.5"
              aria-hidden="true"
            />

          </Link>
        </div>
      </div>
    </article>
  );
}
