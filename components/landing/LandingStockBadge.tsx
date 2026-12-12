import React from 'react';
import { isOrderable, type LandingOffer } from '@/lib/landing-offer';
import { getFixedT } from '@/lib/i18n-helpers';
import type { LandingLang } from './types';

/** "In stock" or "out of stock", as the backend says. It never counts units: there is no count. */
export function LandingStockBadge({ offer, lang }: { offer: LandingOffer; lang: LandingLang }) {
  const t = getFixedT(lang, 'landingShared');
  const available = isOrderable(offer);

  return (
    <div className="flex items-center gap-2">
      <span className={`h-2 w-2 rounded-full ${available ? 'bg-emerald-500' : 'bg-neutral-400'}`} aria-hidden="true" />
      <span className={`text-xs font-bold ${available ? 'text-emerald-800' : 'text-neutral-600'}`}>
        {available ? t('landingOffer.inStock') : t('landingOffer.outOfStock')}
      </span>
    </div>
  );
}
