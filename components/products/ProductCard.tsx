"use client";

import { useState } from "react";
import { Star, Sparkles } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useParams } from "next/navigation";
import { useSelector } from "react-redux";
import { getLocalizedPath } from "@/lib/locale-navigation";
import AddToCartButton from "./AddToCartButton";
import WishlistButton from "./WishlistButton";
import type { RootState } from "@/store";
import { intlLocaleFor } from '@/lib/locale-codes';
import { getFixedT } from '@/lib/i18n-helpers';

const GuestOrderModal = dynamic(() => import("./GuestOrderModal"), {
  ssr: false,
});

interface ProductCardProps {
  id: number;
  slugAr?: string;
  slugEn?: string;
  nameAr: string;
  nameEn: string;
  brandId?: number;
  brandSlug?: string | null;
  brandNameAr?: string;
  brandNameEn?: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  discountPercentage?: number;
  finalPrice?: number;
  rating?: number;
  image: string;
  priority?: boolean;
  isRecommended?: boolean;
  isInWishlist?: boolean;
  inStock?: boolean;
  stock?: number;
  showStockBadge?: boolean;
  className?: string;
  /** Label shown in the image corner instead of the recommended / discount badge. */
  badge?: string;
  brand: {
    primary: string;
    dark: string;
    light: string;
  };
}

export default function ProductCard({
  id,
  slugAr,
  slugEn,
  nameAr,
  nameEn,
  brandSlug,
  brandNameAr,
  brandNameEn,
  price,
  originalPrice,
  discountPercentage,
  finalPrice,
  rating = 0,
  image,
  priority = false,
  isRecommended = false,
  isInWishlist = false,
  inStock,
  stock,
  showStockBadge = false,
  className = "",
  badge,
  brand,
}: ProductCardProps) {
  const params = useParams();
  const locale = params?.locale as string | undefined;
  const lang = (locale === "en" || locale === "ar") ? locale : "ar";
  const t = getFixedT(lang, 'productUi');

  const isAuthenticated = useSelector((s: RootState) => s.auth.isAuthenticated);
  const [guestModalOpen, setGuestModalOpen] = useState(false);

  const [cardIsInWishlist, setCardIsInWishlist] = useState(isInWishlist);

  const fmt = new Intl.NumberFormat(
    intlLocaleFor(lang === "ar"),
    { style: "currency", currency: "EGP", maximumFractionDigits: 0 }
  );
  const isOutOfStock = inStock === false || (typeof stock === "number" && stock <= 0);
  const hasDiscount = (discountPercentage ?? 0) > 0;
  const displayPrice = finalPrice ?? price;
  const priceFmt = fmt.format(displayPrice);
  const originalPriceFmt = fmt.format(originalPrice ?? price);

  const productUrl = getLocalizedPath(
    `/product/${lang === "ar" ? (slugAr ?? id) : (slugEn ?? id)}`,
    lang
  );

  const borderStyle = isRecommended
    ? { border: `2px solid ${brand.primary}` }
    : cardIsInWishlist
    ? { border: "2px solid #ef4444" }
    : {};

  return (
    <div
      className={`product-card flex flex-col min-w-0 rounded-2xl bg-white overflow-hidden shadow-lg ${className}`.trim()}
      style={borderStyle}
    >
      {/* Product image */}
      <div className="relative h-36 sm:h-56">
        <Link href={productUrl} className="block w-full h-full">
          {image ? (
            <Image
              src={image}
              alt={lang === "ar" ? nameAr : nameEn}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-contain"
              priority={priority}
              fetchPriority={priority ? "high" : undefined}
              loading={priority ? undefined : "lazy"}
            />
          ) : null}
        </Link>

        {badge && (
          <div
            className="absolute top-2 end-2 max-w-[70%] truncate text-white text-xs font-bold px-2 py-1 rounded-full shadow"
            style={{ backgroundColor: brand.primary }}
          >
            {badge}
          </div>
        )}

        {!badge && isRecommended && (
          <div
            className="absolute top-2 end-2 flex items-center gap-1 text-white text-xs font-bold px-2 py-1 rounded-full shadow"
            style={{ backgroundColor: brand.primary }}
          >
            <Sparkles className="w-3 h-3" />
            <span>{t('productCard.recommended')}</span>
          </div>
        )}

        {!badge && !isRecommended && hasDiscount && (
          <div className="absolute top-2 end-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full shadow">
            -{discountPercentage}%
          </div>
        )}

        {/* Wishlist button — always visible, top-start */}
        <WishlistButton
          variant="card"
          productId={id}
          analyticsProduct={{ id, nameAr, nameEn, price: displayPrice }}
          isInWishlist={isInWishlist}
          brand={brand}
          lang={lang}
          onStateChange={setCardIsInWishlist}
        />
      </div>

      <div className="p-2 sm:p-3 flex flex-col flex-1 min-w-0">
        {/* Brand name */}
        {(brandNameAr || brandNameEn) && (
          brandSlug ? (
            <Link
              href={getLocalizedPath(`/brand/${brandSlug}`, lang)}
              className="block truncate max-w-full text-xs lg:text-base font-bold mb-0.5 hover:underline"
              style={{ color: brand.primary }}
            >
              {lang === "ar" ? brandNameAr : brandNameEn}
            </Link>
          ) : (
            <div
              className="truncate max-w-full text-xs lg:text-base font-bold mb-0.5"
              style={{ color: brand.primary }}
            >
              {lang === "ar" ? brandNameAr : brandNameEn}
            </div>
          )
        )}

        {/* Name */}
        <div className="flex-1 min-w-0">
          <Link href={productUrl} className="text-xs lg:text-base font-bold line-clamp-2 break-words">
            {lang === "ar" ? nameAr : nameEn}
          </Link>
        </div>

        {/* Stars + price + cart */}
        <div className="mt-auto pt-2 min-w-0">
          {/* Stars + Stock status */}
          <div className="flex items-center justify-between gap-2 mb-1 min-h-[16px]">
            <div className="flex items-center gap-1 text-amber-500">
              {rating ? (
                <>
                  <Star className="w-4 h-4 fill-current" />
                  <span className="ms-1 text-xs text-neutral-600">{rating}</span>
                </>
              ) : null}
            </div>
            {(showStockBadge || isOutOfStock) && (
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  isOutOfStock
                    ? "bg-neutral-100 text-neutral-500"
                    : "bg-[#8DA78A]/15 text-[#288880]"
                }`}
              >
                {isOutOfStock
                  ? t('productCard.outOfStock')
                  : t('productCard.inStock')}
              </span>
            )}
          </div>

          <div className="flex flex-wrap justify-between items-center gap-1 min-w-0">
            {/* Price */}
            <div className="flex flex-col min-w-0">
              <div className="text-sm lg:text-base font-bold leading-tight">{priceFmt}</div>
              {hasDiscount && (
                <div className="flex items-center gap-1 min-w-0">
                  <span className="text-xs text-neutral-500 line-through">{originalPriceFmt}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1 min-w-0 ms-auto shrink-0">
              {!isAuthenticated && !isOutOfStock && (
                <button
                  onClick={() => setGuestModalOpen(true)}
                  aria-label={t('productCard.orderNowWithoutAnAccount')}
                  className="min-h-11 rounded-lg text-white px-3 hover:opacity-90 transition-opacity bg-brand-terracotta text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  {/* <CreditCard className="w-4 h-4" /> */}
                  {/* <ShoppingBag className="w-4 h-4" /> */}
                  {t('productCard.orderNow')}
                </button>
              )}

              <AddToCartButton
                variant="card"
                productId={id}
                analyticsProduct={{ id, nameAr, nameEn, price: displayPrice }}
                outOfStock={isOutOfStock}
                brand={brand}
                lang={lang}
              />
            </div>
          </div>
        </div>
      </div>

      {guestModalOpen && (
        <GuestOrderModal
          productId={id}
          productName={lang === "ar" ? nameAr : nameEn}
          unitPrice={displayPrice}
          lang={lang}
          brand={brand}
          onClose={() => setGuestModalOpen(false)}
        />
      )}
    </div>
  );
}
