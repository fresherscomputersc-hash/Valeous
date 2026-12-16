'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/AuthProvider';

export default function BusinessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { actor, ready } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    if (!actor) {
      router.replace(`/login?next=${encodeURIComponent(pathname || '/business/dashboard')}`);
      return;
    }
    if (actor.user.role !== 'BUSINESS' || !actor.businessProfile) {
      router.replace('/');
    }
  }, [ready, actor, pathname, router]);

  if (!ready || !actor || actor.user.role !== 'BUSINESS' || !actor.businessProfile) {
    return (
      <div className="py-12 text-center text-xs text-ink-500">
        Loading Business Hub…
      </div>
    );
  }

  const subLinkClass = (href: string) =>
    `inline-flex min-h-[36px] items-center rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
      pathname === href
        ? 'bg-ink-950 text-white'
        : 'text-ink-600 hover:bg-ink-100/80 hover:text-ink-950'
    }`;

  return (
    <div className="space-y-6">
      <div className="surface-card flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-business-600" aria-hidden="true" />
          <p className="text-sm font-bold tracking-tight text-ink-950">
            {actor.businessProfile.brandName}
          </p>
          <span className="rounded-full bg-business-50 px-2.5 py-0.5 text-[11px] font-semibold text-business-700">
            Business Hub
          </span>
        </div>

        <nav
          aria-label="Business navigation"
          className="flex flex-wrap items-center gap-1"
        >
          <Link href="/business/dashboard" className={subLinkClass('/business/dashboard')}>
            Overview
          </Link>
          <Link href="/business/products" className={subLinkClass('/business/products')}>
            My Products
          </Link>
          <Link href="/business/kyc" className={subLinkClass('/business/kyc')}>
            KYC Verification
          </Link>
          <Link href="/business/services" className={subLinkClass('/business/services')}>
            Services
          </Link>
          <Link href="/business/availability" className={subLinkClass('/business/availability')}>
            Availability
          </Link>
          <Link
            href="/business/products/new"
            className="inline-flex min-h-[36px] items-center rounded-full bg-brand-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700"
          >
            + Post Product
          </Link>
          <Link
            href="/business/enrollments"
            className={subLinkClass('/business/enrollments')}
          >
            Influencer Requests
          </Link>
          <Link
            href="/business/sales"
            className={subLinkClass('/business/sales')}
          >
            Sales &amp; CSV
          </Link>
          <Link href="/business/wallet" className={subLinkClass('/business/wallet')}>
            Campaign Wallet
          </Link>
          <Link
            href="/business/integrations"
            className={subLinkClass('/business/integrations')}
          >
            Store Webhooks
          </Link>
          <Link href="/business/profile" className={subLinkClass('/business/profile')}>
            Brand Profile
          </Link>
        </nav>
      </div>

      {children}
    </div>
  );
}
