import React from 'react';
import Image from 'next/image';
import { pick } from '../pick';
import type { Bilingual, LandingLang } from '../types';

export interface LandingBeforeAfterContent {
  title: Bilingual;
  image: { src: string; width: number; height: number; alt: Bilingual };
  /** What the pictures show, in one line. */
  summary: Bilingual;
  /** Who tested, when, and the limits. Always shown with the pictures. */
  source: Bilingual;
}

/** A before and after from a real, named test of this product. Never a stock or borrowed pair. */
export function LandingBeforeAfter({ lang, content }: { lang: LandingLang; content: LandingBeforeAfterContent }) {
  const { image } = content;
  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <h2 className="text-center text-2xl sm:text-3xl font-black text-teal-900 text-balance">{pick(lang, content.title)}</h2>
        <figure className="mt-6">
          <Image
            src={image.src}
            alt={pick(lang, image.alt)}
            width={image.width}
            height={image.height}
            sizes="(max-width: 768px) 100vw, 720px"
            className="h-auto w-full rounded-3xl border border-neutral-200"
          />
          <figcaption className="mt-4 text-center">
            <span className="block text-base sm:text-lg font-extrabold text-neutral-900">{pick(lang, content.summary)}</span>
            <span className="mt-2 block text-xs leading-relaxed text-neutral-500">{pick(lang, content.source)}</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export default LandingBeforeAfter;
