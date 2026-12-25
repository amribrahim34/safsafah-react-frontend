import React from 'react';
import { Check, Minus } from 'lucide-react';
import { LandingIcon, type LandingIconName } from '../LandingIcon';
import { pick } from '../pick';
import type { Bilingual, LandingLang } from '../types';

export interface LandingFitCheckContent {
  title: Bilingual;
  goodTitle: Bilingual;
  good: (Bilingual & { icon?: LandingIconName })[];
  badTitle: Bilingual;
  bad: (Bilingual & { icon?: LandingIconName })[];
}

/**
 * Who the product is for and who should look elsewhere. Saying "not for you" out loud is what
 * makes the "for you" half believable, and it keeps returns down.
 */
export function LandingFitCheck({ lang, content }: { lang: LandingLang; content: LandingFitCheckContent }) {
  const column = (title: Bilingual, items: LandingFitCheckContent['good'], good: boolean) => {
    const Icon = good ? Check : Minus;
    return (
      <div className={`rounded-3xl p-5 sm:p-6 ${good ? 'bg-teal-50 border border-teal-200' : 'bg-stone-50 border border-neutral-200'}`}>
        <h3 className={`text-lg font-black ${good ? 'text-teal-900' : 'text-neutral-800'}`}>{pick(lang, title)}</h3>
        <ul className="mt-3 space-y-3">
          {items.map((item) => (
            <li key={item.en} className={`flex gap-3 ${item.icon ? 'items-center' : 'items-start'} text-sm sm:text-base font-semibold leading-relaxed text-neutral-800`}>
              {item.icon ? (
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white ${good ? 'text-teal-700' : 'text-neutral-500'}`}>
                  <LandingIcon name={item.icon} className="h-5 w-5" />
                </span>
              ) : (
                <Icon className={`mt-1 h-4 w-4 shrink-0 ${good ? 'text-teal-700' : 'text-neutral-500'}`} aria-hidden="true" />
              )}
              {pick(lang, item)}
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-black text-teal-900 text-balance">{pick(lang, content.title)}</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {column(content.goodTitle, content.good, true)}
          {column(content.badTitle, content.bad, false)}
        </div>
      </div>
    </section>
  );
}

export default LandingFitCheck;
