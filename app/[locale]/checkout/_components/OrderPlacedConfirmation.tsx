import Link from 'next/link';
import type { TFunction } from 'i18next';
import { BRAND } from '@/content/brand';
import OrderBoxes from '@/components/boxes/OrderBoxes';
import type { PlacedOrder } from '../_hooks/usePlaceOrder';

interface OrderPlacedConfirmationProps {
  lang: 'ar' | 'en';
  order: PlacedOrder;
  prepayDetails?: string | null;
  t: TFunction;
  fmt: (amount: number) => string;
}

/** Shown in place of the checkout form once the order has been placed. */
export default function OrderPlacedConfirmation({ lang, order, prepayDetails, t, fmt }: OrderPlacedConfirmationProps) {
  return (
    <main className="min-h-screen bg-white text-neutral-900">
      <div className="max-w-xl mx-auto px-4 py-10 text-center">
        <div role="status" className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6 sm:p-8">
          <h1 className="text-2xl font-extrabold text-emerald-900">{t('confirmation.title')}</h1>
          {order.id !== undefined && order.id !== null && (
            <p className="mt-3 text-sm text-emerald-900">
              {t('confirmation.orderNumber')}: <span className="font-bold">#{order.id}</span>
            </p>
          )}
          <p className="mt-1 text-sm text-emerald-900">
            {t(order.toRecipient ? 'confirmation.totalTransfer' : 'confirmation.total')}: <span className="font-bold">{fmt(order.total)}</span>
          </p>
          <p className="mt-4 text-sm text-neutral-700">
            {t(order.toRecipient ? 'confirmation.transferNotice' : 'confirmation.callNotice', { mobile: order.mobile })}
          </p>
          {order.toRecipient && prepayDetails && (
            <p dir="auto" className="mt-2 whitespace-pre-line font-bold text-neutral-900">{prepayDetails}</p>
          )}
        </div>
        <div className="mt-4 empty:hidden">
          <OrderBoxes lang={lang} boxes={order.boxes} items={order.items} />
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={`/${lang}/catalog`}
            className="inline-flex min-h-11 items-center rounded-2xl px-5 font-semibold text-white"
            style={{ background: BRAND.primary }}
          >
            {t('confirmation.continue')}
          </Link>
          <Link
            href={`/${lang}/orders`}
            className="inline-flex min-h-11 items-center rounded-2xl border px-5 font-semibold"
            style={{ borderColor: BRAND.primary, color: BRAND.primary }}
          >
            {t('confirmation.myOrders')}
          </Link>
        </div>
      </div>
    </main>
  );
}
