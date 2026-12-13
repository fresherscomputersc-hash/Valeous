'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  Flame,
  Layers,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Wallet,
  X,
} from 'lucide-react';

export function FilterDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [expanded, setExpanded] = useState<'categories' | 'pay' | 'sort' | null>('categories');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Filter menu">
      <div
        className="fixed inset-0 bg-ink-950/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <aside className="relative z-10 flex h-full w-full max-w-sm flex-col overflow-y-auto bg-surface-canvas shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink-200 bg-white px-5 py-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-brand-600" />
            <h2 className="text-base font-extrabold text-ink-950">Browse &amp; Filter</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filter menu"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-ink-200 bg-white text-ink-700 hover:bg-ink-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3 p-5">
          {/* 1. All Categories */}
          <div className="surface-card overflow-hidden">
            <button
              type="button"
              onClick={() => setExpanded(expanded === 'categories' ? null : 'categories')}
              className="flex min-h-[48px] w-full items-center justify-between px-4 py-3 text-left text-sm font-extrabold text-ink-950 hover:bg-ink-50"
            >
              <span className="flex items-center gap-2.5">
                <Layers className="h-4 w-4 text-brand-600" />
                All Categories
              </span>
              <ChevronRight
                className={`h-4 w-4 text-ink-400 transition ${
                  expanded === 'categories' ? 'rotate-90' : ''
                }`}
              />
            </button>
            {expanded === 'categories' && (
              <div className="space-y-1.5 border-t border-ink-100 bg-surface-warm/50 p-3 text-xs">
                <Link
                  href="/categories"
                  onClick={onClose}
                  className="flex min-h-[44px] items-center justify-between rounded-xl bg-brand-600 px-3.5 font-bold text-white hover:bg-brand-700"
                >
                  <span>Explore All Categories Page</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
                {[
                  { label: 'Beauty & Skincare', href: '/?category=beauty-skincare' },
                  { label: 'Wellness & Spa', href: '/categories#wellness' },
                  { label: 'Dining & Specialty Coffee', href: '/categories#dining' },
                  { label: 'Fitness & Recovery', href: '/categories#fitness' },
                  { label: 'Workshops & Events', href: '/categories#events' },
                ].map((c) => (
                  <Link
                    key={c.label}
                    href={c.href}
                    onClick={onClose}
                    className="flex min-h-[44px] items-center justify-between rounded-xl px-3 font-semibold text-ink-800 hover:bg-white"
                  >
                    <span>{c.label}</span>
                    <ChevronRight className="h-3.5 w-3.5 text-ink-400" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* 2. Any Pay Model */}
          <div className="surface-card overflow-hidden">
            <button
              type="button"
              onClick={() => setExpanded(expanded === 'pay' ? null : 'pay')}
              className="flex min-h-[48px] w-full items-center justify-between px-4 py-3 text-left text-sm font-extrabold text-ink-950 hover:bg-ink-50"
            >
              <span className="flex items-center gap-2.5">
                <Wallet className="h-4 w-4 text-creator-700" />
                Any Pay Model
              </span>
              <ChevronRight
                className={`h-4 w-4 text-ink-400 transition ${
                  expanded === 'pay' ? 'rotate-90' : ''
                }`}
              />
            </button>
            {expanded === 'pay' && (
              <div className="space-y-1.5 border-t border-ink-100 bg-surface-warm/50 p-3 text-xs">
                <Link
                  href="/pay-models"
                  onClick={onClose}
                  className="flex min-h-[44px] items-center justify-between rounded-xl bg-creator-700 px-3.5 font-bold text-white hover:bg-creator-800"
                >
                  <span>Compare All Pay Models</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
                {[
                  { label: 'Fixed ₹ Per Verified Sale', href: '/?commissionType=FIXED_PER_SALE' },
                  { label: 'Percentage (%) Commission', href: '/?commissionType=PERCENTAGE' },
                  { label: 'In-Store QR Pass Deals', href: '/pay-models#instore' },
                  { label: '5-Min Hold Slot Bookings', href: '/pay-models#slots' },
                ].map((m) => (
                  <Link
                    key={m.label}
                    href={m.href}
                    onClick={onClose}
                    className="flex min-h-[44px] items-center justify-between rounded-xl px-3 font-semibold text-ink-800 hover:bg-white"
                  >
                    <span>{m.label}</span>
                    <ChevronRight className="h-3.5 w-3.5 text-ink-400" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* 3. Newest First / Popular & Sellout */}
          <div className="surface-card overflow-hidden">
            <button
              type="button"
              onClick={() => setExpanded(expanded === 'sort' ? null : 'sort')}
              className="flex min-h-[48px] w-full items-center justify-between px-4 py-3 text-left text-sm font-extrabold text-ink-950 hover:bg-ink-50"
            >
              <span className="flex items-center gap-2.5">
                <Flame className="h-4 w-4 text-accent-terracotta" />
                Newest First &amp; Popular
              </span>
              <ChevronRight
                className={`h-4 w-4 text-ink-400 transition ${
                  expanded === 'sort' ? 'rotate-90' : ''
                }`}
              />
            </button>
            {expanded === 'sort' && (
              <div className="space-y-1.5 border-t border-ink-100 bg-surface-warm/50 p-3 text-xs">
                <Link
                  href="/popular"
                  onClick={onClose}
                  className="flex min-h-[44px] items-center justify-between rounded-xl bg-business-600 px-3.5 font-bold text-white hover:bg-business-700"
                >
                  <span>Popular, Trending &amp; Sellout Hub</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
                {[
                  { label: 'Newest First', href: '/?sort=newest' },
                  { label: 'Popular Choices (Most Enrolled)', href: '/?sort=popular' },
                  { label: 'Highest Payout / Sale', href: '/?sort=highest_payout' },
                  { label: 'Sellout & Almost Gone Deals', href: '/popular#sellout' },
                ].map((s) => (
                  <Link
                    key={s.label}
                    href={s.href}
                    onClick={onClose}
                    className="flex min-h-[44px] items-center justify-between rounded-xl px-3 font-semibold text-ink-800 hover:bg-white"
                  >
                    <span>{s.label}</span>
                    <ChevronRight className="h-3.5 w-3.5 text-ink-400" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-ink-200 bg-white p-4 space-y-2">
          <Link
            href="/customer/explore"
            onClick={onClose}
            className="btn-primary w-full justify-center text-xs"
          >
            <Sparkles className="h-4 w-4" />
            Explore Local Services &amp; Slots
          </Link>
          <Link
            href="/how-it-works"
            onClick={onClose}
            className="btn-secondary w-full justify-center text-xs"
          >
            <Tag className="h-4 w-4" />
            How VALUEOUS Works
          </Link>
        </div>
      </aside>
    </div>
  );
}
