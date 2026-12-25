import React from 'react';
import { LandingIcon, type LandingIconName } from '../LandingIcon';
import { pick } from '../pick';
import type { Bilingual, LandingLang } from '../types';

export interface LandingHighlightsContent {
  title: Bilingual;
  items: { icon: LandingIconName; label: Bilingual; note: Bilingual }[];
}

/** The product at a glance: a picture and a few words each, for shoppers who will not read. */
export function LandingHighlights({ lang, content }: { lang: LandingLang; content: LandingHighlightsContent }) {
  return (
    <section className="py-10 sm:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <h2 className="text-center text-2xl sm:text-3xl font-black text-teal-900 text-balance">{pick(lang, content.title)}</h2>
        <ul className="mt-7 grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-6">
          {content.items.map((item) => (
            <li key={item.label.en} className="flex flex-col items-center text-center">
              <span className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-teal-50 ring-1 ring-teal-200 text-teal-700">
                <LandingIcon name={item.icon} className="h-8 w-8 sm:h-10 sm:w-10" />
              </span>
              <span className="mt-2.5 text-sm font-extrabold leading-snug text-neutral-900">{pick(lang, item.label)}</span>
              <span className="mt-0.5 text-xs leading-snug text-neutral-500">{pick(lang, item.note)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default LandingHighlights;
