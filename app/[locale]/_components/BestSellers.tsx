import ProductGrid from "@/components/products/ProductGrid";
import SectionHeader from "./SectionHeader";
import { getBestSellersServer } from "@/lib/api/server/home";
import { getLocalizedPath } from '@/lib/localized-path';
import { makeHomeT } from "@/lib/home-t";

interface BestSellersProps {
  brand: {
    primary: string;
    dark: string;
    light: string;
  };
  lang: 'ar' | 'en';
}

export default async function BestSellers({ brand, lang }: BestSellersProps) {
  const t = makeHomeT(lang);
  const products = await getBestSellersServer();

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="bg-neutral-50">
      <div className="mx-auto px-2 sm:px-3 lg:px-4 py-8">
        <SectionHeader title={t('sections.trending')} titleSize="base" viewAllHref={getLocalizedPath('/catalog', lang)} viewAllText={t('sections.viewAll')} viewAllColor={brand.primary} />
        <ProductGrid columnsClassName="grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3" products={products} brand={brand} />
      </div>
    </section>
  );
}
