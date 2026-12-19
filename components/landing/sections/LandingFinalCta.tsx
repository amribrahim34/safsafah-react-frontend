'use client';

import React from 'react';
import Image from 'next/image';
import { pick } from '../pick';
import type { Bilingual, LandingLang } from '../types';
import { LANDING_ORDER_SECTION_ID } from '../useOrderSectionInView';

interface LandingFinalCtaProps {
  lang: LandingLang;
  image: { src: string; altAr: string; altEn: string };
  title: Bilingual;
  body: Bilingual;
}

const ORDER_NOW: Bilingual = { ar: 'اطلبي دلوقتي، الدفع عند الاستلام', en: 'Order now, pay on delivery' };

/** The last word after the questions: the product and one button back up to the order form. */
export function LandingFinalCta({ lang, image, title, body }: LandingFinalCtaProps) {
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
        <h2 className="mt-5 text-2xl sm:text-3xl font-black text-balance">{pick(lang, title)}</h2>
        <p className="mt-2 text-sm text-teal-100">{pick(lang, body)}</p>
        <button
          type="button"
          onClick={() => document.getElementById(LANDING_ORDER_SECTION_ID)?.scrollIntoView({ behavior: 'smooth' })}
          className="mt-6 w-full sm:w-auto min-h-13 rounded-xl bg-white px-8 py-3.5 text-base font-extrabold text-teal-900 transition hover:bg-teal-50 active:scale-[0.99] cursor-pointer"
        >
          {pick(lang, ORDER_NOW)}
        </button>
      </div>
    </section>
  );
}

export default LandingFinalCta;
