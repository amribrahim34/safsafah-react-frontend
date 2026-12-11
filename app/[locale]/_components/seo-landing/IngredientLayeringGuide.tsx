import Link from 'next/link';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { resolveSeoLandingSlug } from '@/lib/api/server/seo-landings';
import type {
  SeoLandingAvoidItem,
  SeoLandingPairItem,
} from '@/types/api/seo-landing.types';
import { getFixedT } from '@/lib/i18n-helpers';

interface IngredientLayeringGuideProps {
  pairsWellWith: SeoLandingPairItem[];
  avoidMixingWith: SeoLandingAvoidItem[];
  locale: 'ar' | 'en';
}

export default function IngredientLayeringGuide({
  pairsWellWith,
  avoidMixingWith,
  locale,
}: IngredientLayeringGuideProps) {
  if (pairsWellWith.length === 0 && avoidMixingWith.length === 0) {
    return null;
  }

  const isAr = locale === 'ar';
  const t = getFixedT(locale, 'seoLanding');

  return (
    <section
      className="mt-10"
      aria-labelledby="layering-guide-heading"
    >
      <h2
        id="layering-guide-heading"
        className="text-xl sm:text-2xl font-extrabold text-[#2C2C2C] mb-4"
      >
        {t('ingredientLayeringGuide.ingredientPairingLayeringGuide')}
      </h2>

      <div
        className={`grid grid-cols-1 ${
          pairsWellWith.length > 0 && avoidMixingWith.length > 0 ? 'md:grid-cols-2' : ''
        } gap-4`}
      >
        {/* Pairs Well With */}
        {pairsWellWith.length > 0 && (
          <div className="rounded-2xl border border-[#8DA78A]/45 bg-[#FAF7F2] p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle2 className="h-5 w-5 text-[#007F75]" aria-hidden="true" />
              <h3 className="text-base sm:text-lg font-bold text-[#2C2C2C]">
                {t('ingredientLayeringGuide.pairsWellWith')}
              </h3>
            </div>

            <div className="space-y-3">
              {pairsWellWith.map((item, idx) => {
                const ing = item.ingredient;
                const name = ing
                  ? (isAr ? ing.nameAr : ing.nameEn)?.trim() || ing.nameEn || ing.nameAr
                  : '';
                const reason = (isAr ? item.reasonAr : item.reasonEn)?.trim() || item.reasonEn || item.reasonAr;
                const slug = ing ? resolveSeoLandingSlug(ing, locale) : '';
                const canLink = Boolean(ing?.isIndexable && slug);

                return (
                  <div
                    key={`pair-${item.ingredientId}-${idx}`}
                    className="rounded-xl border border-[#8DA78A]/30 bg-white p-3.5"
                  >
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      {canLink ? (
                        <Link
                          href={`/${locale}/ingredient/${slug}`}
                          className="inline-flex items-center rounded-full bg-[#007F75]/10 px-3 py-1 text-xs font-bold text-[#007F75] hover:bg-[#007F75] hover:text-white transition-colors"
                        >
                          {name}
                        </Link>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-[#8DA78A]/20 px-3 py-1 text-xs font-bold text-[#2C2C2C]">
                          {name}
                        </span>
                      )}
                    </div>
                    {reason && (
                      <p className="text-xs sm:text-sm leading-relaxed text-[#2C2C2C]/80">
                        {reason}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Avoid Mixing With */}
        {avoidMixingWith.length > 0 && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="h-5 w-5 text-amber-700" aria-hidden="true" />
              <h3 className="text-base sm:text-lg font-bold text-[#2C2C2C]">
                {t('ingredientLayeringGuide.avoidMixingWith')}
              </h3>
            </div>

            <div className="space-y-3">
              {avoidMixingWith.map((item, idx) => {
                const name =
                  (isAr ? item.nameAr : item.nameEn)?.trim() ||
                  item.nameEn ||
                  item.nameAr ||
                  (item.ingredient
                    ? isAr
                      ? item.ingredient.nameAr
                      : item.ingredient.nameEn
                    : '');
                const reason = (isAr ? item.reasonAr : item.reasonEn)?.trim() || item.reasonEn || item.reasonAr;

                return (
                  <div
                    key={`avoid-${item.ingredientId ?? name}-${idx}`}
                    className="rounded-xl border border-amber-200/80 bg-white p-3.5"
                  >
                    <div className="mb-1">
                      <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                        {name}
                      </span>
                    </div>
                    {reason && (
                      <p className="text-xs sm:text-sm leading-relaxed text-[#2C2C2C]/80">
                        {reason}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
