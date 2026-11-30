'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/auth/AuthProvider';

export function HeroCtaButtons() {
  const { actor } = useAuth();

  if (!actor) {
    return (
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link href="/register?role=INFLUENCER" className="btn-primary px-5">
          Join as creator
        </Link>
        <Link href="/register?role=BUSINESS" className="btn-secondary px-5">
          List a product
        </Link>
        <Link
          href="/login"
          className="inline-flex min-h-[44px] items-center px-3 text-sm font-medium text-brand-700 transition-colors hover:text-brand-800"
        >
          Try demo accounts
        </Link>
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
