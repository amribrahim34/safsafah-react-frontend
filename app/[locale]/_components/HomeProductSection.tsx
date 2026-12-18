import ProductSlider from "@/components/products/ProductSlider";
import SectionHeader from "./SectionHeader";
import { getHomeSectionProducts } from "@/lib/api/server/home";
import type { HomeQueryFilters } from "@/lib/home-links";
import { getLocalizedPath } from '@/lib/localized-path';
import { makeHomeT } from "@/lib/home-t";
import { slimProductForListing } from "@/lib/slim-product";

interface HomeProductSectionProps {
  titleKey: string;
  viewAllKey: string;
  filters: HomeQueryFilters;
  viewAllPath: string;
  lang: 'ar' | 'en';
  brand: {
    primary: string;
    dark: string;
    light: string;
  };
}

/** Server component: the products are in the HTML Google receives, not fetched after load. */
export default async function HomeProductSection({ titleKey, viewAllKey, filters, viewAllPath, lang, brand }: HomeProductSectionProps) {
  const t = makeHomeT(lang);
  const products = await getHomeSectionProducts(filters, 6);

  if (products.length === 0) {
    return null;
  }

  const title = t(titleKey);

  return (
    <section className="bg-neutral-50">
      <div className="px-2 sm:px-3 lg:px-4 py-8">
        <SectionHeader
          title={title}
          titleSize="base"
          viewAllHref={getLocalizedPath(viewAllPath, lang)}
          viewAllText={t(viewAllKey)}
          viewAllColor={brand.primary}
        />
        <ProductSlider
          products={products.map(slimProductForListing)}
          brand={brand}
          lang={lang}
          label={title}
        />
      </div>
    </section>
  );
}
