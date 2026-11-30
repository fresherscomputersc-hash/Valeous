import React from 'react';
import Link from 'next/link';

export function Footer() {
  return (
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
      </div>

      <div className="border-t border-ink-200/70 py-5 text-center text-xs text-ink-500">
        © {new Date().getFullYear()} VALUEOUS. All monetary ledgers settled in INR (₹). ASCI #ad disclosures required on creator promotions.
      </div>
    </footer>
  );
}
