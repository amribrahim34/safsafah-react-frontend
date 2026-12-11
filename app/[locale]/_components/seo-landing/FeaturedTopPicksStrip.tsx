import Image from 'next/image';
import Link from 'next/link';
import { Award } from 'lucide-react';
import AddToCartButton from '@/components/products/AddToCartButton';
import { BRAND } from '@/content/brand';
import type { SeoLandingFeaturedProduct } from '@/types/api/seo-landing.types';
import { intlLocaleFor } from '@/lib/locale-codes';
import { getFixedT } from '@/lib/i18n-helpers';

interface FeaturedTopPicksStripProps {
  items: SeoLandingFeaturedProduct[];
  locale: 'ar' | 'en';
}

export default function FeaturedTopPicksStrip({
  items,
  locale,
}: FeaturedTopPicksStripProps) {
  const topPicks = items.slice(0, 3);
  if (topPicks.length === 0) return null;

  const isAr = locale === 'ar';
  const t = getFixedT(locale, 'seoLanding');
  const fmt = new Intl.NumberFormat(intlLocaleFor(isAr), {
    style: 'currency',
    currency: 'EGP',
    maximumFractionDigits: 0,
  });

  return (
    <section
      className="mt-5"
      aria-labelledby="editors-top-picks-heading"
    >
      <div className="flex items-center gap-2 mb-3">
        <Award className="h-5 w-5 text-[#007F75]" aria-hidden="true" />
        <h2
          id="editors-top-picks-heading"
          className="text-base sm:text-lg font-extrabold text-[#2C2C2C]"
        >
          {t('featuredTopPicksStrip.editorSTopPicks')}
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {topPicks.map(({ badgeAr, badgeEn, product }) => {
          const badge = (isAr ? badgeAr : badgeEn)?.trim() || badgeEn || badgeAr;
          const productName =
            (isAr ? product.nameAr : product.nameEn)?.trim() ||
            product.nameEn ||
            product.nameAr;
          const brandName =
            (isAr ? product.brand?.nameAr : product.brand?.nameEn)?.trim() ||
            product.brand?.nameEn ||
            product.brand?.nameAr;
          const productSlug =
            (isAr ? product.slugAr : product.slugEn)?.trim() ||
            (isAr ? product.slugEn : product.slugAr)?.trim() ||
            String(product.id);
          const productUrl = `/${locale}/product/${productSlug}`;

          const price = Number(product.finalPrice ?? product.price ?? 0);
          const originalPrice = Number(product.originalPrice ?? product.price ?? price);
          const discountPercentage = Number(product.discountPercentage ?? 0);
          const hasDiscount = discountPercentage > 0 && originalPrice > price;

          return (
            <article
              key={`top-pick-${product.id}`}
              className="relative flex items-center gap-3 rounded-2xl border border-[#288880]/25 bg-[#FAF7F2] p-3 shadow-xs transition-shadow hover:shadow-md"
            >
              <Link
                href={productUrl}
                className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-white"
              >
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={productName}
                    fill
                    sizes="80px"
                    priority
                    className="object-contain p-1"
                  />
                ) : null}
              </Link>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  {badge && (
                    <span className="inline-flex items-center rounded-full bg-[#007F75] px-2 py-0.5 text-[11px] font-bold text-white">
                      {badge}
                    </span>
                  )}
                  {hasDiscount && (
                    <span className="inline-flex items-center rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      -{discountPercentage}%
                    </span>
                  )}
                </div>

                {brandName && (
                  <div className="truncate text-[11px] font-bold text-[#288880]">
                    {brandName}
                  </div>
                )}

                <Link
                  href={productUrl}
                  className="block truncate text-sm font-bold text-[#2C2C2C] hover:text-[#007F75]"
                  title={productName}
                >
                  {productName}
                </Link>

                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-sm font-extrabold text-[#2C2C2C]">
                      {fmt.format(price)}
                    </span>
                    {hasDiscount && (
                      <span className="text-xs text-neutral-400 line-through">
                        {fmt.format(originalPrice)}
                      </span>
                    )}
                  </div>

                  <AddToCartButton
                    variant="card"
                    productId={product.id}
                    product={product}
                    brand={BRAND}
                    lang={locale}
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
