import React from 'react';
import { BadgeCheck, FileCheck2, Link2, ShieldCheck, Wallet } from 'lucide-react';

const PLATFORM_PILLARS = [
  { label: 'INR Double-Entry Ledger', icon: Wallet },
  { label: 'ASCI #ad Disclosure Kits', icon: FileCheck2 },
  { label: 'Tracked /r/CODE Links', icon: Link2 },
  { label: '7-Day COD Return Hold', icon: ShieldCheck },
  { label: 'UPI & IMPS UTR Receipts', icon: BadgeCheck },
  { label: 'Zero Monthly Retainers', icon: Wallet },
];

export function PlatformBannerStrip() {
  const repeated = [...PLATFORM_PILLARS, ...PLATFORM_PILLARS];

  return (
    <div
      aria-label="VALUEOUS platform guarantees"
      className="relative overflow-hidden rounded-xl border border-ink-200 bg-white py-2.5"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent" />

      <div className="animate-ticker flex w-max items-center gap-8 px-4">
        {repeated.map((item, idx) => {
          const Icon = item.icon;
          return (
            <span
              key={`${item.label}-${idx}`}
              className="inline-flex shrink-0 items-center gap-2 text-xs font-medium text-ink-700"
            >
              <Icon className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
              <span>{item.label}</span>
              <span className="ml-4 text-ink-300" aria-hidden="true">
                /
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
