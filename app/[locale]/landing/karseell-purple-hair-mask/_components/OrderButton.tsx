'use client';

import React from 'react';
import { LANDING_ORDER_SECTION_ID } from '@/components/landing/useOrderSectionInView';
import { pick } from '@/components/landing/pick';
import type { LandingLang } from '@/components/landing/types';
import { ORDER_NOW } from '../_data/karseellCopy';

/** Takes the shopper to the order form from further down or up the page. */
export function OrderButton({ lang, onDark = false }: { lang: LandingLang; onDark?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => document.getElementById(LANDING_ORDER_SECTION_ID)?.scrollIntoView({ behavior: 'smooth' })}
      className={`w-full sm:w-auto min-h-13 rounded-xl px-8 py-3.5 text-base font-extrabold transition active:scale-[0.99] cursor-pointer ${
        onDark ? 'bg-white text-teal-900 hover:bg-teal-50' : 'bg-teal-700 text-white hover:bg-teal-800'
      }`}
    >
      {pick(lang, ORDER_NOW)}
    </button>
  );
}
