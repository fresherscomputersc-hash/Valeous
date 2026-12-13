import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { clsx } from 'clsx';

export function TrustBadge({
  title,
  description,
  pill,
  icon,
  tone = 'neutral',
}: {
  title: string;
  description: string;
  pill?: string;
  icon?: React.ReactNode;
  tone?: 'brand' | 'creator' | 'business' | 'neutral';
}) {
  const pillClasses =
    tone === 'brand'
      ? 'border-brand-200 bg-surface-customer text-brand-700'
      : tone === 'creator'
        ? 'border-creator-200 bg-surface-creator text-creator-800'
        : tone === 'business'
          ? 'border-business-200 bg-surface-business text-business-600'
          : 'border-ink-200 bg-ink-50 text-ink-700';

  return (
    <div className="surface-card flex flex-col gap-3 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink-50 text-brand-600">
          {icon || <ShieldCheck className="h-5 w-5" aria-hidden="true" />}
        </span>
        {pill ? (
          <span
            className={clsx(
              'rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
              pillClasses
            )}
          >
            {pill}
          </span>
        ) : null}
      </div>

      <div>
        <h3 className="text-sm font-semibold text-ink-950">{title}</h3>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-600">
          {description}
        </p>
      </div>
    </div>
  );
}
