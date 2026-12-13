'use client';

import React from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default function GlobalErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg py-12 text-center">
      <div className="surface-card space-y-4 p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink-950">
          Something went wrong
        </h1>
        <p className="text-sm leading-relaxed text-ink-600">
          We couldn&apos;t load this page right now. Your saved items, wallet balances, and active promo codes remain safe.
        </p>
        {error?.digest ? (
          <p className="font-mono text-[11px] text-ink-500">
            Reference ID: {error.digest}
          </p>
        ) : null}
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button type="button" onClick={() => reset()} className="btn-primary text-xs">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Try again</span>
          </button>
          <Link href="/" className="btn-secondary text-xs">
            Return to Marketplace
          </Link>
        </div>
      </div>
    </div>
  );
}
