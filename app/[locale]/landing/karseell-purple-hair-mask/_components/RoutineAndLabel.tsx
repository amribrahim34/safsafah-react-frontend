import React from 'react';
import Image from 'next/image';
import { Check } from 'lucide-react';
import { pick } from '@/components/landing/pick';
import type { LandingGalleryImage, LandingLang } from '@/components/landing/types';
import { ROUTINE_COPY } from '../_data/karseellCopy';

/** The four steps of using the mask, then the claims printed on the jar next to a close-up of them. */
export function RoutineAndLabel({ lang, labelImage }: { lang: LandingLang; labelImage: LandingGalleryImage }) {
  return (
    <>
      <section className="py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-black text-teal-900">{pick(lang, ROUTINE_COPY.title)}</h2>
          <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ROUTINE_COPY.steps.map((step, i) => (
              <li key={step.title.en} className="flex gap-3 lg:block lg:border-t-2 lg:border-teal-200 lg:pt-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-black text-white">
                  {i + 1}
                </span>
                <div className="lg:mt-3">
                  <h3 className="font-extrabold text-neutral-900">{pick(lang, step.title)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-neutral-600">{pick(lang, step.body)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-teal-50 py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid items-center gap-8 md:grid-cols-2">
          <div className="relative aspect-square w-full max-w-md mx-auto overflow-hidden rounded-2xl bg-white">
            <Image
              src={labelImage.src}
              alt={lang === 'ar' ? labelImage.altAr : labelImage.altEn}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 448px"
            />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-teal-900">{pick(lang, ROUTINE_COPY.labelTitle)}</h2>
            <ul className="mt-5 space-y-3">
              {ROUTINE_COPY.labelFacts.map((fact) => (
                <li key={fact.en} className="flex items-start gap-3 text-sm sm:text-base leading-relaxed text-neutral-800">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                  {pick(lang, fact)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
