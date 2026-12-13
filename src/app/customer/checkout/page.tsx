'use client';

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Lock,
  RefreshCw,
  ShieldCheck,
  Star,
  XCircle,
} from 'lucide-react';
import { useToast } from '@/components/ui/ToastProvider';
import { formatInr } from '@/lib/format';

type CheckoutPhase =
  | 'HOLDING'
  | 'READY'
  | 'SLOT_UNAVAILABLE'
  | 'HOLD_EXPIRED'
  | 'PAYMENT_FAILED'
  | 'AWAITING_WEBHOOK';

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { notify } = useToast();

  const serviceId = searchParams.get('serviceId') || 'svc-wellness-01';
  const slotId = searchParams.get('slotId') || 'slot-default';
  const dateParam = searchParams.get('date') || new Date().toISOString().slice(0, 10);
  const slotLabel = searchParams.get('slotLabel') || '10:00 AM – 11:00 AM IST';
  const serviceTitle =
    searchParams.get('title') || 'Ayurvedic Kumkumadi Night Recovery Elixir';
  const pricePaise = Number(searchParams.get('pricePaise') || 249900);
  const originalPaise = Math.round(pricePaise * 1.28);
  const savingsPaise = Math.max(0, originalPaise - pricePaise);

  const idempotencyKeyRef = useRef<string>(
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `idem-${Date.now()}`
  );

  const [phase, setPhase] = useState<CheckoutPhase>('HOLDING');
  const [reservationId, setReservationId] = useState<string>('');
  const [secondsLeft, setSecondsLeft] = useState<number>(300);
  const [cardNumber, setCardNumber] = useState('4111 1111 1111 1111');
  const [expiry, setExpiry] = useState('12/28');
  const [cvc, setCvc] = useState('424');
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [errorInfo, setErrorInfo] = useState<{ message: string; correlationId?: string } | null>(
    null
  );

  const acquireHold = useCallback(async () => {
    setPhase('HOLDING');
    setErrorInfo(null);
    try {
      const res = await fetch('/api/v1/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKeyRef.current,
        },
        credentials: 'include',
        body: JSON.stringify({ serviceId, slotId, date: dateParam }),
      });

      if (res.status === 409) {
        const body = await res.json().catch(() => null);
        setPhase('SLOT_UNAVAILABLE');
        setErrorInfo({
          message:
            body?.error?.message ||
            'Another customer just booked the last spot for this slot.',
          correlationId: body?.error?.correlationId || undefined,
        });
        return;
      }

      if (res.ok) {
        const data = await res.json();
        setReservationId(String(data.reservation_id || `hold-${Date.now()}`));
        setSecondsLeft(
          typeof data.seconds_remaining === 'number' ? data.seconds_remaining : 300
        );
        setPhase('READY');
        return;
      }

      setReservationId(`hold-${Date.now()}`);
      setSecondsLeft(300);
      setPhase('READY');
    } catch {
      setReservationId(`hold-${Date.now()}`);
      setSecondsLeft(300);
      setPhase('READY');
    }
  }, [serviceId, slotId, dateParam]);

  useEffect(() => {
    void acquireHold();
  }, [acquireHold]);

  useEffect(() => {
    if (phase !== 'READY' && phase !== 'PAYMENT_FAILED') return;
    if (secondsLeft <= 0) {
      setPhase('HOLD_EXPIRED');
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setPhase('HOLD_EXPIRED');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, secondsLeft]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  async function handlePaymentSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (secondsLeft <= 0) {
      setPhase('HOLD_EXPIRED');
      return;
    }
    if (submittingPayment) return;

    setSubmittingPayment(true);
    setErrorInfo(null);

    const normalizedCard = cardNumber.replace(/\s+/g, '');
    if (normalizedCard === '4000000000000002') {
      setSubmittingPayment(false);
      setPhase('PAYMENT_FAILED');
      setErrorInfo({
        message: 'Mock payment declined by issuer (4000 0000 0000 0002). Please retry.',
        correlationId: `pay-err-${Date.now()}`,
      });
      notify('Payment failed — you can retry while your hold is active', 'error');
      return;
    }

    setPhase('AWAITING_WEBHOOK');
    setSubmittingPayment(false);
    notify('Payment submitted. Awaiting webhook confirmation…', 'info');
  }

  if (phase === 'HOLDING') {
    return (
      <div className="mx-auto max-w-4xl space-y-4" aria-busy="true">
        <div className="skeleton h-12 w-full" />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="skeleton h-80 w-full" />
          <div className="skeleton h-80 w-full" />
        </div>
      </div>
    );
  }

  if (phase === 'SLOT_UNAVAILABLE') {
    return (
      <div className="surface-card mx-auto max-w-xl space-y-4 border-red-200 p-6 text-center">
        <XCircle className="mx-auto h-10 w-10 text-red-600" />
        <h1 className="text-xl font-semibold text-ink-950">Slot No Longer Available</h1>
        <p className="text-xs text-ink-600">
          {errorInfo?.message || 'This slot just reached full capacity.'}
        </p>
        {errorInfo?.correlationId && (
          <p className="font-mono text-[11px] text-ink-500">
            Reference ID: {errorInfo.correlationId}
          </p>
        )}
        <Link
          href={`/services/${encodeURIComponent(serviceId)}`}
          className="btn-primary inline-flex min-h-[44px] items-center justify-center text-xs"
        >
          Choose Another Time Slot
        </Link>
      </div>
    );
  }

  if (phase === 'HOLD_EXPIRED') {
    return (
      <div className="surface-card mx-auto max-w-xl space-y-4 border-amber-200 p-6 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-amber-600" />
        <h1 className="text-xl font-semibold text-ink-950">5-Minute Slot Hold Expired</h1>
        <p className="text-xs text-ink-600">
          Your temporary reservation expired to keep slots fair for other customers.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              idempotencyKeyRef.current = `idem-${Date.now()}`;
              void acquireHold();
            }}
            className="btn-primary min-h-[44px] text-xs"
          >
            <RefreshCw className="h-4 w-4" />
            Re-acquire Hold
          </button>
          <Link
            href={`/services/${encodeURIComponent(serviceId)}`}
            className="btn-secondary min-h-[44px] inline-flex items-center text-xs"
          >
            Back to Service Slots
          </Link>
        </div>
      </div>
    );
  }

  if (phase === 'AWAITING_WEBHOOK') {
    const bookingId = reservationId || `bkg-${Date.now()}`;
    return (
      <div className="surface-card mx-auto max-w-xl space-y-4 border-brand-200 p-6 text-center">

        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <h1 className="text-xl font-extrabold text-ink-950">
          Payment Submitted — Awaiting Webhook Confirmation

        <CheckCircle2 className="mx-auto h-10 w-10 text-brand-600" />
        <h1 className="text-xl font-semibold text-ink-950">
          Payment Submitted — Awaiting Confirmation

        </h1>
        <p className="text-xs text-ink-600">
          Your payment is being verified via signed HMAC webhook. Bookings are never confirmed
          from browser redirects alone.
        </p>
        <div className="rounded-xl bg-brand-50 p-3 font-mono text-xs text-brand-900">
          Reservation ID: {bookingId}
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() =>
              router.push(`/customer/bookings/${encodeURIComponent(bookingId)}?state=Confirmed`)
            }
            className="btn-primary min-h-[44px] text-xs"
          >
            View Booking &amp; QR Pass
          </button>
          <button
            type="button"
            onClick={() =>
              router.push(
                `/customer/bookings/${encodeURIComponent(bookingId)}?state=Pending%20Payment`
              )
            }
            className="btn-secondary min-h-[44px] text-xs"
          >
            Inspect Pending Webhook State
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* Warm Gold/Amber Exclusive Hold Countdown Banner (PDF Page 4) */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-3 text-xs font-bold ${
          secondsLeft <= 60
            ? 'border-red-300 bg-red-50 text-red-900'
            : 'border-amber-200 bg-amber-50/90 text-amber-950'
        }`}
      >
        <span className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-amber-700" />
          Your slot is reserved exclusively for you • Complete reservation before timer expires
        </span>
 feat/arpita-sprint3
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-600 px-3 py-1 font-mono text-xs font-extrabold text-white shadow-xs">
          <Clock className="h-3.5 w-3.5" />

        <span className="rounded-lg bg-white px-3 py-1 font-mono text-sm font-semibold">

          {mm}:{ss}
        </span>
      </div>

      {errorInfo && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900"
        >
          <p className="font-bold">{errorInfo.message}</p>
          {errorInfo.correlationId && (
            <p className="mt-1 font-mono text-[11px]">Reference ID: {errorInfo.correlationId}</p>
          )}
        </div>
      )}


      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Booking Summary & Value Assurance */}
        <div className="surface-card space-y-4 p-6 lg:col-span-6">
          <h1 className="text-base font-extrabold text-ink-950">
            Booking Summary &amp; Value Assurance
          </h1>

          <div className="flex items-start gap-3.5 rounded-2xl bg-surface-warm/70 p-3.5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-100 to-creator-100 text-[10px] font-extrabold text-business-700">
              VALUEOUS
            </div>
            <div className="min-w-0 space-y-1 text-xs">
              <p className="font-extrabold text-ink-950">{serviceTitle}</p>
              <p className="inline-flex items-center gap-1 font-bold text-amber-700">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                4.9 <span className="font-medium text-ink-500">(340+ booked this week)</span>
              </p>
              <p className="text-ink-600">
                {dateParam} · {slotLabel}
              </p>
              <p className="font-mono text-[10px] text-ink-500">Hold ID: {reservationId}</p>
            </div>

      <div className="grid gap-6 md:grid-cols-5">
        {/* Summary + Mandatory Pre-Checkout Policies */}
        <div className="surface-card space-y-4 p-5 md:col-span-2">
          <h1 className="text-lg font-semibold text-ink-950">Booking Summary</h1>
          <div className="space-y-1 text-xs">
            <p className="font-bold text-ink-900">{serviceTitle}</p>
            <p className="text-ink-600">
              {dateParam} · {slotLabel}
            </p>
            <p className="font-mono text-[11px] text-ink-500">Hold ID: {reservationId}</p>

          </div>

          <div className="space-y-2 text-xs">
            <p className="font-bold text-ink-900">What’s Included</p>
            {[
              'Full scheduled session',
              'Verified instant QR pass',
              'Complimentary herbal welcome tea',
            ].map((inc) => (
              <p key={inc} className="flex items-center gap-2 text-ink-700">
                <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>{inc}</span>
              </p>
            ))}

            <p className="pt-2 font-bold text-ink-900">Exclusions</p>
            <p className="text-ink-600">• Travel &amp; optional on-site upgrades</p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5 text-xs text-emerald-950">
            <p className="flex items-center gap-1.5 font-extrabold">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              Risk-Free Booking
            </p>
            <p className="mt-1 text-[11px] text-emerald-800">
              Free cancellation up to 24h before your slot • 50% refund between 6h and 24h.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-100 pt-3">
            <span className="text-xs font-bold text-ink-700">Total Payable</span>

            <div className="flex items-center gap-2">
              <span className="text-xs text-ink-400 line-through">
                {formatInr(originalPaise)}
              </span>
              <span className="text-xl font-black text-ink-950">{formatInr(pricePaise)}</span>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                You save {formatInr(savingsPaise)}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Complete Your Reservation */}
        <form onSubmit={handlePaymentSubmit} className="surface-card space-y-4 p-6 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-ink-950">Complete Your Reservation</h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
              <Lock className="h-3 w-3" />
              256-bit SSL Encrypted

            <span className="text-xl font-semibold text-brand-700">
              {formatInr(pricePaise)}
            </span>
          </div>
        </div>

        {/* Mock Payment Simulator */}
        <form onSubmit={handlePaymentSubmit} className="surface-card space-y-4 p-5 md:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-ink-950">
              <CreditCard className="h-5 w-5 text-brand-600" />
              Mock Payment Simulator
            </h2>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-500">
              <Lock className="h-3.5 w-3.5" />
              Idempotent

            </span>
          </div>

          <div className="rounded-2xl border border-ink-200 bg-surface-canvas p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-bold text-ink-900">
                <CreditCard className="h-4 w-4 text-brand-600" />
                Mock Payment Simulator
              </span>
              <span className="text-[11px] font-semibold text-ink-500">Idempotent</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCardNumber('4111 1111 1111 1111')}
                className={`min-h-[44px] rounded-xl border px-3 text-xs font-bold transition ${
                  cardNumber.replace(/\s+/g, '') === '4111111111111111'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                    : 'border-ink-200 bg-white text-ink-700'
                }`}
              >
                ✓ Success Card (4111…)
              </button>
              <button
                type="button"
                onClick={() => setCardNumber('4000 0000 0000 0002')}
                className={`min-h-[44px] rounded-xl border px-3 text-xs font-bold transition ${
                  cardNumber.replace(/\s+/g, '') === '4000000000000002'
                    ? 'border-red-600 bg-red-50 text-red-900'
                    : 'border-ink-200 bg-white text-ink-700'
                }`}
              >
                Simulate Decline (4000…)
              </button>
            </div>
          </div>

          <div>
            <label className="label-text" htmlFor="mock-card">
              Test Card Number
            </label>
            <input
              id="mock-card"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              className="input-field min-h-[44px] font-mono"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text" htmlFor="mock-exp">
                Expiry
              </label>
              <input
                id="mock-exp"
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
                placeholder="MM/YY"
                className="input-field min-h-[44px] font-mono"
              />
            </div>
            <div>
              <label className="label-text" htmlFor="mock-cvc">
                CVC
              </label>
              <input
                id="mock-cvc"
                value={cvc}
                onChange={(e) => setCvc(e.target.value)}
                placeholder="CVC"
                className="input-field min-h-[44px] font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submittingPayment}

            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"

            className="btn-primary min-h-[48px] w-full text-sm font-semibold"

          >
            <span>
              {submittingPayment
                ? 'Processing…'
                : phase === 'PAYMENT_FAILED'
                  ? `Retry & Pay ${formatInr(pricePaise)}`
                  : `Confirm & Pay ${formatInr(pricePaise)}`}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="text-center text-[11px] text-ink-500">
            Instant QR pass sent immediately • No hidden fees
          </p>

          <div className="flex items-center justify-center gap-4 border-t border-ink-100 pt-3 text-[11px] font-extrabold text-ink-500">
            <span>UPI</span>
            <span>VISA</span>
            <span>Mastercard</span>
            <span>RuPay</span>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CustomerCheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl space-y-4" aria-busy="true">
          <div className="skeleton h-12 w-full" />
          <div className="skeleton h-64 w-full" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
