import Link from "next/link";
import ProductSlider from "@/components/products/ProductSlider";
import { getSimilarProductsServer } from "@/lib/api/server/product";
import { getFixedT } from "@/lib/i18n-helpers";
import { slimProductForListing } from "@/lib/slim-product";
import type { Language } from "@/types/models/common";
import type { BrandColors } from "../types";

interface SimilarProductsProps {
  productId: number;
  brand: BrandColors;
  lang: Language;
}

const SHOWN = 10;

/**
 * "Similar products" carousel under a product page. Streams in after the page (the page wraps it
 * in Suspense) and renders nothing when the backend has no matches or fails.
 */
export default async function SimilarProducts({ productId, brand, lang }: SimilarProductsProps) {
  const similar = await getSimilarProductsServer(productId, SHOWN);
  if (similar.length === 0) return null;

  const t = getFixedT(lang, "common");
  const title = t("productPage.similarProducts");

  return (
    <section
      aria-labelledby="similar-products-heading"
      className="border-t border-neutral-200/70 bg-neutral-50"
    >
      <div className="mx-auto max-w-7xl px-2 sm:px-3 lg:px-4 py-8">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="similar-products-heading" className="text-base md:text-2xl font-extrabold">
            {title}
          </h2>
          <Link
            href={`/${lang}/catalog`}
            className="shrink-0 text-sm sm:text-base font-semibold hover:opacity-80 transition-opacity"
            style={{ color: brand.primary }}
          >
            {t("productPage.similarViewAll")}
          </Link>
        </div>
        <ProductSlider
          products={similar.map(slimProductForListing)}
          brand={brand}
          lang={lang}
          label={title}
        />
      </div>
    </section>
  );
}
