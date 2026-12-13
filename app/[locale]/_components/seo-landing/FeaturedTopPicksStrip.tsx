import { Award } from 'lucide-react';
import ProductCard from '@/components/products/ProductCard';
import { toProductCardProps } from '@/components/products/toProductCardProps';
import { BRAND } from '@/content/brand';
import type { SeoLandingFeaturedProduct } from '@/types/api/seo-landing.types';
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

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {topPicks.map(({ badgeAr, badgeEn, product }) => (
          <ProductCard
            key={`top-pick-${product.id}`}
            {...toProductCardProps(product)}
            badge={(isAr ? badgeAr : badgeEn)?.trim() || badgeEn || badgeAr}
            priority
            brand={BRAND}
          />
        ))}
      </div>
    </section>
  );
}
