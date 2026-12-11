'use client';

import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { LandingSectionHeader } from './LandingSectionHeader';
import type { Bilingual, LandingFaqItem, LandingLang } from '../types';

interface LandingFaqProps {
  faqs: LandingFaqItem[];
  lang: LandingLang;
  title: Bilingual;
  eyebrow?: Bilingual;
  /** Start with the first question expanded. */
  openFirst?: boolean;
}

const DEFAULT_EYEBROW: Bilingual = { ar: 'الأسئلة الشائعة', en: 'Frequently Asked Questions' };

/** Accordion of frequently asked questions. */
export function LandingFaq({
  faqs,
  lang,
  title,
  eyebrow = DEFAULT_EYEBROW,
  openFirst = false,
}: LandingFaqProps) {
  const [openId, setOpenId] = useState<string | null>(openFirst ? (faqs[0]?.id ?? null) : null);
  const isAr = lang === 'ar';

  return (
    <section className="py-14 bg-stone-50/60 border-t border-neutral-100" id="faqs-section">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <LandingSectionHeader lang={lang} eyebrow={eyebrow} title={title} />

        <div className="space-y-3">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className="bg-white rounded-2xl border border-neutral-200/80 shadow-xs overflow-hidden transition-all duration-200"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  className="w-full py-4 px-5 text-start flex items-center justify-between gap-4 font-bold text-neutral-900 text-sm sm:text-base hover:text-teal-700 transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <HelpCircle className="w-4 h-4 text-teal-600 flex-shrink-0" />
                    <span>{isAr ? faq.questionAr : faq.questionEn}</span>
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-neutral-400 flex-shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180 text-teal-600' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-neutral-600 leading-relaxed border-t border-neutral-100">
                    {isAr ? faq.answerAr : faq.answerEn}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default LandingFaq;
