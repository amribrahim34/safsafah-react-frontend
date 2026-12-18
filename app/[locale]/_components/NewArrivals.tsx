import ProductGrid from "@/components/products/ProductGrid";
import SectionHeader from "./SectionHeader";
import { getNewArrivalsServer } from "@/lib/api/server/home";
import { getLocalizedPath } from '@/lib/localized-path';
import { makeHomeT } from "@/lib/home-t";

interface NewArrivalsProps {
  brand: {
    primary: string;
    dark: string;
    light: string;
  };
  lang: 'ar' | 'en';
}

export default async function NewArrivals({ brand, lang }: NewArrivalsProps) {
  const t = makeHomeT(lang);
  const products = await getNewArrivalsServer();

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="bg-neutral-50">
      <div className="px-2 sm:px-3 lg:px-4 py-8">
        <SectionHeader title={t('newArrivals.title')} titleSize="base" viewAllHref={getLocalizedPath('/catalog', lang)} viewAllText={t('newArrivals.viewAll')} viewAllColor={brand.primary} />
        <ProductGrid columnsClassName="grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3" products={products} brand={brand} />
      </div>
    </section>
  );
}
