'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, X } from 'lucide-react';
import { LANDING_ORDER_SECTION_ID } from '@/components/landing/useOrderSectionInView';
import { pick } from '@/components/landing/pick';
import type { LandingLang } from '@/components/landing/types';
import posthog from '@/lib/posthog-client';
import { SHADE_COPY, SHADES, type ShadeId } from '../_data/karseellCopy';

interface ShadeCheckProps {
  lang: LandingLang;
  productId: number;
  orderable: boolean;
}

/** The shopper picks their hair colour and is told honestly whether a violet mask does anything for it. */
export function ShadeCheck({ lang, productId, orderable }: ShadeCheckProps) {
  const [selected, setSelected] = useState<ShadeId | null>(null);
  const shade = SHADES.find((s) => s.id === selected);

  const choose = (id: ShadeId, suits: boolean) => {
    setSelected(id);
    posthog.capture('landing_shade_selected', { shade: id, suits, product_id: productId });
  };

  return (
    <section className="bg-teal-900 text-white py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <fieldset>
          <legend className="text-2xl sm:text-3xl font-black">{pick(lang, SHADE_COPY.title)}</legend>
          <p className="mt-2 text-sm text-teal-200">{pick(lang, SHADE_COPY.prompt)}</p>

          <div className="mt-5 grid grid-cols-3 sm:grid-cols-5 gap-3">
            {SHADES.map((s) => (
              <label key={s.id} className="cursor-pointer text-center">
                <input
                  type="radio"
                  name="hair-shade"
                  value={s.id}
                  checked={selected === s.id}
                  onChange={() => choose(s.id, s.suits)}
                  className="peer sr-only"
                />
                {/* A lock of hair: tall, rounded at the tip. */}
                <span
                  aria-hidden="true"
                  style={{ background: s.swatch }}
                  className="mx-auto block h-24 sm:h-32 w-full max-w-20 rounded-t-lg rounded-b-full border-2 border-transparent transition-transform peer-checked:border-white peer-checked:-translate-y-1 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-white motion-reduce:transition-none"
                />
                <span className="mt-2 block text-xs sm:text-sm font-semibold leading-snug text-teal-100 peer-checked:text-white peer-checked:font-extrabold">
                  {pick(lang, s.label)}
                </span>
              </label>
            ))}
          </div>

          <div aria-live="polite">
            {shade && (
              <div className="mt-6 rounded-2xl bg-white p-4 sm:p-5 text-neutral-900">
                <p className="flex items-start gap-3 text-sm sm:text-base font-bold leading-relaxed">
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      shade.suits ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {shade.suits ? <Check className="h-4 w-4" aria-hidden="true" /> : <X className="h-4 w-4" aria-hidden="true" />}
                  </span>
                  {pick(lang, shade.answer)}
                </p>
                {shade.suits ? (
                  orderable && (
                    <button
                      type="button"
                      onClick={() => document.getElementById(LANDING_ORDER_SECTION_ID)?.scrollIntoView({ behavior: 'smooth' })}
                      className="mt-4 w-full sm:w-auto min-h-11 rounded-xl bg-teal-700 px-8 text-sm font-extrabold text-white hover:bg-teal-800 cursor-pointer"
                    >
                      {pick(lang, SHADE_COPY.order)}
                    </button>
                  )
                ) : (
                  <Link
                    href={`/${lang}/brand/karseell`}
                    className="mt-4 flex sm:inline-flex min-h-11 items-center justify-center rounded-xl border border-teal-700 px-8 text-sm font-extrabold text-teal-800 hover:bg-teal-50"
                  >
                    {pick(lang, SHADE_COPY.others)}
                  </Link>
                )}
              </div>
            )}
          </div>
        </fieldset>

      </div>
    </section>
  );
}
