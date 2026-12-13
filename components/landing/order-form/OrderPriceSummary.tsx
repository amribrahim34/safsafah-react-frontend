import React from 'react';
import { Truck } from 'lucide-react';
import { formatEgp } from '@/lib/format-price';
import type { LandingLang, LandingProductMeta } from '../types';
import { getFixedT } from '@/lib/i18n-helpers';

interface OrderPriceSummaryProps {
  product: LandingProductMeta;
  lang: LandingLang;
  subtotal: number;
  originalPrice: number;
  shipping: number;
  totalPrice: number;
  discount: number;
  units: number;
}

/** Product line, shipping and the total to pay on delivery. */
export function OrderPriceSummary({
  product,
  lang,
  subtotal,
  originalPrice,
  shipping,
  totalPrice,
  discount,
  units,
}: OrderPriceSummaryProps) {
  const isAr = lang === 'ar';
  const t = getFixedT(lang, 'landingShared');
  const money = (value: number) => formatEgp(value, lang);

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-teal-100 space-y-2.5 text-sm">
      <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
        <div>
          <span className="font-bold text-neutral-800">{isAr ? product.nameAr : product.nameEn}</span>
          <div className="text-xs text-neutral-500">
            {isAr ? product.unitLabelAr : product.unitLabelEn}
            {units > 1 && <span className="font-bold"> × {units}</span>}
          </div>
        </div>
        <div className="text-end">
          <div className="font-extrabold text-neutral-900">{money(subtotal)}</div>
          {originalPrice > subtotal && (
            <div className="text-xs text-neutral-400 line-through">{money(originalPrice)}</div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs sm:text-sm text-neutral-600">
        <span className="flex items-center gap-1.5">
          <Truck className="w-4 h-4 text-teal-600" />
          <span>{t('orderPriceSummary.shippingDelivery')}</span>
        </span>
        <span className="font-bold">
          {shipping === 0 ? (
            <span className="text-emerald-700 font-extrabold">
              {t('orderPriceSummary.freeShipping')}
            </span>
          ) : (
            <span>{money(shipping)}</span>
          )}
        </span>
      </div>

      {discount > 0 && (
        <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-emerald-700">
          <span>{t('orderPromo.discount')}</span>
          <span>{money(-discount)}</span>
        </div>
      )}

      <div className="pt-2 border-t border-teal-100 flex items-center justify-between">
        <span className="font-bold text-neutral-800 text-sm sm:text-base">
          {t('orderPriceSummary.totalCod')}
        </span>
        <span className="text-xl sm:text-2xl font-black text-teal-800">{money(totalPrice)}</span>
      </div>
    </div>
  );
}
