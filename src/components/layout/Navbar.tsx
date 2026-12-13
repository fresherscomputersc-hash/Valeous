'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Briefcase,
  Lock,
  LogOut,
  MailWarning,
  Menu,
  PlusCircle,
  Search,
  Shield,

  SlidersHorizontal,
  Sparkles,


  Tag,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { formatInr } from '@/lib/format';
import { useAuth } from '@/components/auth/AuthProvider';
import { NotificationBell } from '@/components/layout/NotificationBell';
import { FilterDrawer } from '@/components/layout/FilterDrawer';
import { ValueousLogo } from '@/components/ui/ValueousLogo';
import { useToast } from '@/components/ui/ToastProvider';

export function Navbar({ demoMode: _demoMode }: { demoMode?: boolean }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [resendingVerify, setResendingVerify] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { actor } = useAuth();
  const { notify } = useToast();

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/?q=${encodeURIComponent(q)}` : '/');
    setMobileOpen(false);
  }

  async function handleLogout() {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // clear client session even on network hiccup
    }
    setMobileOpen(false);
    notify('Signed out', 'info');
    window.location.assign('/');
  }

  async function handleSendVerification() {
    setResendingVerify(true);
    try {
      const res = await fetch('/api/auth/verify-email', {
        method: 'PUT',
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data?.error?.message || 'Could not send verification link', 'error');
        return;
      }
      if (data.verificationPath) {
        notify('Opening email verification confirmation…', 'info');
        router.push(data.verificationPath);
      } else {
        notify('Email is already verified!', 'success');
      }
    } catch {
      notify('Network error while requesting verification', 'error');
    } finally {
      setResendingVerify(false);
    }
  }

  const navLinkClass = (href: string) =>

    `inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition whitespace-nowrap ${

    `inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${

      pathname === href || (href !== '/' && pathname.startsWith(href))
        ? 'bg-business-600 text-white shadow-sm'
        : 'text-ink-700 hover:bg-surface-warm hover:text-ink-950'
    }`;

  return (
    <>

      <header className="sticky top-0 z-40 border-b border-ink-200/80 bg-white/95 backdrop-blur-md shadow-xs">
        {demoMode ? (
          <div className="bg-business-700 px-4 py-1 text-center text-[11px] text-brand-100">
            <span className="font-bold text-amber-300">Live Interactive Platform</span> —
            Trusted Creator discovery, transparent INR booking &amp; verified outcomes.
          </div>
        ) : null}

        {actor && !actor.user.emailVerified ? (
          <div className="flex flex-wrap items-center justify-center gap-3 border-b border-amber-200 bg-amber-50 px-4 py-1.5 text-xs text-amber-950">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <MailWarning className="h-3.5 w-3.5 text-amber-700" />
              Please verify your email ({actor.user.email}) for full account protection.
            </span>
            <button
              type="button"
              disabled={resendingVerify}
              onClick={handleSendVerification}
              className="rounded-lg bg-amber-900 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-950"
            >
              {resendingVerify ? 'Sending…' : 'Verify Email Now'}
            </button>
          </div>
        ) : null}

    <header className="sticky top-0 z-40 border-b border-ink-200 bg-white/95 backdrop-blur">
      {actor && !actor.user.emailVerified ? (
        <div className="flex flex-wrap items-center justify-center gap-3 border-b border-amber-200 bg-amber-50 px-4 py-1.5 text-xs text-amber-950">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <MailWarning className="h-3.5 w-3.5 text-amber-700" />
            Please verify your email ({actor.user.email}) for full account protection.
          </span>
          <button
            type="button"
            disabled={resendingVerify}
            onClick={handleSendVerification}
            className="rounded-lg bg-amber-900 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-950"
          >
            {resendingVerify ? 'Sending…' : 'Verify Email Now'}
          </button>
        </div>
      ) : null}

      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8"
      >
        <div className="flex items-center gap-5">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-base font-semibold text-white shadow-sm">
              V
            </span>
            <div>
              <span className="block text-base font-semibold tracking-tight text-ink-950">
                VALUEOUS
              </span>
            </div>
          </Link>


        <nav
          aria-label="Primary navigation"
          className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8"
        >
          {/* Left: Creative V+$ Logo + Quick Links */}
          <div className="flex items-center gap-4">
            <Link href="/" className="shrink-0">
              <ValueousLogo size={38} />
            </Link>

            <div className="hidden items-center gap-1 xl:flex">
              <Link href="/" className={navLinkClass('/')}>
                <Tag className="h-3.5 w-3.5" />
                <span>Marketplace</span>
              </Link>
              <Link href="/categories" className={navLinkClass('/categories')}>
                <span>Categories</span>
              </Link>
              <Link href="/how-it-works" className={navLinkClass('/how-it-works')}>
                <span>How It Works</span>
              </Link>
              <Link href="/pricing" className={navLinkClass('/pricing')}>
                <span>Pricing</span>
              </Link>
            </div>
          </div>

          {/* Center: Top E-Commerce Search Bar + Filter Drawer Trigger */}
          <div className="order-3 flex w-full items-center gap-2 md:order-2 md:max-w-md lg:max-w-lg xl:max-w-md">
            <form onSubmit={handleSearchSubmit} className="relative flex flex-1 items-center">
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, brands, skincare, cafes…"
                aria-label="Search marketplace"
                className="min-h-[42px] w-full rounded-l-xl border border-r-0 border-ink-200 bg-surface-canvas pl-10 pr-3 text-xs text-ink-950 placeholder:text-ink-400 focus:border-brand-600 focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[42px] rounded-r-xl bg-brand-600 px-4 text-xs font-bold text-white transition hover:bg-brand-700"
              >
                Search
              </button>
            </form>

            <button
              type="button"
              onClick={() => setFilterOpen(true)}
              aria-label="Open filter menu"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-ink-200 bg-surface-warm px-3.5 text-xs font-bold text-business-700 transition hover:border-brand-400 hover:bg-white"
            >
              <SlidersHorizontal className="h-4 w-4 text-brand-600" />
              <span className="hidden sm:inline">Filters</span>
            </button>
          </div>

          {/* Right: Role Links + Auth Actions */}
          <div className="order-2 hidden items-center gap-2 md:order-3 md:flex">
            {actor?.user.role === 'INFLUENCER' && (
              <>

                <Link href="/creator/dashboard" className={navLinkClass('/creator')}>
                  <Sparkles className="h-3.5 w-3.5 text-creator-600" />
                  <span>Creator Studio</span>
                </Link>
                <Link href="/creator/earnings" className={navLinkClass('/creator/earnings')}>
                  <Wallet className="h-3.5 w-3.5" />
                  <span>{formatInr(actor.influencerProfile?.availableBalancePaise ?? 0)}</span>

                <Link
                  href="/influencer/dashboard"
                  className={navLinkClass('/influencer/dashboard')}
                >
                  <User className="h-4 w-4" />
                  <span>Studio</span>
                </Link>
                <Link
                  href="/influencer/campaigns"
                  className={navLinkClass('/influencer/campaigns')}
                >
                  <span>Promo codes</span>
                </Link>
                <Link
                  href="/influencer/earnings"
                  className={navLinkClass('/influencer/earnings')}
                >
                  <Wallet className="h-4 w-4" />
                  <span className="tabular-nums">
                    Wallet ({formatInr(actor.influencerProfile?.availableBalancePaise ?? 0)})
                  </span>

                </Link>
              </>
            )}

            {actor?.user.role === 'CUSTOMER' && (
              <>
                <Link href="/customer/explore" className={navLinkClass('/customer/explore')}>
                  <span>Explore</span>
                </Link>
                <Link href="/customer/passport" className={navLinkClass('/customer/passport')}>
                  <span>Passport</span>
                </Link>
                <Link href="/customer/dashboard" className={navLinkClass('/customer/dashboard')}>
                  <User className="h-3.5 w-3.5" />
                  <span>Hub</span>
                </Link>
              </>
            )}

            {actor?.user.role === 'BUSINESS' && (
              <>
                <Link href="/business/dashboard" className={navLinkClass('/business/dashboard')}>
                  <Briefcase className="h-3.5 w-3.5" />
                  <span>Business Hub</span>
                </Link>
                <Link href="/business/products/new" className="btn-primary min-h-[40px] py-1.5 text-xs">
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span>Post Offer</span>
                </Link>
              </>
            )}

            {actor?.user.role === 'ADMIN' && (
              <Link href="/admin" className={navLinkClass('/admin')}>
                <Shield className="h-3.5 w-3.5" />
                <span>Admin</span>
              </Link>
            )}

            {actor ? (
              <>
                <NotificationBell userId={actor.user.id} />
                <Link
                  href="/settings/security"
                  title="Password & Active Sessions"
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-ink-200 bg-white text-ink-700 hover:bg-ink-50"
                >
                  <Lock className="h-4 w-4" />
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-secondary min-h-[40px] py-1.5 text-xs"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign out</span>
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn-secondary min-h-[40px] py-1.5 text-xs">
                  Sign in
                </Link>
                <Link href="/register" className="btn-primary min-h-[40px] py-1.5 text-xs">
                  Join VALUEOUS
                </Link>
              </>
            )}
          </div>

              ) : null}

              <NotificationBell userId={actor.user.id} />

              <Link
                href="/settings/security"
                title="Password & Active Sessions"
                aria-label="Password & Active Sessions"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-700 transition-colors hover:bg-ink-50 hover:text-ink-950"
              >
                <Lock className="h-4 w-4" />
              </Link>

              <div className="text-right text-xs">
                <p className="font-medium text-ink-950">{actor.user.displayName}</p>
                <p className="text-ink-500">
                  {actor.user.role === 'INFLUENCER'
                    ? 'Creator'
                    : actor.user.role === 'BUSINESS'
                      ? 'Business'
                      : actor.user.role === 'CUSTOMER'
                        ? 'Customer'
                        : 'Admin'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-secondary py-2 text-xs"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/how-it-works"
                className={navLinkClass('/how-it-works')}
              >
                How it works
              </Link>
              <Link
                href="/pricing"
                className={navLinkClass('/pricing')}
              >
                Pricing
              </Link>
              <Link href="/login" className="btn-secondary px-4 py-2 text-xs">
                Sign in
              </Link>
              <Link href="/register" className="btn-primary px-4 py-2 text-xs">
                Join VALUEOUS
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {actor ? <NotificationBell userId={actor.user.id} /> : null}
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-ink-200 text-ink-800 hover:bg-ink-50"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {mobileOpen ? (
        <div className="space-y-2 border-t border-ink-200 bg-white px-4 py-4 md:hidden">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm font-semibold text-ink-800 hover:bg-ink-100"
          >
            Products Marketplace
          </Link>

          {actor?.user.role === 'INFLUENCER' ? (
            <>
              <Link
                href="/influencer/dashboard"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-semibold text-ink-800 hover:bg-ink-100"
              >
                Creator Studio
              </Link>
              <Link
                href="/influencer/campaigns"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-semibold text-ink-800 hover:bg-ink-100"
              >
                My Promo Codes
              </Link>
              <Link
                href="/influencer/earnings"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
              >
                Wallet ({formatInr(actor.influencerProfile?.availableBalancePaise ?? 0)})
              </Link>
            </>
          ) : null}

          {actor?.user.role === 'CUSTOMER' ? (
            <>
              <Link
                href="/customer/dashboard"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
              >
                Customer Hub
              </Link>
              <Link
                href="/customer/offers"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-semibold text-ink-800 hover:bg-ink-100"
              >
                Find Offers
              </Link>
              <Link
                href="/customer/passport"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-semibold text-ink-800 hover:bg-ink-100"
              >
                Value Passport
              </Link>
              <Link
                href="/customer/requests"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-semibold text-ink-800 hover:bg-ink-100"
              >
                My Requests
              </Link>
            </>
          ) : null}


          {/* Mobile Menu Toggle */}
          <div className="order-2 flex items-center gap-2 md:hidden">
            {actor ? <NotificationBell userId={actor.user.id} /> : null}
            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center rounded-xl border border-ink-200 text-ink-800"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {mobileOpen ? (
          <div className="space-y-1.5 border-t border-ink-200 bg-white px-4 py-4 md:hidden">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-800 hover:bg-surface-warm"
            >
              Marketplace
            </Link>
            <Link
              href="/categories"
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-800 hover:bg-surface-warm"
            >
              All Categories
            </Link>
            <Link
              href="/pay-models"
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-800 hover:bg-surface-warm"
            >
              Pay Models
            </Link>
            <Link
              href="/popular"
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-800 hover:bg-surface-warm"
            >
              Popular &amp; Sellout
            </Link>
            <Link
              href="/how-it-works"
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-800 hover:bg-surface-warm"
            >
              How It Works
            </Link>
            <Link
              href="/pricing"
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-800 hover:bg-surface-warm"
            >
              Pricing
            </Link>
            {actor ? (
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 w-full rounded-xl bg-ink-100 px-3 py-2.5 text-left text-sm font-bold text-ink-900"
              >
                Sign out ({actor.user.displayName})
              </button>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary flex-1 justify-center text-xs"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary flex-1 justify-center text-xs"
                >
                  Join VALUEOUS
                </Link>
              </div>
            )}
          </div>

        ) : null}
      </header>

      <FilterDrawer open={filterOpen} onClose={() => setFilterOpen(false)} />

        </div>
      ) : null}

    </header>

      {/* Mobile Sticky CTA Bar rendered outside <header> so backdrop-blur does not trap position:fixed */}
      {!actor ? (
        <nav
          aria-label="Mobile quick actions"
          className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-ink-200 bg-white/95 px-4 py-2.5 backdrop-blur md:hidden"
        >
          <Link
            href="/#campaigns"
            className="btn-secondary min-h-[44px] flex-1 justify-center py-2 text-xs"
          >
            Browse offers
          </Link>
          <Link
            href="/register"
            className="btn-primary min-h-[44px] flex-1 justify-center py-2 text-xs"
          >
            Join VALUEOUS
          </Link>
        </nav>
      ) : null}

    </>
  );
}
