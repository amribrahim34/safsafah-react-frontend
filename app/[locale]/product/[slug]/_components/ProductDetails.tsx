import ProductBadges from "./ProductBadges";
import type { Product } from "@/types/models/product";
import { getFixedT } from "@/lib/i18n-helpers";

/** Stock, codes and ingredient / concern chips. Sits under the buy buttons. */
export default function ProductDetails({ product, lang }: { product: Product; lang: string }) {
  const t = getFixedT(lang, 'productUi');
  const sku = product.sku?.trim();
  const gtin = product.gtin?.trim();

  return (
    <div className="mt-4">
      {product.inStock !== undefined && (
        <div
          className={`mt-2 inline-flex items-center gap-1.5 text-sm font-semibold ${
            product.inStock ? "text-[#288880]" : "text-neutral-500"
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${product.inStock ? "bg-[#8DA78A]" : "bg-neutral-400"}`}
          />
          {product.inStock ? t('productMeta.inStock') : t('productMeta.outOfStock')}
        </div>
      )}

      {product.stock != null && (
        <div className="mt-1 text-sm">
          {lang === "ar"
            ? `المتاح بالمخزون: ${product.stock}`
            : `Only ${product.stock} left in stock!`}
        </div>
      )}

      {sku && (
        <div className="mt-2 text-xs text-neutral-500">
          {t('productMeta.sku')}{sku}
        </div>
      )}

      {gtin && (
        <div className={`${sku ? "mt-1" : "mt-2"} text-xs text-neutral-500`}>
          {t('productMeta.gtin')}{gtin}
        </div>
      )}

      <ProductBadges product={product} lang={lang} />
    </div>
  );
}
