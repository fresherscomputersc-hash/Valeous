import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Percent, QrCode, ShieldCheck, Wallet } from 'lucide-react';

export const metadata = {
  title: 'Pay & Commission Models',
};

const MODELS = [
  {
    id: 'fixed',
    title: 'Fixed ₹ Per Verified Sale',
    badge: 'Creator Favorite',
    summary:
      'Businesses set a guaranteed flat INR reward (for example, ₹350 per verified order) regardless of cart fluctuations.',
    example: 'MRP ₹1,850 • Buyer gets 15% off • Creator earns ₹350 fixed via UPI',
    points: [
      'Predictable unit economics for D2C brands',
      '10% VALUEOUS platform fee applies only on settled commissions',
      'Auto-reversed cleanly if a 7-day COD/return order is cancelled',
    ],
    ctaHref: '/?commissionType=FIXED_PER_SALE',
    ctaLabel: 'Browse Fixed ₹ Campaigns',
    icon: Wallet,
  },
  {
    id: 'percentage',
    title: 'Percentage (%) Commission',
    badge: 'High-AOV Scaling',
    summary:
      'Creators earn a fixed percentage (e.g. 12%–20%) of the net discounted order value in integer paise.',
    example: 'Order ₹1,104 • 18% Creator share = ₹200 • Brand wallet debited ₹220 (incl. ₹20 fee)',
    points: [
      'Ideal for multi-SKU carts and skincare bundles',
      'Attribution priority: Promo Code > Referral Click',
      'Settled directly to UPI / IMPS with printable UTR receipt',
    ],
    ctaHref: '/?commissionType=PERCENTAGE',
    ctaLabel: 'Browse % Commission Campaigns',
    icon: Percent,
  },
  {
    id: 'instore',
    title: 'In-Store QR Pass Model',
    badge: 'Local Venues & Cafes',
    summary:
      'Customers claim a Smart Value Passport pass (e.g. 20% Off In-Store) and redeem at the counter with a single-use QR scan.',
    example: 'Bill ₹1,200 • 20% Pass saves ₹240 • Final ₹960 + GST',
    points: [
      'Atomic IST expiry checks prevent expired pass abuse',
      'Single-use QR rejects duplicate scans with first-scan timestamp',
      'Zero hardware needed—staff scan right from Business Hub',
    ],
    ctaHref: '/customer/passport',
    ctaLabel: 'Open Smart Value Passport',
    icon: QrCode,
  },
  {
    id: 'slots',
    title: '5-Minute Hold Slot Booking',
    badge: 'Services & Events',
    summary:
      'Customers reserve a specific date & time slot for 300 seconds while completing mock/live INR payment.',
    example: '₹2,499 slot held 05:00 • Webhook confirms booking • Instant QR pass issued',
    points: [
      'Prevents double-booking with DB capacity checks',
      'Bookings confirm ONLY via HMAC-verified payment webhooks',
      'Transparent refund policy shown before checkout',
    ],
    ctaHref: '/customer/explore',
    ctaLabel: 'Explore Bookable Slots',
    icon: ShieldCheck,
  },
];

export default function PayModelsPage() {
  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-ink-200 bg-gradient-to-br from-creator-900 via-creator-800 to-business-700 px-6 py-8 text-white sm:px-10">
        <p className="text-xs font-bold text-creator-200 uppercase">Transparent Pay Models</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
          How Every Rupee Flows on VALUEOUS
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-creator-100">
          Whether you earn per D2C order, book a local time slot, or redeem an in-store pass,
          every ledger entry is recorded in integer paise with zero hidden fees.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {MODELS.map((m) => (
          <section key={m.id} id={m.id} className="surface-card flex flex-col justify-between p-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                  <m.icon className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-surface-warm px-3 py-1 text-[11px] font-bold text-business-700">
                  {m.badge}
                </span>
              </div>

              <h2 className="text-xl font-extrabold text-ink-950">{m.title}</h2>
              <p className="text-xs leading-relaxed text-ink-700">{m.summary}</p>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs font-semibold text-emerald-950">
                {m.example}
              </div>

              <ul className="space-y-1.5 pt-1 text-xs text-ink-700">
                {m.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 pt-2">
              <Link href={m.ctaHref} className="btn-primary w-full justify-center text-xs">
                <span>{m.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
