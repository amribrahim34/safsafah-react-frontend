import Link from 'next/link';
import type { Product } from '@/types/models/product';
import { getFixedT } from '@/lib/i18n-helpers';

interface ProductBadgesProps {
  product: Product;
  lang: string;
}

interface SectionProps {
  label: string;
  children: React.ReactNode;
}

function BadgeSection({ label, children }: SectionProps) {
  return (
    <div className="mt-4">
      <div className="text-xs font-semibold text-neutral-500 mb-2">{label}</div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function resolveItemSlug(
  item: {
    slugAr?: string | null;
    slugEn?: string | null;
    slug_ar?: string | null;
    slug_en?: string | null;
  },
  locale: 'ar' | 'en',
): string | null {
  const arSlug = (item.slugAr ?? item.slug_ar)?.trim() || null;
  const enSlug = (item.slugEn ?? item.slug_en)?.trim() || null;
  return locale === 'en' ? enSlug ?? arSlug : arSlug ?? enSlug;
}

/**
 * ProductBadges
 * Renders optional badge groups beneath the product meta:
 *   1. Active Ingredients        — linked to /[locale]/ingredient/[slug] when indexable
 *   2. Skin (or Hair) Concerns   — linked to /[locale]/concern/[slug] when indexable
 *   3. Skin (or Hair) Types      — tag pills
 *
 * Hair products carry their types and concerns in `hairTypes` / `hairConcerns`; skin and body
 * products in `skinTypes` / `skinConcerns`, which hold skin values only.
 */
export default function ProductBadges({ product, lang }: ProductBadgesProps) {
  const { activeIngredients } = product;
  const isHair = product.productType === 'hair';
  const skinConcerns = isHair ? product.hairConcerns : product.skinConcerns;
  const skinTypes = isHair ? product.hairTypes : product.skinTypes;
  const locale: 'ar' | 'en' = lang === 'en' ? 'en' : 'ar';
  const t = getFixedT(locale, 'productUi');

  const hasActiveIngredients = activeIngredients && activeIngredients.length > 0;
  const hasSkinConcerns = skinConcerns && skinConcerns.length > 0;
  const hasSkinTypes = skinTypes && skinTypes.length > 0;

  if (!hasActiveIngredients && !hasSkinConcerns && !hasSkinTypes) return null;

  return (
    <div>
      {/* Active Ingredients */}
      {hasActiveIngredients && (
        <BadgeSection
          label={t('productBadges.activeIngredients')}
        >
          {activeIngredients!.map((ingredient) => {
            const label = locale === 'ar' ? ingredient.nameAr : ingredient.nameEn;
            const isIndexable =
              (ingredient.isIndexable ?? ingredient.is_indexable) === true;
            const slug = resolveItemSlug(ingredient, locale);

            if (isIndexable && slug) {
              return (
                <Link
                  key={ingredient.id}
                  href={`/${locale}/ingredient/${slug}`}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-[#FAF7F2] text-[#007F75] border border-[#288880]/30 hover:bg-[#007F75] hover:text-white transition-colors"
                >
                  <span aria-hidden="true">🧪</span>
                  {label}
                </Link>
              );
            }

            return (
              <span
                key={ingredient.id}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-neutral-100 text-neutral-700 border border-neutral-200"
              >
                <span aria-hidden="true">🧪</span>
                {label}
              </span>
            );
          })}
        </BadgeSection>
      )}

      {/* Skin Concerns, or Hair Concerns on a hair product */}
      {hasSkinConcerns && (
        <BadgeSection
          label={isHair ? t('productBadges.hairConcerns') : t('productBadges.skinConcerns')}
        >
          {skinConcerns!.map((concern, index) => {
            if (typeof concern === 'string') {
              return (
                <span
                  key={`concern-str-${index}`}
                  className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-neutral-100 text-neutral-700 border border-neutral-200"
                >
                  {concern}
                </span>
              );
            }

            const label =
              (locale === 'ar' ? concern.nameAr : concern.nameEn) ||
              concern.nameEn ||
              concern.nameAr;
            const isIndexable =
              (concern.isIndexable ?? concern.is_indexable) === true;
            const slug = resolveItemSlug(concern, locale);

            if (isIndexable && slug) {
              return (
                <Link
                  key={concern.id}
                  href={`/${locale}/concern/${slug}`}
                  className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#FAF7F2] text-[#007F75] border border-[#8DA78A]/45 hover:bg-[#007F75] hover:text-white transition-colors"
                >
                  {label}
                </Link>
              );
            }

            return (
              <span
                key={concern.id}
                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-neutral-100 text-neutral-700 border border-neutral-200"
              >
                {label}
              </span>
            );
          })}
        </BadgeSection>
      )}

      {/* Skin Types, or Hair Types on a hair product */}
      {hasSkinTypes && (
        <BadgeSection
          label={isHair ? t('productBadges.idealForHair') : t('productBadges.idealFor')}
        >
          {skinTypes!.map((skinType) => (
            <span
              key={skinType.id}
              className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-neutral-100 text-neutral-700 border border-neutral-200"
            >
              {locale === 'ar' ? skinType.nameAr : skinType.nameEn}
            </span>
          ))}
        </BadgeSection>
      )}
    </div>
  );
}
