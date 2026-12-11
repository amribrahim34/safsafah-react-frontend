import React from 'react';
import { Truck } from 'lucide-react';
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
  type LandingLang,
} from './types';
import { intlLocaleFor } from '@/lib/locale-codes';

interface LandingPriceNoteProps {
  lang: LandingLang;
}

/**
 * One line under the main order button: what shipping costs and how you pay.
 *
 * Unexpected extra costs are a leading reason people abandon an order, and on the landing
 * pages the shipping fee used to appear only inside the order form, after the shopper had
 * already decided to go on. It deliberately says nothing about delivery time: that promise
 * lives in lib/shipping-times.ts and lib/trust.ts, not here.
 */
export const LandingPriceNote: React.FC<LandingPriceNoteProps> = ({ lang }) => {
  const isAr = lang === 'ar';
  const fmt = (n: number) =>
    new Intl.NumberFormat(intlLocaleFor(isAr), {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0,
    }).format(n);

  return (
    <p className="flex items-center justify-center gap-1.5 text-center text-xs text-neutral-600">
      <Truck className="w-4 h-4 shrink-0 text-teal-600" aria-hidden="true" />
      <span>
        {isAr
          ? `الشحن ${fmt(STANDARD_SHIPPING_COST)} (مجاني للطلبات من ${fmt(FREE_SHIPPING_THRESHOLD)}) · الدفع عند الاستلام`
          : `Shipping ${fmt(STANDARD_SHIPPING_COST)} (free from ${fmt(FREE_SHIPPING_THRESHOLD)}) · Pay on delivery`}
      </span>
    </p>
  );
};

export default LandingPriceNote;
