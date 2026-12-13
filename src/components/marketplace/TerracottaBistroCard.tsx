'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Calendar, CheckCircle2, Clock, MapPin, Star, Users, UtensilsCrossed } from 'lucide-react';

const TIME_SLOTS = ['7:30 PM', '8:00 PM', '8:30 PM', '9:00 PM'] as const;

export function TerracottaBistroCard() {
  const [selectedSlot, setSelectedSlot] = useState<string>('8:00 PM');

  const checkoutHref = `/customer/checkout?serviceId=${encodeURIComponent(
    'svc-terracotta-bistro'
  )}&slotId=${encodeURIComponent(
    `terracotta-${selectedSlot.replace(/\s+/g, '').toLowerCase()}`
  )}&slotLabel=${encodeURIComponent(
    `${selectedSlot} • 2 guests`
  )}&title=${encodeURIComponent(
    'The Terracotta Bistro — Table Reservation (2 guests)'
  )}&pricePaise=160000`;

  return (
    <article className="surface-card flex flex-col justify-between overflow-hidden border border-ink-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-accent-terracotta/15 px-2.5 py-0.5 text-[11px] font-extrabold text-accent-terracotta">
              Flat 20% Off
            </span>
            <h3 className="mt-2 text-lg font-black tracking-tight text-ink-950">
              The Terracotta Bistro
            </h3>
          </div>
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-warm text-accent-terracotta">
            <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>

        <p className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-ink-600">
          <span className="inline-flex items-center gap-1 font-bold text-ink-950">
            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
            4.7 (1.2k)
          </span>
          <span aria-hidden="true">•</span>
          <span>Modern Indian</span>
          <span aria-hidden="true">•</span>
          <span>₹₹</span>
          <span aria-hidden="true">•</span>
          <span className="inline-flex items-center gap-0.5">
            <MapPin className="h-3 w-3 text-brand-600" aria-hidden="true" />
            1.8 km
          </span>
        </p>

        <div className="rounded-2xl border border-ink-100 bg-surface-warm/70 p-3.5">
          <div className="flex items-center justify-between text-xs font-extrabold text-ink-950">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
              Reserve a Table Today
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-600">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />2 guests
            </span>
          </div>

          <div
            className="mt-2.5 grid grid-cols-4 gap-1.5"
            role="radiogroup"
            aria-label="Select dining time slot"
          >
            {TIME_SLOTS.map((slot) => {
              const active = slot === selectedSlot;
              return (
                <button
                  key={slot}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSelectedSlot(slot)}
                  className={`min-h-[38px] rounded-xl border px-2 py-1.5 text-[11px] font-bold transition ${
                    active
                      ? 'border-brand-600 bg-brand-600 text-white shadow-xs'
                      : 'border-ink-200 bg-white text-ink-800 hover:border-brand-300 hover:bg-brand-50'
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ink-100 pt-3.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-800">
          <Clock className="h-3.5 w-3.5 text-creator-700" aria-hidden="true" />
          Book {selectedSlot} • 2 guests
        </span>
        <Link
          href={checkoutHref}
          className="btn-primary inline-flex min-h-[40px] items-center justify-center gap-1.5 px-4 text-xs"
        >
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Confirm Booking</span>
        </Link>
      </div>
    </article>
  );
}
