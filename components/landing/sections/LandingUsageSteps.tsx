import React from 'react';
import { Info } from 'lucide-react';
import { LandingIcon, type LandingIconName } from '../LandingIcon';
import { pick } from '../pick';
import type { Bilingual, LandingLang } from '../types';

export interface LandingUsageContent {
  title: Bilingual;
  steps: { icon?: LandingIconName; title: Bilingual; body: Bilingual }[];
  tipsTitle: Bilingual;
  tips: Bilingual[];
}

/** The routine as a sequence, then the few things worth knowing before the first use. */
export function LandingUsageSteps({ lang, content }: { lang: LandingLang; content: LandingUsageContent }) {
  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-black text-teal-900 text-balance">{pick(lang, content.title)}</h2>

        <ol className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {content.steps.map((step, i) => (
            <li key={step.title.en} className="rounded-2xl bg-white border border-neutral-200 p-3.5 sm:p-4">
              <span className="flex items-center justify-between gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-700 text-sm font-black text-white">
                  {i + 1}
                </span>
                {step.icon && <LandingIcon name={step.icon} className="h-10 w-10 text-teal-700" />}
              </span>
              <span className="mt-3 block text-base font-extrabold text-neutral-900">{pick(lang, step.title)}</span>
              <span className="mt-1 block text-sm leading-relaxed text-neutral-600">{pick(lang, step.body)}</span>
            </li>
          ))}
        </ol>

        <div className="mt-6 rounded-2xl bg-teal-50 border border-teal-200 p-5">
          <h3 className="flex items-center gap-2 text-base font-black text-teal-900">
            <Info className="h-5 w-5" aria-hidden="true" />
            {pick(lang, content.tipsTitle)}
          </h3>
          <ul className="mt-3 space-y-2">
            {content.tips.map((tip) => (
              <li key={tip.en} className="text-sm sm:text-base leading-relaxed text-neutral-800">
                {pick(lang, tip)}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default LandingUsageSteps;
