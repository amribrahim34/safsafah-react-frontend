'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { stripHtmlAndDecodeEntities } from '@/lib/seo';
import type { NormalizedSeoFaq } from '@/types/api/seo-landing.types';
import { getFixedT } from '@/lib/i18n-helpers';

interface SeoLandingFaqProps {
  faqs: NormalizedSeoFaq[];
  locale: 'ar' | 'en';
}

export default function SeoLandingFaq({ faqs, locale }: SeoLandingFaqProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  if (faqs.length === 0) return null;
  const t = getFixedT(locale, 'seoLanding');

  return (
    <section
      className="mt-10 border-t border-neutral-200 pt-8"
      aria-labelledby="seo-landing-faq-heading"
    >
      <h2
        id="seo-landing-faq-heading"
        className="text-xl sm:text-2xl font-extrabold text-[#2C2C2C] mb-4"
      >
        {t('seoLandingFaq.frequentlyAskedQuestions')}
      </h2>

      <div className="space-y-3">
        {faqs.map((item, idx) => {
          const isOpen = openIndex === idx;
          const panelId = `seo-faq-panel-${idx}`;
          const buttonId = `seo-faq-button-${idx}`;

          return (
            <div
              key={`${idx}-${item.question}`}
              className={`rounded-2xl border bg-white transition-colors ${
                isOpen ? 'border-[#007F75] shadow-xs' : 'border-neutral-200'
              }`}
            >
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-start font-bold text-[#2C2C2C]"
                >
                  <span className="text-sm sm:text-base">
                    {stripHtmlAndDecodeEntities(item.question)}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 flex-shrink-0 text-[#007F75] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </h3>

              {/* Keep answer rendered in initial SSR HTML for search crawlers */}
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                hidden={!isOpen}
                className="px-4 pb-4 text-sm leading-relaxed text-[#2C2C2C]/80"
              >
                {stripHtmlAndDecodeEntities(item.answer)}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
