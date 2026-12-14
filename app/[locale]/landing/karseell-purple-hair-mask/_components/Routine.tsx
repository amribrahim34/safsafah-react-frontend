import React from 'react';
import { pick } from '@/components/landing/pick';
import type { LandingLang } from '@/components/landing/types';
import { ROUTINE_COPY } from '../_data/karseellCopy';

interface RoutineProps {
  lang: LandingLang;
  /** Live price of one jar, or 0 when the product is not for sale. */
  price: number;
}

/** How to use it, in the order it happens, then the cautions and how far a jar goes. */
export function Routine({ lang, price }: RoutineProps) {
  const uses = 500 / ROUTINE_COPY.mlPerUse;
  const perUse = Math.round(price / uses);

  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-black text-teal-900">{pick(lang, ROUTINE_COPY.title)}</h2>
        {/* A real sequence, hence the numbers. */}
        <ol className="mt-6 space-y-5">
          {ROUTINE_COPY.steps.map((step, i) => (
            <li key={step.title.en} className="flex gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-700 text-base font-black text-white">
                {i + 1}
              </span>
              <span>
                <span className="block text-base sm:text-lg font-extrabold text-neutral-900">
                  {pick(lang, step.title)}
                </span>
                <span className="block text-sm leading-relaxed text-neutral-600">{pick(lang, step.body)}</span>
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-8 rounded-2xl bg-teal-50 p-5">
          <h3 className="text-base font-black text-teal-900">{pick(lang, ROUTINE_COPY.tipsTitle)}</h3>
          <ul className="mt-2 list-disc space-y-1.5 ps-5 text-sm leading-relaxed text-neutral-700 marker:text-teal-600">
            {ROUTINE_COPY.tips.map((tip) => (
              <li key={tip.en}>{pick(lang, tip)}</li>
            ))}
          </ul>
        </div>

        {price > 0 && (
          <p className="mt-6 text-base font-extrabold leading-relaxed text-teal-900">
            {lang === 'ar'
              ? `لو بتاخدي حوالي ${ROUTINE_COPY.mlPerUse} مل في المرة، العبوة تكفي حوالي ${uses} مرة، يعني حوالي ${perUse} جنيه للمرة. الشعر الطويل بياخد أكتر.`
              : `At about ${ROUTINE_COPY.mlPerUse} ml a time, a jar lasts about ${uses} uses, around ${perUse} EGP each. Long hair takes more.`}
          </p>
        )}
      </div>
    </section>
  );
}
