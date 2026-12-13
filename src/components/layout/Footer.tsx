import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Sparkles, Wallet } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-14 border-t border-ink-200 bg-business-700 text-ink-200">
      <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-3 lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-base font-black text-white shadow-sm">
                V
              </span>
              <div>
                <span className="block text-base font-extrabold tracking-tight text-white">
                  VALUEOUS
                </span>
                <span className="block text-[11px] font-medium text-brand-200">
                  Customers × Creators × Businesses
                </span>
              </div>
            </Link>
            <p className="max-w-sm text-xs leading-relaxed text-brand-100">
              India’s three-sided discovery-to-commerce marketplace connecting Customers seeking
              verified local value, Creators sharing proof-badged picks, and D2C Businesses
              settling outcomes in INR.
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-semibold text-brand-200">
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1">
                <ShieldCheck className="h-3.5 w-3.5 text-creator-300" />
                ASCI Compliant
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1">
                <Wallet className="h-3.5 w-3.5 text-amber-300" />
                INR Paise Ledger
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1">
                <Sparkles className="h-3.5 w-3.5 text-brand-200" />
                5-Min Hold &amp; QR Pass
              </span>
            </div>
          </div>

          <div>
            <p className="text-xs font-extrabold tracking-normal text-white uppercase">
              Discover
            </p>
            <ul className="mt-3 space-y-2 text-xs text-brand-100">
              <li>
                <Link href="/categories" className="hover:text-white hover:underline">
                  All Categories
                </Link>
              </li>
              <li>
                <Link href="/customer/explore" className="hover:text-white hover:underline">
                  Explore Local Services
                </Link>
              </li>
              <li>
                <Link href="/popular" className="hover:text-white hover:underline">
                  Popular &amp; Sellout Deals
                </Link>
              </li>
              <li>
                <Link href="/pay-models" className="hover:text-white hover:underline">
                  Pay &amp; Commission Models
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-extrabold tracking-normal text-white uppercase">
              Platform
            </p>
            <ul className="mt-3 space-y-2 text-xs text-brand-100">
              <li>
                <Link href="/how-it-works" className="hover:text-white hover:underline">
                  How VALUEOUS Works
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-white hover:underline">
                  Pricing &amp; Fee Structure
                </Link>
              </li>
              <li>
                <Link href="/register?role=BUSINESS" className="hover:text-white hover:underline">
                  For Businesses (List Offers)
                </Link>
              </li>
              <li>
                <Link href="/register?role=INFLUENCER" className="hover:text-white hover:underline">
                  For Creators (Earn INR)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-extrabold tracking-normal text-white uppercase">
              Trust &amp; Legal
            </p>
            <ul className="mt-3 space-y-2 text-xs text-brand-100">
              <li>
                <Link href="/terms" className="hover:text-white hover:underline">
                  Terms &amp; ASCI Rules
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white hover:underline">
                  Privacy &amp; DPDP Policy
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white hover:underline">
                  Support &amp; Compliance
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white hover:underline">
                  Sign In / Demo
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-5 text-[11px] text-brand-200">
          <span>
            © {new Date().getFullYear()} VALUEOUS. All monetary ledgers settled in INR (₹).
          </span>
          <span>WCAG 2.2 AA · Double-Entry Ledger · HMAC-Verified Webhooks</span>
        </div>
      </div>
    </footer>
  );
}
