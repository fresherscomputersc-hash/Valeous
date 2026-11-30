'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Award, Briefcase, User } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';

export function HeroCtaButtons() {
  const { actor } = useAuth();

  if (!actor) {
    return (
      <div className="mt-6 space-y-3">
        <p className="text-xs font-medium text-ink-500">Choose your path to get started:</p>
        <div className="grid gap-2.5 sm:grid-cols-3">
          <Link
            href="/register?role=BUSINESS"
            className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-business-200 bg-surface-business px-4 py-3 text-left transition-colors hover:border-business-400"
          >
            <div>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-business-600">
                <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                I&apos;m a Business
              </span>
              <span className="mt-0.5 block text-[11px] text-ink-600">
                Pay only on tracked sales
              </span>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-business-600" aria-hidden="true" />
          </Link>

          <Link
            href="/register?role=INFLUENCER"
            className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-creator-200 bg-surface-creator px-4 py-3 text-left transition-colors hover:border-creator-500"
          >
            <div>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-creator-800">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                I&apos;m a Creator
              </span>
              <span className="mt-0.5 block text-[11px] text-ink-600">
                Earn ₹ per verified sale
              </span>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-creator-800" aria-hidden="true" />
          </Link>

          <Link
            href="/register?role=CUSTOMER"
            className="flex min-h-[48px] items-center justify-between gap-2 rounded-xl border border-brand-200 bg-surface-customer px-4 py-3 text-left transition-colors hover:border-brand-400"
          >
            <div>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-brand-700">
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                I&apos;m a Customer
              </span>
              <span className="mt-0.5 block text-[11px] text-ink-600">
                Discover verified offers
              </span>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
          </Link>
        </div>
        <p className="text-xs text-ink-500">
          Want to explore first?{' '}
          <Link href="/login" className="font-medium text-brand-600 hover:underline">
            Sign in with a demo account
          </Link>{' '}
          or{' '}
          <Link href="#campaigns" className="font-medium text-brand-600 hover:underline">
            browse live campaigns below
          </Link>
          .
        </p>
      </div>
    );
  }

  if (actor.user.role === 'CUSTOMER') {
    return (
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link href="/customer/offers" className="btn-primary px-5">
          Explore offers
        </Link>
        <Link href="/customer/dashboard" className="btn-secondary px-5">
          Customer hub
        </Link>
      </div>
    );
  }

  if (actor.user.role === 'BUSINESS') {
    return (
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link href="/business/products/new" className="btn-primary px-5">
          Post new product
        </Link>
        <Link href="/business/sales" className="btn-secondary px-5">
          Sales &amp; CSV import
        </Link>
        <Link href="/business/wallet" className="btn-secondary px-5">
          Campaign wallet
        </Link>
      </div>
    );
  }

  if (actor.user.role === 'INFLUENCER') {
    return (
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link href="/influencer/campaigns" className="btn-primary px-5">
          View my promo codes
        </Link>
        <Link href="/influencer/earnings" className="btn-secondary px-5">
          Open earnings wallet
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <Link href="/admin" className="btn-primary px-5">
        Open admin &amp; payout console
      </Link>
    </div>
  );
}
