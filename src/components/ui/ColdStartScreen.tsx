'use client';

import React, { useEffect, useState } from 'react';
import { Server } from 'lucide-react';

/**
 * Lightweight Render free-tier cold-start notice.
 * Only becomes visible if a page transition or initial hydration takes > 2.5s.
 */
export function ColdStartScreen({
  title = 'Waking up the VALUEOUS server…',
  subtitle = 'Free-tier instances sleep after inactivity and usually respond within a few seconds.',
}: {
  title?: string;
  subtitle?: string;
}) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="surface-card mx-auto flex max-w-md flex-col items-center gap-3 px-6 py-8 text-center"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        <Server className="h-5 w-5" aria-hidden="true" />
      </div>
      <h2 className="text-base font-semibold text-ink-950">{title}</h2>
      <p className="text-xs leading-relaxed text-ink-600">{subtitle}</p>
      <p className="font-mono text-[11px] text-ink-500 tabular-nums">
        Connecting ({elapsed}s)…
      </p>
    </div>
  );
}
