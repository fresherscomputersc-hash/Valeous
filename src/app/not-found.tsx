import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="surface-card mx-auto max-w-lg px-6 py-14 text-center">
      <p className="font-mono text-xs font-medium text-brand-700">404 — Not found</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink-950">
        This page or campaign isn&apos;t available
      </h1>
      <p className="mt-2 text-sm text-ink-600">
        The product campaign, brand profile, or link may have been paused, archived, or moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary text-xs">
          Browse Marketplace
        </Link>
        <Link href="/how-it-works" className="btn-secondary text-xs">
          How VALUEOUS works
        </Link>
      </div>
    </div>
  );
}
