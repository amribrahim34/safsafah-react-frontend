'use client';

import React from "react";
import { useLocale } from "@/lib/locale-navigation";
import { getFixedT } from "@/lib/i18n-helpers";

interface PromoCodeProps {
  brand: { primary: string };
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  onApply?: () => void;
  /** Result of the last attempt, shown under the field so a failure is never silent. */
  status?: { tone: 'error' | 'success' | 'info'; text: string } | null;
  /** Extra content under the status (for example the sign-in / sign-up links). */
  children?: React.ReactNode;
}

export default function PromoCode({ brand, value, onChange, hint, onApply, status, children }: PromoCodeProps) {
  const lang = useLocale();
  const t = getFixedT(lang, 'cart');

  return (
    <div className="rounded-2xl border border-neutral-200 p-3 bg-white">
      <div className="text-sm font-semibold mb-2">{t('promo_code')}</div>
      <div className="flex gap-2">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 min-w-0 rounded-2xl border border-neutral-300 px-3 py-2 min-h-11 uppercase placeholder:normal-case"
          placeholder={hint}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          aria-label={t('promo_code')}
          aria-invalid={status?.tone === 'error'}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && onApply) onApply();
          }}
        />
        <button
          className="px-4 py-2 min-h-11 rounded-2xl text-white font-semibold disabled:opacity-50"
          style={{ background: brand.primary }}
          type="button"
          onClick={onApply}
          disabled={!value.trim()}
        >
          {t('apply')}
        </button>
      </div>
      {status && (
        <div
          role={status.tone === 'error' ? 'alert' : 'status'}
          className={`mt-2 rounded-xl px-3 py-2 text-sm ${
            status.tone === 'error'
              ? 'bg-red-50 text-red-700'
              : status.tone === 'success'
                ? 'bg-emerald-50 text-emerald-800'
                : 'bg-amber-50 text-amber-900'
          }`}
        >
          {status.text}
          {children}
        </div>
      )}
      <div className="text-xs text-neutral-500 mt-1">{t('one_coupon')}</div>
    </div>
  );
}
