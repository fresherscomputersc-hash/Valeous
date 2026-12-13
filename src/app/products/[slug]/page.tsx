import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLink, Award, Store, Tag, Users } from 'lucide-react';
import { getCurrentActor } from '@/server/auth/session';
import { getProductDetailBySlug } from '@/server/services/marketplace.service';
import { EnrollProductWidget } from '@/components/marketplace/EnrollProductWidget';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { formatInr } from '@/lib/format';
import { AppError } from '@/lib/errors';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  try {
    const { slug } = await params;
    const p = await getProductDetailBySlug(slug, null);
    return {
      title: `${p.title} — ${p.brandName} Creator Campaign`,
      description: p.description.slice(0, 155),
      openGraph: {
        title: `${p.title} | ${p.brandName}`,
        description: `Earn ${formatInr(p.estimatedUnitCommissionPaise)}/sale promoting ${p.title} on VALUEOUS.`,
      },
    };
  } catch {
    return { title: 'Product Campaign' };
  }
}

export default async function ProductDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ promo?: string }>;
}) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const actor = await getCurrentActor();

  let product;
  try {
    product = await getProductDetailBySlug(
      slug,
      actor?.influencerProfile?.id ?? null
    );
  } catch (err) {
    if (err instanceof AppError && err.status === 404) {
      notFound();
    }
    throw err;
  }

  const ownsThisProduct = actor?.businessProfile?.id === product.businessId;
  const commissionHeadline =
    product.commissionType === 'FIXED_PER_SALE'
      ? `${formatInr(product.commissionFixedPaise)} flat per unit sold`
      : `${product.commissionPercent}% of every sale (~${formatInr(product.estimatedUnitCommissionPaise)} per unit)`;

  const payoutFormula =
    product.commissionType === 'FIXED_PER_SALE'
      ? `Fixed ${formatInr(product.commissionFixedPaise)} per verified order`
      : `${product.commissionPercent}% of ${formatInr(product.retailPricePaise)} retail MRP`;

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Marketplace', href: '/' },
          { label: product.brandName, href: `/brands/${product.businessSlug}` },
          { label: product.title },
        ]}
      />

      {sp.promo ? (
        <div className="rounded-xl border border-creator-200 bg-surface-creator px-5 py-3 text-xs text-creator-950">
          Verified creator promo code applied:{' '}
          <strong className="font-mono">{sp.promo}</strong>
          {product.buyerDiscountPercent > 0
            ? ` — Use this code at checkout for ${product.buyerDiscountPercent}% off.`
            : ''}
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Product Overview */}
        <div className="space-y-6 lg:col-span-7">
          <div className="surface-card overflow-hidden">
            {product.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.imageUrl}
                alt={product.imageAlt || `${product.title} by ${product.brandName}`}
                width={960}
                height={600}
                className="aspect-[16/10] w-full object-cover"
              />
            ) : null}

            <div className="space-y-4 p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-ink-200 bg-ink-50 px-3 py-1 text-xs font-medium text-ink-800">
                  {product.categoryName}
                </span>
                <StatusBadge status={product.status} />
                <span className="inline-flex items-center gap-1 text-xs text-ink-500 tabular-nums">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{product.activeInfluencersCount} active creators</span>
                </span>
              </div>

              <h1 className="text-2xl font-semibold tracking-tight text-ink-950 sm:text-3xl">
                {product.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm">
                <Link
                  href={`/brands/${product.businessSlug}`}
                  className="inline-flex min-h-[36px] items-center gap-1.5 font-medium text-brand-700 hover:underline"
                >
                  <Store className="h-4 w-4" aria-hidden="true" />
                  <span>{product.brandName}</span>
                </Link>
                <span className="text-ink-300">•</span>
                <span className="font-medium text-ink-800 tabular-nums">
                  Retail MRP: {formatInr(product.retailPricePaise)}
                </span>
                {product.externalProductUrl ? (
                  <a
                    href={product.externalProductUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[36px] items-center gap-1 text-xs font-medium text-ink-600 hover:text-brand-700 hover:underline"
                  >
                    <span>Product store page</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : null}
              </div>

              <p className="whitespace-pre-line text-sm leading-relaxed text-ink-700">
                {product.description}
              </p>
            </div>
          </div>

          {/* Earnings Simulator */}
          <div className="surface-card p-6">
            <h2 className="text-base font-semibold text-ink-950">
              Estimated creator earnings
            </h2>
            <p className="mt-1 text-xs text-ink-600">
              Projected INR payout based on verified orders using your promo code ({payoutFormula}):
            </p>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              {[10, 50, 200].map((salesCount) => (
                <div
                  key={salesCount}
                  className="rounded-xl border border-ink-200 bg-ink-50 p-3.5"
                >
                  <p className="text-xs font-medium text-ink-500 tabular-nums">
                    {salesCount} sales
                  </p>
                  <p className="mt-1 text-lg font-semibold text-creator-800 tabular-nums">
                    {formatInr(product.estimatedUnitCommissionPaise * salesCount)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Commission Terms + Enrollment Action */}
        <div className="space-y-6 lg:col-span-5">
          <div className="surface-card space-y-4 border-creator-200 bg-surface-creator p-6">
            <div className="flex items-center gap-2 text-xs font-medium text-creator-800">
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>Creator commission offer</span>
            </div>

            <div>
              <p className="text-2xl font-semibold text-ink-950 tabular-nums">
                {commissionHeadline}
              </p>
              <p className="mt-1 text-xs text-creator-800 tabular-nums">
                How payout is calculated: {payoutFormula}
              </p>
              {product.buyerDiscountPercent > 0 ? (
                <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-business-200 bg-white px-3 py-1.5 text-xs font-medium text-business-600 tabular-nums">
                  <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    Buyers save {product.buyerDiscountPercent}% at checkout with your code
                  </span>
                </p>
              ) : null}
            </div>

            <ul className="space-y-1.5 border-t border-creator-200 pt-3 text-xs text-ink-700">
              <li>• Personal promo code + tracked /r/CODE link upon approval</li>
              <li>• ASCI #ad disclosure kit included</li>
              <li>• Reconciled via store webhooks or CSV; withdraw to UPI/IMPS</li>
            </ul>
          </div>

          <EnrollProductWidget
            productId={product.id}
            businessId={product.businessId}
            productTitle={product.title}
            brandName={product.brandName}
            buyerDiscountPercent={product.buyerDiscountPercent}
            productStatus={product.status as 'ACTIVE' | 'PAUSED' | 'ENDED'}
            actorRole={actor?.user.role ?? null}
            ownsThisProduct={ownsThisProduct}
            existingEnrollment={product.viewerEnrollment}
          />
        </div>
      </div>
    </div>
  );
}
