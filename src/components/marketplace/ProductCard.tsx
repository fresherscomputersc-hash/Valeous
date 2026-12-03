import React from 'react';
import Link from 'next/link';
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
        className="relative block aspect-[16/10] w-full overflow-hidden bg-ink-100"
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
        </div>
      </Link>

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

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-600">
          {item.description}
        </p>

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
