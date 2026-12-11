import React from 'react';
import { Truck } from 'lucide-react';
import { formatEgp } from '@/lib/format-price';
import type { LandingLang, LandingProductMeta } from '../types';

interface OrderPriceSummaryProps {
  product: LandingProductMeta;
  lang: LandingLang;
  subtotal: number;
  originalPrice: number;
  shipping: number;
  totalPrice: number;
}

/** Product line, shipping and the total to pay on delivery. */
export function OrderPriceSummary({
  product,
  lang,
  subtotal,
  originalPrice,
  shipping,
  totalPrice,
}: OrderPriceSummaryProps) {
  const isAr = lang === 'ar';
  const money = (value: number) => formatEgp(value, lang);

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-teal-100 space-y-2.5 text-sm">
      <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
        <div>
          <span className="font-bold text-neutral-800">{isAr ? product.nameAr : product.nameEn}</span>
          <div className="text-xs text-neutral-500">
            {isAr ? product.unitLabelAr : product.unitLabelEn}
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
          <span>{isAr ? 'الشحن والتوصيل:' : 'Shipping & Delivery:'}</span>
        </span>
        <span className="font-bold">
          {shipping === 0 ? (
            <span className="text-emerald-700 font-extrabold">
              {isAr ? 'شحن مجاني 🎉' : 'Free Shipping 🎉'}
            </span>
          ) : (
            <span>{money(shipping)}</span>
          )}
        </span>
      </div>

      <div className="pt-2 border-t border-teal-100 flex items-center justify-between">
        <span className="font-bold text-neutral-800 text-sm sm:text-base">
          {isAr ? 'الإجمالي عند الاستلام:' : 'Total COD:'}
        </span>
        <span className="text-xl sm:text-2xl font-black text-teal-800">{money(totalPrice)}</span>
      </div>
    </div>
  );
}
