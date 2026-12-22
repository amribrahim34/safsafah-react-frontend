import { ChevronDown } from 'lucide-react';
import type { ProductFaq as Faq } from '@/types/models/product';
import type { Language } from '@/types/models/common';
import { dirFor } from '@/lib/locale-codes';
import { getFixedT } from '@/lib/i18n-helpers';

interface ProductFaqProps {
  faqs: Faq[];
  lang: Language;
}

/**
 * Questions and answers under the description. Native <details> keeps it a server
 * component: every answer is in the initial HTML and it works before hydration.
 */
export default function ProductFaq({ faqs, lang }: ProductFaqProps) {
  if (faqs.length === 0) return null;
  const t = getFixedT(lang, 'productUi');

  return (
    <section
      className="mx-auto max-w-3xl px-4 py-10 border-t border-neutral-100"
      aria-labelledby="product-faq-heading"
      dir={dirFor(lang === 'ar')}
    >
      <div className="text-center mb-8">
        <h2 id="product-faq-heading" className="text-2xl md:text-3xl font-bold text-neutral-900">
          {t('productFaq.title')}
        </h2>
        <div className="mt-3 mx-auto w-12 h-0.5 bg-teal-600 rounded-full" />
      </div>

      <div className="space-y-3">
        {faqs.map((item, index) => (
          <details
            key={`${index}-${item.question}`}
            open={index === 0}
            className="group rounded-2xl border border-neutral-200 bg-white transition-colors open:border-teal-600 open:bg-teal-50/30"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 [&::-webkit-details-marker]:hidden">
              <h3 className="text-sm md:text-base font-bold text-neutral-900 break-words min-w-0">
                {item.question}
              </h3>
              <ChevronDown
                className="h-5 w-5 shrink-0 text-teal-600 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </summary>
            <p className="px-4 pb-4 text-sm md:text-base leading-relaxed text-neutral-700 whitespace-pre-line break-words">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
