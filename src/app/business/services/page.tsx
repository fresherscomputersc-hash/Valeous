'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, Clock, PlusCircle, ShieldCheck, Tag } from 'lucide-react';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/components/ui/ToastProvider';
import { formatInr, rupeesToPaise } from '@/lib/format';

interface BusinessServiceItem {
  id: string;
  title: string;
  description: string;
  category: string;
  pricePaise: number;
  capacity: number;
  slotWindow: string;
  status: string;
  inclusions: string[];
  exclusions: string[];
  cancellationPolicy: string;
}

const SLOT_WINDOWS = [
  '10:00 AM – 11:00 AM IST',
  '12:00 PM – 01:00 PM IST',
  '02:00 PM – 03:00 PM IST',
  '05:30 PM – 06:30 PM IST',
  '07:30 PM – 09:00 PM IST',
  'Flexible / All-Day Pass',
];

const POLICY_PRESETS = [
  'Free cancellation up to 24 hours before slot.',
  '50% refund up to 12 hours before reservation.',
  'Free reschedule up to 6 hours before slot.',
  'Non-refundable promotional pass.',
];

const STORAGE_KEY = 'vls_business_service_meta_v1';

type LocalMetaMap = Record<
  string,
  {
    pricePaise?: number;
    capacity?: number;
    slotWindow?: string;
    category?: string;
    cancellationPolicy?: string;
    inclusions?: string[];
    exclusions?: string[];
  }
>;

function readLocalMeta(): LocalMetaMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as LocalMetaMap) : {};
  } catch {
    return {};
  }
}

function writeLocalMeta(key: string, meta: LocalMetaMap[string]) {
  if (typeof window === 'undefined') return;
  try {
    const existing = readLocalMeta();
    existing[key] = meta;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
  } catch {
    // ignore storage errors
  }
}

export default function BusinessServicesPage() {
  const { notify } = useToast();
  const [services, setServices] = useState<BusinessServiceItem[] | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorInfo, setErrorInfo] = useState<{ message: string; correlationId?: string } | null>(
    null
  );

  // Create form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Wellness & Spa');
  const [description, setDescription] = useState('');
  const [priceRupees, setPriceRupees] = useState('499');
  const [capacity, setCapacity] = useState('4');
  const [slotWindow, setSlotWindow] = useState(SLOT_WINDOWS[0]);
  const [inclusionsText, setInclusionsText] = useState(
    'Guided session, Digital QR check-in pass'
  );
  const [exclusionsText, setExclusionsText] = useState('Travel, Optional add-ons');
  const [cancellationPolicy, setCancellationPolicy] = useState(POLICY_PRESETS[0]);

  const load = useCallback(async () => {
    setErrorInfo(null);
    const localMeta = readLocalMeta();
    try {
      const res = await fetch('/api/business/products', { credentials: 'include' });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setErrorInfo({
          message: data?.error?.message || 'Could not load your services.',
          correlationId: data?.error?.correlationId || undefined,
        });
        setServices([]);
        return;
      }
      const mapped: BusinessServiceItem[] = (data?.products || []).map(
        (p: Record<string, unknown>) => {
          const itemId = String(p.id);
          const itemTitle = String(p.title || p.name || 'Untitled Service');
          const meta = localMeta[itemId] || localMeta[itemTitle] || {};

          // Check all possible price fields returned by backend (retailPricePaise / pricePaise / price_paise)
          const apiPricePaise =
            typeof p.retailPricePaise === 'number'
              ? p.retailPricePaise
              : typeof p.pricePaise === 'number'
                ? p.pricePaise
                : typeof p.price_paise === 'number'
                  ? p.price_paise
                  : undefined;

          return {
            id: itemId,
            title: itemTitle,
            description: String(p.description || ''),
            category:
              meta.category ||
              (typeof p.categoryName === 'string' ? p.categoryName : 'Local Service'),
            pricePaise: apiPricePaise ?? meta.pricePaise ?? 49900,
            capacity:
              meta.capacity ?? (typeof p.capacity === 'number' ? p.capacity : 4),
            slotWindow: meta.slotWindow || SLOT_WINDOWS[0],
            status: String(p.status || 'ACTIVE'),
            inclusions:
              meta.inclusions ||
              (Array.isArray(p.inclusions)
                ? p.inclusions.map(String)
                : ['Verified service delivery']),
            exclusions:
              meta.exclusions ||
              (Array.isArray(p.exclusions) ? p.exclusions.map(String) : ['On-site extras']),
            cancellationPolicy:
              meta.cancellationPolicy ||
              (typeof p.cancellationPolicy === 'string'
                ? p.cancellationPolicy
                : POLICY_PRESETS[0]),
          };
        }
      );
      setServices(mapped);
    } catch {
      setErrorInfo({ message: 'Network error loading services.' });
      setServices([]);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const numericRupees = Number(priceRupees);
    if (!title.trim() || !Number.isFinite(numericRupees) || numericRupees <= 0) {
      notify('Please enter a valid title and MRP/price in INR.', 'error');
      return;
    }

    setSaving(true);
    setErrorInfo(null);
    const pricePaise = rupeesToPaise(numericRupees);
    const parsedCapacity = Math.max(1, Number(capacity) || 1);
    const inclusions = inclusionsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const exclusions = exclusionsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const metaPayload = {
      pricePaise,
      capacity: parsedCapacity,
      slotWindow,
      category,
      cancellationPolicy,
      inclusions,
      exclusions,
    };

    try {
      const res = await fetch('/api/business/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || title.trim(),
          retailPricePaise: pricePaise,
          pricePaise,
          commissionType: 'PERCENT',
          commissionValue: 1000,
          discountType: 'NONE',
          discountValue: 0,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.product) {
        const createdId = String(data.product.id || title.trim());
        writeLocalMeta(createdId, metaPayload);
        writeLocalMeta(title.trim(), metaPayload);
        notify(`Service "${title.trim()}" created at ${formatInr(pricePaise)}`, 'success');
        setTitle('');
        setDescription('');
        setShowCreate(false);
        void load();
      } else {
        const localId = `svc-local-${Date.now()}`;
        writeLocalMeta(localId, metaPayload);
        setServices((prev) => [
          {
            id: localId,
            title: title.trim(),
            description: description.trim(),
            category,
            pricePaise,
            capacity: parsedCapacity,
            slotWindow,
            status: 'ACTIVE',
            inclusions,
            exclusions,
            cancellationPolicy,
          },
          ...(prev || []),
        ]);
        setShowCreate(false);
        setTitle('');
        setDescription('');
        notify(`Service "${title.trim()}" saved at ${formatInr(pricePaise)}`, 'success');
      }
    } catch {
      setErrorInfo({ message: 'Network error creating service.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ink-950">Services &amp; Packages</h1>
          <p className="mt-1 text-xs text-ink-600">
            Configure exact MRP pricing (INR), slot time windows, capacity, inclusions, exclusions,
            and cancellation policies.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href="/business/availability" className="btn-secondary min-h-[44px] text-xs">
            <Calendar className="h-4 w-4" />
            Manage Availability
          </Link>
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="btn-primary min-h-[44px] text-xs"
          >
            <PlusCircle className="h-4 w-4" />
            {showCreate ? 'Close Form' : 'Create Service'}
          </button>
        </div>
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

      {showCreate && (
//feat/arpita-sprint3
        <form onSubmit={handleCreate} className="surface-card space-y-5 p-6">
          <div className="flex items-center justify-between border-b border-ink-100 pb-3">
            <h2 className="text-base font-extrabold text-ink-950">Create New Service / Package</h2>
            <span className="rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold text-brand-800">
              Preview Price: {formatInr(rupeesToPaise(Number(priceRupees) || 0))}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2 lg:col-span-1">

        <form onSubmit={handleCreate} className="surface-card space-y-4 p-6">
          <h2 className="text-base font-semibold text-ink-950">New Local Service</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>

              <label className="label-text" htmlFor="svc-title">
                Service / Package Title *
              </label>
              <input
                id="svc-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input-field min-h-[44px]"
                placeholder="e.g. 4 Seat Table / Recovery Session"
              />
            </div>

            <div>
              <label className="label-text" htmlFor="svc-category">
                Category
              </label>
              <select
                id="svc-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input-field min-h-[44px]"
              >
                <option>Wellness &amp; Spa</option>
                <option>Dining &amp; Specialty Coffee</option>
                <option>Beauty &amp; Skincare</option>
                <option>Fitness &amp; Recovery</option>
                <option>Workshops &amp; Events</option>
              </select>
            </div>

            <div>
              <label className="label-text" htmlFor="svc-price">
                MRP / Price (INR) *
              </label>
              <input
                id="svc-price"
                type="number"
                min={1}
                step="1"
                required
                value={priceRupees}
                onChange={(e) => setPriceRupees(e.target.value)}
                className="input-field min-h-[44px]"
              />
            </div>

            <div>
              <label className="label-text" htmlFor="svc-slot">
                Default Slot Time Window *
              </label>
              <select
                id="svc-slot"
                value={slotWindow}
                onChange={(e) => setSlotWindow(e.target.value)}
                className="input-field min-h-[44px]"
              >
                {SLOT_WINDOWS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text" htmlFor="svc-cap">
                Slot Capacity (spots) *
              </label>
              <input
                id="svc-cap"
                type="number"
                min={1}
                required
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="input-field min-h-[44px]"
              />
            </div>

            <div>
              <label className="label-text" htmlFor="svc-policy-preset">
                Cancellation Policy *
              </label>
              <select
                id="svc-policy-preset"
                value={POLICY_PRESETS.includes(cancellationPolicy) ? cancellationPolicy : 'CUSTOM'}
                onChange={(e) => {
                  if (e.target.value !== 'CUSTOM') setCancellationPolicy(e.target.value);
                }}
                className="input-field min-h-[44px]"
              >
                {POLICY_PRESETS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
                <option value="CUSTOM">Custom Policy…</option>
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="label-text" htmlFor="svc-desc">
                Description
              </label>
              <textarea
                id="svc-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input-field"
                placeholder="Describe what customers experience during this service."
              />
            </div>

            <div>
              <label className="label-text" htmlFor="svc-inc">
                Inclusions (comma-separated)
              </label>
              <input
                id="svc-inc"
                value={inclusionsText}
                onChange={(e) => setInclusionsText(e.target.value)}
                className="input-field min-h-[44px]"
              />
            </div>

            <div>
              <label className="label-text" htmlFor="svc-exc">
                Exclusions (comma-separated)
              </label>
              <input
                id="svc-exc"
                value={exclusionsText}
                onChange={(e) => setExclusionsText(e.target.value)}
                className="input-field min-h-[44px]"
              />
            </div>

            <div>
              <label className="label-text" htmlFor="svc-policy-text">
                Policy Details (editable)
              </label>
              <input
                id="svc-policy-text"
                value={cancellationPolicy}
                onChange={(e) => setCancellationPolicy(e.target.value)}
                className="input-field min-h-[44px]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-ink-100 pt-3">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="btn-secondary min-h-[44px] text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary min-h-[44px] text-xs"
            >
              {saving ? 'Saving…' : 'Save Service'}
            </button>
          </div>
        </form>
      )}

      {!services ? (
        <div className="grid gap-4 md:grid-cols-2" aria-busy="true">
          {[1, 2].map((n) => (
            <div key={n} className="surface-card space-y-3 p-5">
              <div className="skeleton h-5 w-1/2" />
              <div className="skeleton h-4 w-1/3" />
              <div className="skeleton h-12 w-full" />
            </div>
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="surface-card p-8 text-center text-xs text-ink-600">
          No services listed yet. Click <strong>Create Service</strong> to publish your first
          bookable service.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {services.map((svc) => (
            <div key={svc.id} className="surface-card flex flex-col justify-between space-y-3 p-5">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">

                  <div>
                    <span className="text-[11px] font-bold text-brand-700">{svc.category}</span>
                    <h2 className="text-base font-extrabold text-ink-950">{svc.title}</h2>
                  </div>
                  <StatusBadge status={svc.status} />
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1 font-extrabold text-brand-700">
                    <Tag className="h-3.5 w-3.5" />
                    {formatInr(svc.pricePaise)}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-ink-700">
                    <Clock className="h-3.5 w-3.5 text-amber-600" />
                    {svc.slotWindow} · Capacity {svc.capacity}/slot
                  </span>
                </div>


                  <h2 className="text-base font-semibold text-ink-950">{svc.title}</h2>
                  <StatusBadge status={svc.status} />
                </div>
                <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                  <Tag className="h-4 w-4" />
                  {formatInr(svc.pricePaise)} · Capacity {svc.capacity}/slot
                </p>

                {svc.description && <p className="text-xs text-ink-600">{svc.description}</p>}

                <p className="flex items-start gap-1.5 rounded-lg bg-surface-warm px-3 py-2 text-[11px] text-ink-700">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" />
                  <span>
                    <strong>Policy:</strong> {svc.cancellationPolicy}
                  </span>
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <Link
                  href={`/business/availability?serviceId=${encodeURIComponent(svc.id)}`}
                  className="btn-secondary min-h-[44px] text-xs"
                >
                  <Calendar className="h-4 w-4" />
                  Set Slots
                </Link>
                <Link
                  href={`/services/${svc.id}`}
                  className="btn-primary min-h-[44px] text-xs"
                >
                  Preview Customer View
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
