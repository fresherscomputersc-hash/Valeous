import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles, Star, Users } from 'lucide-react';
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
    <article className="surface-card group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-ink-300">
      {/* Image Header */}
      <Link
        href={`/products/${item.slug}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-surface-warm"
      >
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt={item.imageAlt || item.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-surface-warm text-xs font-semibold text-ink-500">
            {item.categoryName}
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {item.buyerDiscountPercent > 0 ? (
            <span className="rounded-full bg-brand-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
              {item.buyerDiscountPercent}% OFF
            </span>
          ) : null}
          <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-ink-900">
            {item.categoryName}
          </span>
        </div>
      </Link>

      {/* Content Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <Link
              href={`/brands/${item.businessSlug}`}
              className="truncate font-semibold text-brand-700 hover:underline"
            >
              {item.brandName}
            </Link>
            <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-ink-800 tabular-nums">
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              4.8
            </span>
          </div>

          <h3 className="line-clamp-2 text-base font-bold leading-snug tracking-tight text-ink-950 group-hover:text-brand-700">
            <Link href={`/products/${item.slug}`}>{item.title}</Link>
          </h3>

          <p className="line-clamp-2 text-xs leading-relaxed text-ink-600">
            {item.description}
          </p>

          {/* Price + Creator Payout Hairline Split (no nested cards) */}
          <div className="grid grid-cols-2 divide-x divide-ink-200/80 border-t border-ink-100 pt-3">
            <div className="pr-3">
              <p className="text-[11px] font-medium text-ink-500">Buyer Price</p>
              <div className="mt-0.5 flex items-baseline gap-1.5 tabular-nums">
                <span className="text-sm font-extrabold text-ink-950">
                  {formatInr(discountedPaise)}
                </span>
                {item.buyerDiscountPercent > 0 && (
                  <span className="text-[11px] text-ink-400 line-through">
                    {formatInr(item.retailPricePaise)}
                  </span>
                )}
              </div>
            </div>

            <div className="pl-3">
              <p className="flex items-center gap-1 text-[11px] font-medium text-creator-700">
                <Sparkles className="h-3 w-3" />
                Creator Earns
              </p>
              <p className="mt-0.5 truncate font-mono text-xs font-bold text-creator-800 tabular-nums">
                {commissionLabel}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-500 tabular-nums">
            <Users className="h-3.5 w-3.5 text-creator-700" />
            {item.activeInfluencersCount ?? 0} promoting
          </span>

          <Link
            href={`/products/${item.slug}`}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-ink-950 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-600"
          >
            <span>View &amp; Earn</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
