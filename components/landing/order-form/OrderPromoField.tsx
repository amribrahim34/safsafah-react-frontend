import React from 'react';
import { formatEgp } from '@/lib/format-price';
import { getFixedT } from '@/lib/i18n-helpers';
import { inputCls } from '../BundleSelector';
import type { LandingLang } from '../types';
import type { LandingPromo } from './useLandingPromo';

/** Promo code input with its result underneath. Optional: the order goes through without it. */
export function OrderPromoField({ promo, lang }: { promo: LandingPromo; lang: LandingLang }) {
  const t = getFixedT(lang, 'landingShared');
  const { input, quote, checking, error } = promo;

  return (
    <div>
      <label htmlFor="lg-field-promo" className="block text-xs font-semibold text-neutral-700 mb-1">
        {t('orderPromo.label')}
      </label>
      <div className="flex gap-2">
        <input
          id="lg-field-promo"
          type="text"
          dir="ltr"
          value={input}
          onChange={(e) => promo.edit(e.target.value)}
          onKeyDown={(e) => {
            // Enter applies the code; it must not send the order.
            if (e.key !== 'Enter') return;
            e.preventDefault();
            promo.apply();
          }}
          maxLength={32}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={!!error}
          aria-describedby="lg-promo-status"
          className={`${inputCls(!!error)} min-w-0 flex-1 uppercase`}
        />
        <button
          type="button"
          onClick={promo.apply}
          disabled={checking || !input.trim()}
          className="min-h-11 shrink-0 rounded-xl border border-teal-700 px-5 text-sm font-bold text-teal-800 hover:bg-teal-50 disabled:opacity-50"
        >
          {checking ? t('orderPromo.checking') : t('orderPromo.apply')}
        </button>
      </div>

      <div id="lg-promo-status" aria-live="polite">
        {error && <p className="mt-1.5 text-xs font-semibold text-red-600">{error}</p>}
        {quote && (
          <p className="mt-1.5 flex items-center justify-between gap-3 text-xs font-bold text-emerald-700">
            <span>{t('orderPromo.applied', { code: quote.code, amount: formatEgp(quote.discount, lang) })}</span>
            <button type="button" onClick={promo.remove} className="shrink-0 font-semibold text-neutral-600 underline">
              {t('orderPromo.remove')}
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
