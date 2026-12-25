import React from 'react';
import { LandingIcon, type LandingIconName } from '../LandingIcon';
import { pick } from '../pick';
import type { Bilingual, LandingLang } from '../types';

export interface LandingIngredientItem {
  /** INCI or common name. Usually the same in both languages. */
  icon?: LandingIconName;
  name: Bilingual;
  role: Bilingual;
  body: Bilingual;
}

export interface LandingIngredientsContent {
  title: Bilingual;
  intro: Bilingual;
  items: LandingIngredientItem[];
  /** The complete list, kept collapsed so it is there for whoever wants to check. */
  fullList?: { summary: Bilingual; text: string; source: Bilingual };
}

/** What is in the bottle and what each key ingredient is there for. */
export function LandingIngredientsPanel({ lang, content }: { lang: LandingLang; content: LandingIngredientsContent }) {
  return (
    <section className="bg-teal-50 py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-black text-teal-900 text-balance">{pick(lang, content.title)}</h2>
        <p className="mt-2 max-w-2xl text-sm sm:text-base leading-relaxed text-neutral-700">{pick(lang, content.intro)}</p>

        <dl className="mt-7 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {content.items.map((item) => (
            <div key={item.name.en} className="flex gap-3 border-t-2 border-teal-700 pt-3">
              {item.icon && (
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-teal-700">
                  <LandingIcon name={item.icon} className="h-6 w-6" />
                </span>
              )}
              <div>
              <dt className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-base font-extrabold text-neutral-900" dir="ltr">
                  {item.name.en}
                </span>
                <span className="text-sm font-bold text-teal-800">{pick(lang, item.role)}</span>
              </dt>
              <dd className="mt-1 text-sm leading-relaxed text-neutral-600">{pick(lang, item.body)}</dd>
              </div>
            </div>
          ))}
        </dl>

        {content.fullList && (
          <details className="mt-7 rounded-2xl bg-white border border-teal-200 px-4 py-3 group">
            <summary className="flex min-h-11 cursor-pointer items-center text-sm font-extrabold text-teal-900">
              {pick(lang, content.fullList.summary)}
            </summary>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-neutral-700" dir="ltr">
              {content.fullList.text}
            </p>
            <p className="mt-2 text-xs text-neutral-500">{pick(lang, content.fullList.source)}</p>
          </details>
        )}
      </div>
    </section>
  );
}

export default LandingIngredientsPanel;
