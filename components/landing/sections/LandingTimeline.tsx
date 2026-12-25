import React from 'react';
import { LandingIcon, type LandingIconName } from '../LandingIcon';
import { pick } from '../pick';
import type { Bilingual, LandingLang } from '../types';

export interface LandingTimelineContent {
  title: Bilingual;
  intro: Bilingual;
  stages: { icon: LandingIconName; period: Bilingual; title: Bilingual; body: Bilingual }[];
  /** When to stop, or to see a doctor instead of waiting. */
  warning: Bilingual;
  /** Where the timing comes from, named so shoppers can check it. */
  source: Bilingual;
}

/** What to expect week by week, so nobody gives up in week one or expects a result overnight. */
export function LandingTimeline({ lang, content }: { lang: LandingLang; content: LandingTimelineContent }) {
  return (
    <section className="bg-stone-50 py-12 sm:py-16" id="what-to-expect-section">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-black text-teal-900 text-balance">{pick(lang, content.title)}</h2>
        <p className="mt-2 text-sm sm:text-base leading-relaxed text-neutral-600">{pick(lang, content.intro)}</p>

        <ol className="mt-6 ms-5 border-s-2 border-teal-200">
          {content.stages.map((stage) => (
            <li key={stage.period.en} className="relative ps-9 pb-7 last:pb-0">
              <span className="absolute -start-[21px] top-0 flex h-10 w-10 items-center justify-center rounded-full bg-teal-700 text-white ring-4 ring-stone-50">
                <LandingIcon name={stage.icon} className="h-5 w-5" />
              </span>
              <span className="block text-sm font-black text-teal-700">{pick(lang, stage.period)}</span>
              <h3 className="mt-0.5 text-base sm:text-lg font-extrabold text-neutral-900">{pick(lang, stage.title)}</h3>
              <p className="mt-1 text-sm sm:text-base leading-relaxed text-neutral-700">{pick(lang, stage.body)}</p>
            </li>
          ))}
        </ol>

        <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm sm:text-base font-semibold leading-relaxed text-amber-950">
          {pick(lang, content.warning)}
        </p>
        <p className="mt-3 text-xs leading-relaxed text-neutral-500">{pick(lang, content.source)}</p>
      </div>
    </section>
  );
}

export default LandingTimeline;
