'use client';

import OrderBoxes from '@/components/boxes/OrderBoxes';
import type { OrderBoxLine } from '@/types/api/box.types';
import { useEffect } from 'react';
import ProductThumb from '@/components/ui/ProductThumb';
import Link from 'next/link';
import { X, MapPin, Calendar, Package } from 'lucide-react';
import { getLocalizedPath } from '@/lib/locale-navigation';
import type { PaginatedOrderItem } from '@/store/slices/ordersSlice';
import ShipmentTracking from './ShipmentTracking';

interface OrderDetailsModalProps {
  order: PaginatedOrderItem;
  brand: { primary: string };
  lang: 'ar' | 'en';
  statusLabel: string;
  /** Link to all orders; leave out when already on that page. */
  viewAllLabel?: string;
  onClose: () => void;
}

export default function OrderDetailsModal({
  order,
  brand,
  lang,
  statusLabel,
  viewAllLabel,
  onClose,
}: OrderDetailsModalProps) {
  const isRTL = lang === 'ar';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const fmt = (n: number) =>
    new Intl.NumberFormat(isRTL ? 'ar-EG-u-nu-latn' : 'en-EG', {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0,
    }).format(n);

  // Points are worth fractions of a pound: show piasters when an order used them.
  const fmtExact = (n: number) =>
    new Intl.NumberFormat(isRTL ? 'ar-EG-u-nu-latn' : 'en-EG', {
      style: 'currency',
      currency: 'EGP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(n);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center"
      dir={isRTL ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-details-title"
    >
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full sm:max-w-lg max-h-[85vh] flex flex-col bg-white rounded-t-2xl sm:rounded-2xl shadow-xl overflow-hidden sm:mx-4">
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 rounded-full bg-neutral-300" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200">
          <div className="flex items-center gap-2.5 min-w-0">
            <Package className="w-5 h-5 shrink-0" style={{ color: brand.primary }} aria-hidden="true" />
            <h2 id="order-details-title" className="text-base sm:text-lg font-extrabold truncate">
              {isRTL ? `تفاصيل الطلب #${order.id}` : `Order #${order.id}`}
            </h2>
            <span className="px-2.5 py-0.5 rounded-full border bg-neutral-50 text-xs font-medium shrink-0">
              {statusLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isRTL ? 'إغلاق' : 'Close'}
            className="p-1.5 rounded-xl hover:bg-neutral-100 text-neutral-600 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 space-y-4">
          {/* Meta */}
          <div className="rounded-2xl bg-neutral-50 border border-neutral-200 p-3 space-y-1.5 text-xs sm:text-sm text-neutral-700">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-neutral-500 shrink-0" aria-hidden="true" />
              <span>{new Date(order.createdAt).toLocaleDateString(isRTL ? 'ar-EG-u-nu-latn' : 'en-EG')}</span>
            </div>
            {order.address?.details && (
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  {order.address.name && (
                    <span className="font-semibold me-1">{order.address.name}:</span>
                  )}
                  <span>{order.address.details}</span>
                  {order.address.notes && (
                    <div className="text-xs text-neutral-500 mt-0.5">{order.address.notes}</div>
                  )}
                </div>
              </div>
            )}
          </div>

          {order.hasTracking && <ShipmentTracking orderId={order.id} brand={brand} lang={lang} />}

          <OrderBoxes lang={lang === 'en' ? 'en' : 'ar'} boxes={(order as { boxes?: OrderBoxLine[] }).boxes} items={order.items} />

          {/* Items: the products on their own; those in a gift box are listed with their box. */}
          <div className={order.items?.length && order.items.every((i) => (i as { orderBoxId?: number | null }).orderBoxId) ? 'hidden' : ''}>
            <h3 className="text-sm font-bold text-neutral-900 mb-2">
              {isRTL ? 'المنتجات' : 'Items'} ({order.items?.filter((i) => !(i as { orderBoxId?: number | null }).orderBoxId).length ?? 0})
            </h3>
            <div className="divide-y divide-neutral-100 border border-neutral-200 rounded-2xl overflow-hidden">
              {order.items?.filter((i) => !(i as { orderBoxId?: number | null }).orderBoxId).map((item) => {
                const name = isRTL ? item.product?.nameAr : item.product?.nameEn;
                const lineTotal = item.total ?? item.unitPrice * item.quantity;
                return (
                  <div key={item.id} className="flex items-center gap-3 p-3 bg-white">
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-neutral-200 shrink-0 bg-neutral-50">
                      <ProductThumb src={item.product?.image} alt={name || ''} sizes="48px" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-neutral-900 truncate">
                        {name}
                      </div>
                      <div className="text-xs text-neutral-500 mt-0.5">
                        {fmt(item.unitPrice)} × {item.quantity}
                      </div>
                    </div>
                    <div className="text-sm font-bold text-neutral-900 shrink-0">
                      {fmt(lineTotal)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Price summary */}
          <div className="border-t border-neutral-200 pt-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>{isRTL ? 'المجموع الفرعي' : 'Subtotal'}</span>
              <span>{fmt(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>{isRTL ? 'الشحن' : 'Shipping'}</span>
              <span>{fmt(order.shipping)}</span>
            </div>
            {((order as { packaging?: number }).packaging ?? 0) > 0 && (
              <div className="flex justify-between text-neutral-600">
                <span>{isRTL ? 'تغليف الهدية' : 'Gift wrapping'}</span>
                <span>{fmt((order as { packaging?: number }).packaging ?? 0)}</span>
              </div>
            )}
            {order.tax > 0 && (
              <div className="flex justify-between text-neutral-600">
                <span>{isRTL ? 'الضريبة' : 'Tax'}</span>
                <span>{fmt(order.tax)}</span>
              </div>
            )}
            {order.discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>{isRTL ? 'الخصم' : 'Discount'}</span>
                <span>− {fmt(order.discount)}</span>
              </div>
            )}
            {(order.pointsDiscount ?? 0) > 0 && (
              <div className="flex justify-between gap-3 text-green-600">
                <span>
                  {isRTL
                    ? `خصم النقاط (استخدمت ${(order.pointsRedeemed ?? 0).toLocaleString('ar-EG-u-nu-latn')} نقطة)`
                    : `Points discount (${order.pointsRedeemed ?? 0} points used)`}
                </span>
                <span className="shrink-0">− {fmtExact(order.pointsDiscount ?? 0)}</span>
              </div>
            )}
            <div className="flex justify-between font-extrabold text-base pt-2 border-t border-neutral-200">
              <span>{isRTL ? 'الإجمالي' : 'Total'}</span>
              <span>{fmtExact(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 px-5 py-3.5 border-t border-neutral-200 bg-neutral-50">
          {viewAllLabel ? (
            <Link
              href={getLocalizedPath('/orders', lang)}
              onClick={onClose}
              className="text-sm font-semibold hover:underline"
              style={{ color: brand.primary }}
            >
              {viewAllLabel}
            </Link>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            style={{ background: brand.primary }}
          >
            {isRTL ? 'إغلاق' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}
