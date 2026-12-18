import ProductGrid from "@/components/products/ProductGrid";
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
  const products = await getHomeSectionProducts(filters);

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="bg-neutral-50">
      <div className="px-2 sm:px-3 lg:px-4 py-8">
        <SectionHeader
          title={t(titleKey)}
          titleSize="base"
          viewAllHref={getLocalizedPath(viewAllPath, lang)}
          viewAllText={t(viewAllKey)}
          viewAllColor={brand.primary}
        />
        <ProductGrid columnsClassName="grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3" products={products.map(slimProductForListing)} brand={brand} />
      </div>
    </section>
  );
}
