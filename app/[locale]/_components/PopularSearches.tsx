import ProductGrid from "@/components/products/ProductGrid";
import SectionHeader from "./SectionHeader";
import { getHomeProductsByIds } from "@/lib/api/server/home";
import { makeHomeT } from "@/lib/home-t";
import { slimProductForListing } from "@/lib/slim-product";

/**
 * The products shoppers reach from Google most often: the top product pages by clicks, then
 * impressions, in Search Console for September to December 2026. The API has no such ranking,
 * so refresh this list from Search Console now and then. More than 8 are listed as spares for
 * products that go out of stock.
 */
const POPULAR_PRODUCT_IDS = [236, 251, 177, 296, 228, 79, 196, 232, 348, 273, 561] as const;

export default async function PopularSearches({ lang, brand }: {
  lang: 'ar' | 'en';
  brand: { primary: string; dark: string; light: string };
}) {
  const t = makeHomeT(lang);
  const available = await getHomeProductsByIds(POPULAR_PRODUCT_IDS);
  // Full rows only: the grid is 2 columns on phones and 4 on wider screens.
  const products = available.slice(0, available.length >= 8 ? 8 : 4);

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="bg-neutral-50">
      <div className="px-2 sm:px-3 lg:px-4 py-8">
        <SectionHeader title={t('homeSections.popular.title')} titleSize="base" />
        <ProductGrid columnsClassName="grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3" products={products.map(slimProductForListing)} brand={brand} />
      </div>
    </section>
  );
}
