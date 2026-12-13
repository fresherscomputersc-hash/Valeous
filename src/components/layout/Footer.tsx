import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Sparkles, Wallet } from 'lucide-react';
import { ValueousLogo } from '@/components/ui/ValueousLogo';

export function Footer() {
  return (

    <footer className="mt-14 border-t border-ink-200 bg-business-700 text-ink-200">
      <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-3 lg:col-span-2">
            <ValueousLogo size={38} inverted />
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

    <footer className="mt-20 border-t border-ink-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 text-xs text-ink-600 sm:grid-cols-2 lg:grid-cols-4 sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-semibold tracking-tight text-ink-950">VALUEOUS</p>
          <p className="mt-2 leading-relaxed text-ink-500">
            Value discovery platform for Indian consumers, creators, and D2C businesses. Tracked recommendations and wallets settled in INR.
          </p>
        </div>

        <div>
          <p className="font-medium text-ink-950">Marketplace</p>
          <ul className="mt-2.5 space-y-2">
            <li>
              <Link href="/" className="transition-colors hover:text-brand-600">
                Browse product campaigns
              </Link>
            </li>
            <li>
              <Link href="/how-it-works" className="transition-colors hover:text-brand-600">
                How VALUEOUS works
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="transition-colors hover:text-brand-600">
                Pricing &amp; fee structure
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-medium text-ink-950">Get started</p>
          <ul className="mt-2.5 space-y-2">
            <li>
              <Link href="/register?role=CUSTOMER" className="transition-colors hover:text-brand-600">
                Discover trusted offers
              </Link>
            </li>
            <li>
              <Link href="/register?role=BUSINESS" className="transition-colors hover:text-brand-600">
                List products for businesses
              </Link>
            </li>
            <li>
              <Link href="/register?role=INFLUENCER" className="transition-colors hover:text-brand-600">
                Earn with creator codes
              </Link>
            </li>
            <li>
              <Link href="/login" className="transition-colors hover:text-brand-600">
                Sign in or try demo
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-medium text-ink-950">Legal &amp; support</p>
          <ul className="mt-2.5 space-y-2">
            <li>
              <Link href="/terms" className="transition-colors hover:text-brand-600">
                Terms &amp; ASCI disclosure rules
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="transition-colors hover:text-brand-600">
                Privacy &amp; data policy
              </Link>
            </li>
            <li>
              <Link href="/contact" className="transition-colors hover:text-brand-600">
                Support &amp; compliance contact
              </Link>
            </li>
          </ul>

        </div>


        <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-5 text-[11px] text-brand-200">
          <span>
            © {new Date().getFullYear()} VALUEOUS. All monetary ledgers settled in INR (₹).
          </span>
          <span>WCAG 2.2 AA · Double-Entry Ledger · HMAC-Verified Webhooks</span>
        </div>

      <div className="border-t border-ink-200/70 py-5 text-center text-xs text-ink-500">
        © {new Date().getFullYear()} VALUEOUS. All monetary ledgers settled in INR (₹). ASCI #ad disclosures required on creator promotions.

      </div>
    </footer>
  );
}
