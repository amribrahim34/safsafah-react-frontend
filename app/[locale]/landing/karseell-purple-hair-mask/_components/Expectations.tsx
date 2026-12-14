import React from 'react';
import { Check, X } from 'lucide-react';
import { pick } from '@/components/landing/pick';
import type { Bilingual, LandingLang } from '@/components/landing/types';
import { EXPECT_COPY } from '../_data/karseellCopy';

/** Says plainly what the mask will not do, so nobody orders it expecting a dye. */
export function Expectations({ lang }: { lang: LandingLang }) {
  const column = (title: Bilingual, items: Bilingual[], does: boolean) => {
    const Icon = does ? Check : X;
    return (
      <div className={`rounded-3xl p-5 sm:p-6 ${does ? 'bg-white' : 'border border-white/25'}`}>
        <h3 className={`text-lg font-black ${does ? 'text-teal-900' : 'text-white'}`}>{pick(lang, title)}</h3>
        <ul className="mt-3 space-y-3">
          {items.map((item) => (
            <li
              key={item.en}
              className={`flex items-start gap-3 text-sm sm:text-base font-semibold leading-relaxed ${
                does ? 'text-neutral-800' : 'text-teal-100'
              }`}
            >
              <Icon className={`mt-1 h-4 w-4 shrink-0 ${does ? 'text-emerald-700' : 'text-amber-300'}`} aria-hidden="true" />
              {pick(lang, item)}
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <section className="bg-teal-800 py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-black text-white">{pick(lang, EXPECT_COPY.title)}</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {column(EXPECT_COPY.doesTitle, EXPECT_COPY.does, true)}
          {column(EXPECT_COPY.doesNotTitle, EXPECT_COPY.doesNot, false)}
        </div>
      </div>
    </section>
  );
}
