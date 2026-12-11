import type { Language } from '@/types/models/common';
import { dirFor } from '@/lib/locale-codes';
import { getFixedT } from '@/lib/i18n-helpers';

interface ProductDescriptionProps {
  descriptionAr?: string;
  descriptionEn?: string;
  lang: Language;
}

/**
 * ProductDescription
 * Full-width section rendered below the product hero.
 * Supports both plain text and rich HTML (e.g. from a WYSIWYG editor).
 */
export default function ProductDescription({
  descriptionAr,
  descriptionEn,
  lang,
}: ProductDescriptionProps) {
  const t = getFixedT(lang, 'productUi');
  const description = lang === 'ar' ? descriptionAr : descriptionEn;

  if (!description) return null;

  const isRichText = /<[a-z][\s\S]*>/i.test(description);

  return (
    <section className="mx-auto px-4 py-10 border-t border-neutral-100">
      {/* Section heading */}
      <div className="text-center mb-8">
        <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-1">
          {t('productDescription.fullDetails')}
        </p>
        <h2 className="text-3xl font-bold text-neutral-900">
          {t('productDescription.productDescription')}
        </h2>
        <div className="mt-3 mx-auto w-12 h-0.5 bg-teal-600 rounded-full" />
      </div>

      {/* Body */}
      <div className="md:mx-20">
        {isRichText ? (
          <div
            className="prose prose-p:my-0 [&_p:empty]:h-[1.5em]  prose-strong:font-bold prose-strong:text-neutral-900 max-w-none w-full break-words "
            dir={dirFor(lang === 'ar')}
            dangerouslySetInnerHTML={{ __html: description }}
          />
        ) : (
          <p
            className="w-full text-neutral-700 leading-relaxed text-base whitespace-pre-line"
            dir={dirFor(lang === 'ar')}
          >
            {description}
          </p>
        )}
      </div>
    </section>
  );
}
