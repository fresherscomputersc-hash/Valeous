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
  const commissionLabel =
    item.commissionType === 'FIXED_PER_SALE'
      ? `${formatInr(item.commissionFixedPaise)} / sale`
      : `${item.commissionPercent}% commission (~${formatInr(item.estimatedUnitCommissionPaise)}/sale)`;

  return (
    <article className="surface-card group flex flex-col overflow-hidden transition-colors duration-150 hover:border-ink-300">
      <Link
        href={`/products/${item.slug}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-ink-100"
      >
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt={item.imageAlt || item.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs font-medium text-ink-400">
            Product campaign
          </div>
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full border border-ink-200 bg-white/95 px-2.5 py-1 text-xs font-medium text-ink-900">
            {item.categoryName}
          </span>
          {item.buyerDiscountPercent > 0 ? (
            <span className="rounded-full bg-business-600 px-2.5 py-1 text-xs font-medium text-white tabular-nums">
              {item.buyerDiscountPercent}% buyer discount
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
          <span className="tabular-nums">Retail {formatInr(item.retailPricePaise)}</span>
        </div>

        <h3 className="mt-1.5 line-clamp-2 text-base font-semibold tracking-tight text-ink-950 transition-colors group-hover:text-brand-600">
          <Link href={`/products/${item.slug}`}>{item.title}</Link>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-600">
          {item.description}
        </p>

        {/* Creator Commission Summary */}
        <div className="mt-4 rounded-lg border border-creator-200 bg-surface-creator px-3.5 py-2.5">
          <p className="text-xs font-medium text-creator-800">Creator payout</p>
          <p className="mt-0.5 text-sm font-semibold text-creator-950 tabular-nums">
            {commissionLabel}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-ink-200/70 pt-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-ink-500 tabular-nums">
            {typeof item.activeInfluencersCount === 'number' ? (
              <>
                <Users className="h-3.5 w-3.5" />
                <span>
                  {item.activeInfluencersCount}{' '}
                  {item.activeInfluencersCount === 1 ? 'creator' : 'creators'} promoting
                </span>
              </>
            ) : (
              <>
                <Tag className="h-3.5 w-3.5" />
                <span>Promo code campaign</span>
              </>
            )}
          </span>

          <Link
            href={`/products/${item.slug}`}
            className="inline-flex items-center gap-1 font-medium text-brand-600 transition-colors hover:text-brand-700"
          >
            <span>Enroll &amp; earn</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
