import React from 'react';
import Image from 'next/image';
import { pick } from '@/components/landing/pick';
import type { LandingLang } from '@/components/landing/types';
import { FINAL_COPY } from '../_data/karseellCopy';
import { OrderButton } from './OrderButton';

/** The last word after the questions: the jar and one button. */
export function FinalCta({ lang, image }: { lang: LandingLang; image: { src: string; altAr: string; altEn: string } }) {
  return (
    <section className="bg-teal-900 py-12 sm:py-16 text-center text-white">
      <div className="max-w-xl mx-auto px-4">
        <Image
          src={image.src}
          alt={lang === 'ar' ? image.altAr : image.altEn}
          width={160}
          height={160}
          className="mx-auto rounded-3xl bg-white"
        />
        <h2 className="mt-5 text-2xl sm:text-3xl font-black">{pick(lang, FINAL_COPY.title)}</h2>
        <p className="mt-2 text-sm text-teal-100">{pick(lang, FINAL_COPY.body)}</p>
        <div className="mt-6">
          <OrderButton lang={lang} onDark />
        </div>
      </div>
    </section>
  );
}
