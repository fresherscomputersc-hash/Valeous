import React from 'react';
import Link from 'next/link';

import { Flame, Layers, Search, Wallet } from 'lucide-react';

import {
  Award,
  BadgeCheck,
  Briefcase,
  FileCheck2,
  ShieldCheck,
  User,
} from 'lucide-react';

import {
  listAllCategories,
  listMarketplaceProductsPaginated,
} from '@/server/services/marketplace.service';
import { ProductCard, type ProductCardItem } from '@/components/marketplace/ProductCard';

import { HeroSlider } from '@/components/marketplace/HeroSlider';

import { HeroCtaButtons } from '@/components/marketplace/HeroCtaButtons';
import { HeroValueStage } from '@/components/marketplace/HeroValueStage';
import { PlatformBannerStrip } from '@/components/marketplace/PlatformBannerStrip';
import { RoleShowcase } from '@/components/marketplace/RoleShowcase';
import { FilterBar } from '@/components/marketplace/FilterBar';

import { EmptyState } from '@/components/ui/EmptyState';
import { StepCard } from '@/components/ui/StepCard';
import { TrustBadge } from '@/components/ui/TrustBadge';
import { Accordion, type AccordionItem } from '@/components/ui/Accordion';

const FAQ_ITEMS: AccordionItem[] = [
  {
    id: 'payout-calc',
    question: 'How is creator payout calculated on every campaign?',
    answer:
      'Every product card states the exact payout rule set by the brand: either a fixed ₹ amount per verified order, or a percentage of the retail price (MRP). Creators keep 100% of the advertised payout; brands pay a transparent 10% platform fee on settled commissions.',
  },
  {
    id: 'verified-code',
    question: 'What does "Verified code" and "Verified proof review" mean?',
    answer:
      'A Verified code is issued uniquely to an approved creator for a specific brand campaign and tracked via /r/CODE links and store order webhooks/CSV reconciliation. Verified proof reviews require structured proof_type disclosures (Visited, Researched, Gifted, or Paid) so buyers see real context.',
  },
  {
    id: 'settlement-timing',
    question: 'When are INR commissions settled to a creator’s UPI or bank account?',
    answer:
      'Brands can settle commissions immediately upon order sync or apply an optional 7-day return clearance window (PENDING_CLEARANCE) for COD/return protection. Once cleared, creators can withdraw from ₹200 directly to verified UPI VPAs or Bank IMPS with downloadable UTR vouchers.',
  },
  {
    id: 'asci-compliance',
    question: 'How does VALUEOUS handle ASCI #ad compliance in India?',
    answer:
      'Every approved enrollment generates an ASCI-compliant #ad / #collab caption kit alongside the personal promo code and short-link, helping creators and brands stay compliant with Indian advertising rules.',
  },
];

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

    <div className="space-y-16">
      {/* 1. Hero: Clear 3-Second Value Proposition + Interactive INR Settlement Stage */}
      <section className="rounded-2xl border border-ink-200 bg-white px-5 py-7 sm:px-9 sm:py-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h1 className="text-3xl font-semibold tracking-tight text-ink-950 sm:text-[42px] sm:leading-[1.1]">
              Pay only for verified sales. Earn in INR per order.
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-600 sm:text-base">
              Indian D2C brands fund an INR wallet and set per-sale rewards. Creators share tracked promo codes with ASCI #ad kits—and buyers get real discounts backed by proof.
            </p>

            <HeroCtaButtons />
          </div>

          <div className="lg:col-span-6">
            <HeroValueStage />

          </div>
        </div>
      </section>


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

      {/* Animated Platform Guarantee Banner */}
      <PlatformBannerStrip />

      {/* 2. How Value Flows */}
      <section aria-labelledby="how-value-flows-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="how-value-flows-heading"
              className="text-2xl font-semibold tracking-tight text-ink-950"
            >
              How value flows on VALUEOUS
            </h2>
            <p className="mt-1 text-sm text-ink-600">
              Every order moves through one accountable INR ledger from brand wallet to UPI.
            </p>

          </div>
          <Link
            href="/how-it-works"
            className="inline-flex min-h-[44px] items-center text-xs font-medium text-brand-600 hover:underline"
          >
            Read full operational flow →
          </Link>
        </div>


          <div className="sm:col-span-1">
            <button type="submit" className="btn-primary w-full justify-center py-2 text-xs">
              Apply
            </button>
          </div>
        </form>

        <div className="grid gap-5 md:grid-cols-3">
          <StepCard
            stepNumber="01"
            roleLabel="Business"
            title="List products & fund INR wallet"
            description="Set a fixed ₹ or % commission plus an optional buyer discount. Top up your Campaign Wallet — you only pay on verified orders."
            badgeClass="border-business-200 bg-surface-business text-business-600"
            icon={<Briefcase className="h-4 w-4" />}
          />
          <StepCard
            stepNumber="02"
            roleLabel="Creator"
            title="Enroll & share tracked codes"
            description="Apply in one click, get a personal promo code, a /r/CODE redirect link, and a ready-to-post ASCI #ad disclosure kit."
            badgeClass="border-creator-200 bg-surface-creator text-creator-800"
            icon={<Award className="h-4 w-4" />}
          />
          <StepCard
            stepNumber="03"
            roleLabel="Customer"
            title="Redeem offers & leave proof"
            description="Buyers use verified promo codes for real savings and share structured proof reviews. Creators withdraw cleared INR to UPI."
            badgeClass="border-brand-200 bg-surface-customer text-brand-700"
            icon={<User className="h-4 w-4" />}
          />
        </div>

      </section>

      {/* 3. Featured Campaigns (Marketplace Grid) */}
      <section id="campaigns" aria-labelledby="campaigns-heading" className="space-y-5 scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>

            <h2 className="text-xl font-extrabold tracking-tight text-ink-950 sm:text-2xl">
              Open Product Campaigns ({paginated.totalCount})
            </h2>
            <p className="text-xs text-ink-600">
              Compare buyer savings and creator INR payouts in one glance.

            <h2
              id="campaigns-heading"
              className="text-2xl font-semibold tracking-tight text-ink-950 tabular-nums"
            >
              Open product campaigns ({paginated.totalCount})
            </h2>
            <p className="mt-1 text-sm text-ink-600">
              Every card shows the exact retail MRP, buyer discount, and creator payout formula.

            </p>
          </div>
          {sp.q || sp.category || sp.commissionType ? (
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center text-xs font-medium text-brand-600 hover:underline"
            >
              Clear filters
            </Link>
          ) : null}
        </div>

        <FilterBar
          categories={categories}
          q={sp.q}
          category={sp.category}
          commissionType={sp.commissionType}
          sort={sp.sort}
        />

        {paginated.items.length === 0 ? (
          <EmptyState
            title="No matching product campaigns"
            description="Try clearing your search filters, or sign in as a Business to list a new product."
            actionHref="/"
            actionLabel="Show all products"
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

              <div className="flex items-center justify-between pt-2 text-xs tabular-nums">
                <span className="text-ink-600">

                  Page {paginated.page} of {paginated.totalPages} ({paginated.totalCount}{' '}
                  campaigns)
                </span>
                <div className="flex gap-2">
                  {paginated.page > 1 ? (
                    <Link
                      href={buildPageHref(paginated.page - 1)}
                      className="btn-secondary min-h-[44px] px-4 py-2 text-xs"
                    >
                      Previous
                    </Link>
                  ) : null}
                  {paginated.page < paginated.totalPages ? (
                    <Link
                      href={buildPageHref(paginated.page + 1)}
                      className="btn-secondary min-h-[44px] px-4 py-2 text-xs"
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

      {/* 4. Trust & Proof Section */}
      <section aria-labelledby="trust-heading" className="space-y-6">
        <div className="max-w-2xl">
          <h2 id="trust-heading" className="text-2xl font-semibold tracking-tight text-ink-950">
            Built for accountability, not hype
          </h2>
          <p className="mt-1 text-sm text-ink-600">
            Every claim, code, and rupee is backed by verifiable platform rules.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <TrustBadge
            pill="Verified code"
            tone="brand"
            icon={<BadgeCheck className="h-5 w-5" aria-hidden="true" />}
            title="Unique creator attribution"
            description="Promo codes are issued exclusively to approved creators and tied to /r/CODE redirect links and store order sync—preventing coupon-aggregator leakage."
          />
          <TrustBadge
            pill="ASCI #ad"
            tone="creator"
            icon={<FileCheck2 className="h-5 w-5" aria-hidden="true" />}
            title="Verified proof & disclosure"
            description="Creator recommendations declare proof context (Visited, Researched, Gifted, or Paid) and ship with ASCI-compliant #ad caption templates."
          />
          <TrustBadge
            pill="INR Ledger"
            tone="business"
            icon={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
            title="7-day clearance & UTR receipts"
            description="Businesses can protect against COD returns with a 7-day clearance hold. Settled commissions withdraw via UPI or IMPS with printable UTR vouchers."
          />
        </div>
      </section>

      {/* 5. Role-Specific Interactive Showcase */}
      <section aria-labelledby="roles-heading" className="space-y-6">
        <div className="max-w-2xl">
          <h2 id="roles-heading" className="text-2xl font-semibold tracking-tight text-ink-950">
            Built for all three sides of the transaction
          </h2>
          <p className="mt-1 text-sm text-ink-600">
            Switch tabs to see how VALUEOUS protects your money, time, and trust.
          </p>
        </div>

        <RoleShowcase />
      </section>

      {/* 6. FAQ */}
      <section aria-labelledby="faq-heading" className="mx-auto max-w-3xl space-y-5">
        <div className="text-center">
          <h2 id="faq-heading" className="text-2xl font-semibold tracking-tight text-ink-950">
            Frequently asked questions
          </h2>
          <p className="mt-1 text-sm text-ink-600">
            Clear answers on payouts, verification, and compliance.
          </p>
        </div>
        <Accordion items={FAQ_ITEMS} />
      </section>

      {/* 7. Final CTA */}
      <section className="rounded-2xl border border-ink-200 bg-white px-6 py-10 text-center sm:px-10">
        <h2 className="text-2xl font-semibold tracking-tight text-ink-950 sm:text-3xl">
          Ready to start on VALUEOUS?
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-ink-600">
          Free for Customers and Creators. Performance-only for Indian D2C Businesses.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/register?role=INFLUENCER" className="btn-primary px-5">
            Join as a Creator
          </Link>
          <Link href="/register?role=BUSINESS" className="btn-secondary px-5">
            List a Business product
          </Link>
          <Link href="/pricing" className="btn-secondary px-5">
            View pricing &amp; fees
          </Link>
        </div>
      </section>
    </div>
  );
}
