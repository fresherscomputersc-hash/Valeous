import React from 'react';
import { clsx } from 'clsx';

export function StepCard({
  stepNumber,
  roleLabel,
  title,
  description,
  badgeClass,
  icon,
}: {
  stepNumber: string;
  roleLabel: string;
  title: string;
  description: string;
  badgeClass?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="surface-card flex flex-col justify-between p-5 sm:p-6">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold text-ink-400 tabular-nums">
            Step {stepNumber}
          </span>
          <span
            className={clsx(
              'rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
              badgeClass || 'border-ink-200 bg-ink-50 text-ink-700'
            )}
          >
            {roleLabel}
          </span>
        </div>

        <div className="mt-4 flex items-start gap-3">
          {icon ? (
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600"
              aria-hidden="true"
            >
              {icon}
            </span>
          ) : null}
          <div>
            <h3 className="text-base font-semibold tracking-tight text-ink-950">
              {title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-600">
              {description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
