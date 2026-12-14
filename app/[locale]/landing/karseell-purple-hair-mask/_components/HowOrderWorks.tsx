import React from 'react';
import { RotateCcw } from 'lucide-react';
import { pick } from '@/components/landing/pick';
import type { LandingLang } from '@/components/landing/types';
import { STEPS_COPY } from '../_data/karseellCopy';

/** What happens after the button, for a shopper who has not ordered from the store before. */
export function HowOrderWorks({ lang }: { lang: LandingLang }) {
  return (
    <section className="bg-teal-50 py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-black text-teal-900">{pick(lang, STEPS_COPY.title)}</h2>
        <ol className="mt-6 grid gap-5 md:grid-cols-3">
          {STEPS_COPY.steps.map((step, i) => (
            <li key={step.title.en} className="border-t-4 border-teal-700 pt-3">
              <span className="block text-base font-extrabold text-neutral-900">
                {i + 1}. {pick(lang, step.title)}
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-neutral-600">{pick(lang, step.body)}</span>
            </li>
          ))}
        </ol>
        <p className="mt-6 flex items-start gap-3 text-sm sm:text-base font-bold leading-relaxed text-teal-900">
          <RotateCcw className="mt-1 h-5 w-5 shrink-0" aria-hidden="true" />
          {pick(lang, STEPS_COPY.returns)}
        </p>
      </div>
    </section>
  );
}
