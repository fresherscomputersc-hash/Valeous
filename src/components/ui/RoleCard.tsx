import React from 'react';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { clsx } from 'clsx';

export type RoleTone = 'business' | 'creator' | 'customer';

const TONE_MAP: Record<
  RoleTone,
  {
    border: string;
    badge: string;
    iconBg: string;
    cta: string;
  }
> = {
  business: {
    border: 'border-business-200 hover:border-business-300',
    badge: 'bg-surface-business text-business-600 border-business-200',
    iconBg: 'bg-surface-business text-business-600',
    cta: 'bg-business-600 text-white hover:bg-business-700',
  },
  creator: {
    border: 'border-creator-200 hover:border-creator-300',
    badge: 'bg-surface-creator text-creator-800 border-creator-200',
    iconBg: 'bg-surface-creator text-creator-800',
    cta: 'bg-creator-700 text-white hover:bg-creator-800',
  },
  customer: {
    border: 'border-brand-200 hover:border-brand-300',
    badge: 'bg-surface-customer text-brand-700 border-brand-200',
    iconBg: 'bg-surface-customer text-brand-700',
    cta: 'bg-brand-600 text-white hover:bg-brand-700',
  },
};

export function RoleCard({
  roleLabel,
  headline,
  description,
  bullets,
  ctaLabel,
  ctaHref,
  tone,
  icon,
  compact = false,
}: {
  roleLabel: string;
  headline: string;
  description: string;
  bullets?: string[];
  ctaLabel: string;
  ctaHref: string;
  tone: RoleTone;
  icon: React.ReactNode;
  compact?: boolean;
}) {
  const styles = TONE_MAP[tone];

  return (
    <div
      className={clsx(
        'flex flex-col justify-between rounded-xl border bg-white transition-colors duration-fast',
        styles.border,
        compact ? 'p-4' : 'p-6'
      )}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span
            className={clsx(
              'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
              styles.badge
            )}
          >
            {roleLabel}
          </span>
          <span
            className={clsx(
              'flex h-8 w-8 items-center justify-center rounded-lg',
              styles.iconBg
            )}
            aria-hidden="true"
          >
            {icon}
          </span>
        </div>

        <h3
          className={clsx(
            'mt-3 font-semibold tracking-tight text-ink-950',
            compact ? 'text-base' : 'text-lg'
          )}
        >
          {headline}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-600">{description}</p>

        {bullets && bullets.length > 0 ? (
          <ul className="mt-4 space-y-2 border-t border-ink-100 pt-4 text-xs text-ink-700">
            {bullets.map((b) => (
              <li key={b} className="flex items-start gap-2">
                <Check
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-creator-700"
                  aria-hidden="true"
                />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <Link
        href={ctaHref}
        className={clsx(
          'mt-4 inline-flex min-h-[44px] w-full items-center justify-between rounded-lg px-4 py-2.5 text-xs font-medium transition-colors duration-fast',
          styles.cta
        )}
      >
        <span>{ctaLabel}</span>
        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </Link>
    </div>
  );
}
