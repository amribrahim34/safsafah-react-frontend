'use client';

import { useEffect, useState } from 'react';
import { ExternalLink, Truck } from 'lucide-react';
import { getFixedT } from '@/lib/i18n-helpers';
import { ordersService } from '@/lib/api/services/orders.service';
import type { OrderTracking } from '@/types/models/order';

const STEPS = ['CREATED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED'] as const;

interface ShipmentTrackingProps {
  orderId: number;
  brand: { primary: string };
  lang: 'ar' | 'en';
}

type State =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'ready'; tracking: OrderTracking | null; stale: boolean };

export default function ShipmentTracking({ orderId, brand, lang }: ShipmentTrackingProps) {
  const t = getFixedT(lang, 'account');
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    ordersService
      .getOrderTracking(String(orderId))
      .then((res) => active && setState({ kind: 'ready', tracking: res.data, stale: Boolean(res.stale) }))
      .catch(() => active && setState({ kind: 'error' }));
    return () => {
      active = false;
    };
  }, [orderId, attempt]);

  if (state.kind === 'loading') {
    return (
      <div className="rounded-2xl border border-neutral-200 p-3 space-y-2 animate-pulse" aria-busy="true">
        <div className="h-4 w-1/3 rounded bg-neutral-200" />
        <div className="h-2 rounded bg-neutral-100" />
        <div className="h-4 w-2/3 rounded bg-neutral-100" />
      </div>
    );
  }

  if (state.kind === 'error') {
    return (
      <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-3 flex items-center justify-between gap-3 text-sm text-red-800">
        <span>{t('tracking.error')}</span>
        <button
          type="button"
          className="min-h-11 px-3 rounded-xl border border-red-300 font-semibold"
          onClick={() => {
            setState({ kind: 'loading' });
            setAttempt((n) => n + 1);
          }}
        >
          {t('tracking.retry')}
        </button>
      </div>
    );
  }

  const { tracking, stale } = state;
  if (!tracking) return null;

  const reached = STEPS.indexOf(tracking.status as (typeof STEPS)[number]);
  const formatDate = (value: string) =>
    new Date(value).toLocaleString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-EG', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <section className="rounded-2xl border border-neutral-200 p-3 space-y-3">
      <h3 className="flex items-center gap-2 text-sm font-bold text-neutral-900">
        <Truck className="w-4 h-4" style={{ color: brand.primary }} aria-hidden="true" />
        {t('tracking.title')}
      </h3>

      {tracking.status === 'RETURNED' ? (
        <p className="text-sm text-red-700">{t('tracking.returned')}</p>
      ) : (
        <ol className="grid grid-cols-4 gap-1">
          {STEPS.map((step, index) => (
            <li key={step} aria-current={index === reached ? 'step' : undefined} className="text-center">
              <div className={`h-1.5 rounded-full ${index <= reached ? '' : 'bg-neutral-200'}`} style={index <= reached ? { background: brand.primary } : undefined} />
              <span className={`block mt-1 text-[11px] sm:text-xs ${index <= reached ? 'font-semibold text-neutral-900' : 'text-neutral-500'}`}>
                {t(`tracking.steps.${step}`)}
              </span>
            </li>
          ))}
        </ol>
      )}

      {stale && <p className="text-xs text-amber-700">{t('tracking.stale')}</p>}

      {tracking.events.length > 0 ? (
        <ul className="border-s-2 border-neutral-200 ps-3 space-y-2">
          {tracking.events.map((event, index) => (
            <li key={`${event.at}-${index}`} className="text-xs">
              <p className="font-semibold text-neutral-900"><bdi>{event.description}</bdi></p>
              <p className="text-neutral-500">
                <bdi>{event.location}</bdi>{event.location && event.at && ' · '}{event.at && formatDate(event.at)}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-neutral-500">{t('tracking.noEvents')}</p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
        <span>
          {t('tracking.number')}: <bdi className="font-semibold text-neutral-900">{tracking.trackingNumber}</bdi>
        </span>
        {tracking.trackingUrl && (
          <a href={tracking.trackingUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold hover:underline" style={{ color: brand.primary }}>
            {t('tracking.link', { provider: tracking.provider })}
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    </section>
  );
}
