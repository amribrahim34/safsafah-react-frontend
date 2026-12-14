import React from 'react';
import { Droplets, Flame, RefreshCw, Sun } from 'lucide-react';
import { pick } from '@/components/landing/pick';
import type { LandingLang } from '@/components/landing/types';
import { WHY_COPY } from '../_data/karseellCopy';

const ICONS = { water: Droplets, sun: Sun, heat: Flame, fade: RefreshCw } as Record<string, typeof Sun>;

/** Names the shopper's problem, on the brassy colour itself, and ends where violet takes over. */
export function WhyYellow({ lang }: { lang: LandingLang }) {
  return (
    <section className="bg-[#fbf2da] py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-black text-teal-900">{pick(lang, WHY_COPY.title)}</h2>
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-neutral-800">{pick(lang, WHY_COPY.lede)}</p>

        <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
          {WHY_COPY.causes.map((cause) => {
            const Icon = ICONS[cause.id];
            return (
              <li key={cause.id} className="flex gap-3 border-t border-[#e6d3a3] py-4">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#8a620b]" aria-hidden="true" />
                <span>
                  <span className="block text-base font-extrabold text-neutral-900">{pick(lang, cause.title)}</span>
                  <span className="block text-sm leading-relaxed text-neutral-700">{pick(lang, cause.body)}</span>
                </span>
              </li>
            );
          })}
        </ul>

        <div className="mt-6">
          <div
            aria-hidden="true"
            className="h-4 rounded-full bg-linear-to-r rtl:bg-linear-to-l from-[#d9a93b] via-[#e9dcc0] to-teal-700"
          />
          <div className="mt-1.5 flex justify-between text-xs font-bold text-neutral-700">
            <span>{pick(lang, WHY_COPY.from)}</span>
            <span>{pick(lang, WHY_COPY.to)}</span>
          </div>
        </div>

        <p className="mt-5 text-base sm:text-lg font-extrabold leading-relaxed text-teal-900">
          {pick(lang, WHY_COPY.answer)}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-neutral-600">
          {pick(lang, WHY_COPY.illustration)} {pick(lang, WHY_COPY.source)}.
        </p>
      </div>
    </section>
  );
}
