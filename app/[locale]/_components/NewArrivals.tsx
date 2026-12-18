import ProductSlider from "@/components/products/ProductSlider";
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

  const title = t('newArrivals.title');

  return (
    <section className="bg-neutral-50">
      <div className="px-2 sm:px-3 lg:px-4 py-8">
        <SectionHeader title={title} titleSize="base" viewAllHref={getLocalizedPath('/catalog', lang)} viewAllText={t('newArrivals.viewAll')} viewAllColor={brand.primary} />
        <ProductSlider products={products} brand={brand} lang={lang} label={title} />
      </div>
    </section>
  );
}
