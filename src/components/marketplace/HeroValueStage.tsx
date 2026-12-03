'use client';

import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Link2, ShieldCheck, Ticket } from 'lucide-react';
import { clsx } from 'clsx';

interface SampleScenario {
  id: string;
  label: string;
  product: string;
  code: string;
  mrpInr: number;
  discountPercent: number;
  creatorPayoutInr: number;
  proofType: 'Visited' | 'Researched' | 'Gifted';
}

const SCENARIOS: SampleScenario[] = [
  {
    id: 'skincare',
    label: 'Skincare ₹1,299',
    product: 'Botanical Vitamin C Serum',
    code: 'GLOW-ANANYA',
    mrpInr: 1299,
    discountPercent: 15,
    creatorPayoutInr: 200,
    proofType: 'Researched',
  },
  {
    id: 'coffee',
    label: 'Coffee ₹650',
    product: 'Koraput Single-Estate Roast',
    code: 'BREW-KABIR',
    mrpInr: 650,
    discountPercent: 10,
    creatorPayoutInr: 95,
    proofType: 'Visited',
  },
  {
    id: 'audio',
    label: 'Audio ₹2,499',
    product: 'Studio Wireless Earbuds',
    code: 'SOUND-ROHAN',
    mrpInr: 2499,
    discountPercent: 12,
    creatorPayoutInr: 350,
    proofType: 'Gifted',
  },
];

export function HeroValueStage() {
  const [selectedId, setSelectedId] = useState<string>('skincare');
  const scenario = SCENARIOS.find((s) => s.id === selectedId) ?? SCENARIOS[0];

  const buyerSavings = Math.round((scenario.mrpInr * scenario.discountPercent) / 100);
  const buyerPays = scenario.mrpInr - buyerSavings;
  const platformFee = Math.round(scenario.creatorPayoutInr * 0.1);
  const brandWalletDebit = scenario.creatorPayoutInr + platformFee;

  return (
    <div className="rounded-2xl border border-ink-200 bg-[#fbfaf7] p-5 sm:p-6">
      {/* Interactive Scenario Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-200/80 pb-3.5">
        <span className="text-xs font-medium text-ink-600">
          Live INR settlement example
        </span>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Sample order scenarios">
          {SCENARIOS.map((item) => {
            const active = item.id === scenario.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(item.id)}
                className={clsx(
                  'min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-medium transition-colors duration-fast',
                  active
                    ? 'bg-ink-950 text-white'
                    : 'border border-ink-200 bg-white text-ink-700 hover:bg-ink-100'
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Ledger Card */}
      <div key={scenario.id} className="animate-stage-arrive mt-4 space-y-3">
        <div className="flex items-start justify-between gap-3 rounded-xl border border-ink-200 bg-white p-3.5">
          <div>
            <p className="text-sm font-semibold text-ink-950">{scenario.product}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-600">
              <span className="inline-flex items-center gap-1 font-mono font-medium text-brand-700">
                <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                {scenario.code}
              </span>
              <span className="text-ink-300">•</span>
              <span className="inline-flex items-center gap-1 text-ink-600">
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                /r/{scenario.code}
              </span>
            </div>
          </div>
          <span className="shrink-0 rounded-full border border-creator-200 bg-surface-creator px-2.5 py-0.5 text-[11px] font-medium text-creator-800">
            Proof: {scenario.proofType}
          </span>
        </div>

        {/* Animated Flow Connector */}
        <div className="relative flex items-center justify-center py-0.5" aria-hidden="true">
          <svg className="h-5 w-36 overflow-visible" viewBox="0 0 144 20" fill="none">
            <line
              x1="4"
              y1="10"
              x2="136"
              y2="10"
              stroke="#2B68C4"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              className="animate-ledger-flow"
            />
            <circle cx="4" cy="10" r="3" fill="#183056" />
            <circle cx="72" cy="10" r="3" fill="#2B68C4" />
            <circle cx="136" cy="10" r="3" fill="#548c53" />
          </svg>
        </div>

        {/* 3-Way INR Split */}
        <div className="grid gap-2.5 sm:grid-cols-3">
          <div className="rounded-xl border border-brand-200 bg-surface-customer p-3">
            <p className="text-[11px] font-medium text-brand-700">Customer pays</p>
            <p className="mt-1 font-mono text-lg font-semibold text-ink-950 tabular-nums">
              ₹{buyerPays.toLocaleString('en-IN')}
            </p>
            <p className="mt-0.5 text-[11px] text-ink-600 tabular-nums">
              Saved ₹{buyerSavings} ({scenario.discountPercent}% off)
            </p>
          </div>

          <div className="rounded-xl border border-creator-200 bg-surface-creator p-3">
            <p className="text-[11px] font-medium text-creator-800">Creator earns</p>
            <p className="mt-1 font-mono text-lg font-semibold text-creator-950 tabular-nums">
              ₹{scenario.creatorPayoutInr.toLocaleString('en-IN')}
            </p>
            <p className="mt-0.5 text-[11px] text-creator-800">
              100% via UPI / IMPS
            </p>
          </div>

          <div className="rounded-xl border border-business-200 bg-surface-business p-3">
            <p className="text-[11px] font-medium text-business-600">Brand wallet</p>
            <p className="mt-1 font-mono text-lg font-semibold text-business-700 tabular-nums">
              −₹{brandWalletDebit.toLocaleString('en-IN')}
            </p>
            <p className="mt-0.5 text-[11px] text-business-600 tabular-nums">
              Includes ₹{platformFee} fee
            </p>
          </div>
        </div>

        {/* Receipt Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-ink-500">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-creator-700" aria-hidden="true" />
            ASCI #ad kit attached · 7-day COD return protection
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-ink-700">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
            UTR settled
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </div>
      </div>
    </div>
  );
}
