import Link from "next/link";
import Stars from "@/components/ui/Stars";
import ShareButtons from "@/components/share/ShareButtons";
import ProductBadges from "./ProductBadges";
import ShowReviewsButton from "./ShowReviewsButton";
import type { Product } from '@/types/models/product';
import type { BrandColors, LocalReview } from '../types';
import { intlLocaleFor } from '@/lib/locale-codes';
import { getFixedT } from '@/lib/i18n-helpers';
import { localizedName } from '@/lib/localized-name';

interface ProductMetaProps {
  product: Product;
  brand: BrandColors;
  lang: string;
  reviews?: LocalReview[];
}

export default function ProductMeta({ product, brand, lang, reviews = [] }: ProductMetaProps) {
  const t = getFixedT(lang, 'productUi');
  const title     = lang === "ar" ? product.nameAr     : product.nameEn;
  const brandName = product.brand ? localizedName(product.brand, lang) : '';
  const price     = typeof product.price === "number" ? product.price : 0;
  const finalPrice = typeof product.finalPrice === "number" ? product.finalPrice : price;
  const originalPrice = typeof product.originalPrice === "number" ? product.originalPrice : price;
  const discountPercentage = product.discountPercentage ?? 0;
  const hasDiscount = discountPercentage > 0;
  const ratedReviews = (reviews.length ? reviews : (product.reviews ?? [])).filter(
    (r) => typeof r.rating === "number" && r.rating > 0
  );
  const reviewCount = Number(product.ratingCount ?? 0) || ratedReviews.length;
  const rating =
    Number(product.averageRating ?? 0) ||
    (ratedReviews.length
      ? ratedReviews.reduce((sum, r) => sum + r.rating, 0) / ratedReviews.length
      : 0);
  const hasReviews =
    Number.isFinite(reviewCount) &&
    reviewCount > 0 &&
    Number.isFinite(rating) &&
    rating > 0;
  const sku = product.sku?.trim();
  const gtin = product.gtin?.trim();

  const priceFmt = new Intl.NumberFormat(
    intlLocaleFor(lang === "ar"),
    { style: "currency", currency: "EGP", maximumFractionDigits: 0 }
  ).format;

  return (
    <div>
      {brandName && (
        product.brand?.slug ? (
          <Link
            href={`/${lang === "en" ? "en" : "ar"}/brand/${product.brand.slug}`}
            className="inline-block text-sm font-bold mb-1 hover:underline"
            style={{ color: brand?.primary }}
          >
            {brandName}
          </Link>
        ) : (
          <div className="text-sm font-bold mb-1" style={{ color: brand?.primary }}>
            {brandName}
          </div>
        )
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl md:text-3xl font-extrabold leading-snug md:leading-snug">{title}</h1>
          {lang === "ar" && product.seoNameEn && (
            <p className="mt-1 text-sm text-neutral-500">
              <bdi lang="en">{product.seoNameEn}</bdi>
            </p>
          )}
        </div>
        <ShareButtons variant="menu" title={title ?? ""} locale={lang} className="mt-1 flex-shrink-0" />
      </div>

      {hasReviews && (
        <div className="mt-3 flex items-center gap-2 flex-wrap">
          <Stars rating={rating} />

          <span className="text-sm text-neutral-600">
            {rating.toFixed(1)} · {reviewCount} {t('productMeta.ratings')}
          </span>

          <ShowReviewsButton lang={lang} reviewCount={reviewCount} />
        </div>
      )}

      <div className="mt-4 flex items-center gap-3 flex-wrap">
        <div className="text-2xl font-black">{priceFmt(finalPrice)}</div>
        {hasDiscount && (
          <>
            <span className="text-lg text-neutral-400 line-through">{priceFmt(originalPrice)}</span>
            <span className="bg-red-100 text-red-600 text-sm font-bold px-2 py-0.5 rounded-full">
              -{discountPercentage}%
            </span>
          </>
        )}
      </div>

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
