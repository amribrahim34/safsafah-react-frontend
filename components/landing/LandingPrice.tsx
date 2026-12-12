import React from 'react';
import type { LandingOffer } from '@/lib/landing-offer';
import { intlLocaleFor } from '@/lib/locale-codes';
import { getFixedT } from '@/lib/i18n-helpers';
import type { LandingLang } from './types';

interface LandingPriceProps {
  offer: LandingOffer;
  lang: LandingLang;
  /** Adds the amount saved next to the percentage. */
  showSavings?: boolean;
}

/** The hero price: current price, plus the old price and discount badge only during a sale. */
export function LandingPrice({ offer, lang, showSavings = false }: LandingPriceProps) {
  const isAr = lang === 'ar';
  const t = getFixedT(lang, 'landingShared');
  const money = (value: number) =>
    new Intl.NumberFormat(intlLocaleFor(isAr), {
      style: 'currency',
      currency: 'EGP',
      // Piasters only when the price has them: the amount shown is the amount charged.
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(value);

  if (!offer.listed) {
    return <p className="text-lg font-extrabold text-neutral-700">{t('landingOffer.unavailable')}</p>;
  }

  const savings = showSavings ? ` (${money(offer.originalPrice - offer.price)})` : '';

  return (
    <div className="flex items-baseline gap-3 flex-wrap">
      <span className="text-3xl sm:text-4xl font-black text-teal-800">{money(offer.price)}</span>
      {offer.discountPercentage > 0 && (
        <>
          <span className="text-base sm:text-lg text-neutral-400 line-through font-semibold">
            {money(offer.originalPrice)}
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold text-white bg-red-500 shadow-xs">
            {isAr ? `خصم ${offer.discountPercentage}٪` : `Save ${offer.discountPercentage}%`}
            {savings}
          </span>
        </>
      )}
    </div>
  );
}
