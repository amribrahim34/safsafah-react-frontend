import ProductSlider from "@/components/products/ProductSlider";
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

  const title = t('sections.trending');

  return (
    <section className="bg-neutral-50">
      <div className="mx-auto px-2 sm:px-3 lg:px-4 py-8">
        <SectionHeader title={title} titleSize="base" viewAllHref={getLocalizedPath('/catalog', lang)} viewAllText={t('sections.viewAll')} viewAllColor={brand.primary} />
        <ProductSlider products={products} brand={brand} lang={lang} label={title} />
      </div>
    </section>
  );
}
