'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/components/auth/AuthProvider';

export default function CustomerLayout({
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
      router.replace(
        `/login?next=${encodeURIComponent(pathname || '/customer/dashboard')}`
      );
      return;
    }
    if (actor.user.role !== 'CUSTOMER' || !actor.customerProfile) {
      router.replace('/');
    }
  }, [ready, actor, pathname, router]);

  if (
    !ready ||
    !actor ||
    actor.user.role !== 'CUSTOMER' ||
    !actor.customerProfile
  ) {
    return (
      <div className="py-12 text-center text-xs text-ink-500">
        Loading Customer Hub…
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="surface-card flex flex-col gap-2.5 px-4 py-2.5 lg:flex-row lg:items-center lg:justify-between lg:px-5">
        <div className="flex shrink-0 items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-brand-600" aria-hidden="true" />
            <p className="text-xs font-bold tracking-tight text-ink-950 sm:text-sm">
              Customer Hub
            </p>
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700">
              Find · Save · Use
            </span>
          </div>
        </div>

        <nav
          aria-label="Customer navigation"
          className="-mx-1 flex flex-nowrap items-center gap-1 overflow-x-auto px-1 text-xs font-semibold whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {[
            { href: '/customer/dashboard', label: 'Overview' },
            { href: '/customer/explore', label: 'Explore' },
            { href: '/customer/offers', label: 'Find Offers' },
            { href: '/customer/passport', label: 'Value Passport' },
            { href: '/customer/requests', label: 'My Requests' },
            { href: '/customer/bookings', label: 'My Bookings' },
          ].map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  active
                    ? 'inline-flex min-h-[34px] shrink-0 items-center rounded-full bg-brand-600 px-3.5 py-1 font-semibold text-white'
                    : 'inline-flex min-h-[34px] shrink-0 items-center rounded-full px-3 py-1 font-semibold text-ink-600 transition-colors hover:bg-ink-100/80 hover:text-ink-950'
                }
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/"
            className="inline-flex min-h-[34px] shrink-0 items-center rounded-full border border-ink-200/80 bg-surface-canvas px-3 py-1 font-semibold text-ink-700 transition-colors hover:bg-ink-100/80 hover:text-ink-950"
          >
            Marketplace
          </Link>
        </nav>
      </div>

      {children}
    </div>
  );
}
