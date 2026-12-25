'use client';

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useProductCart } from "@/hooks/useProductCart";
import { useCardCart } from "@/hooks/useCardCart";
import { useAppSelector } from "@/store/hooks";
import { getLocalizedPath } from "@/lib/locale-navigation";
import type { Product } from "@/types/models/product";
import type { BrandColors } from '../types';
import { STOCK_ALERT_ID } from './StockAlertButton';
import GuestOrderButton from './GuestOrderButton';
import { intlLocaleFor } from '@/lib/locale-codes';
import { getFixedT } from '@/lib/i18n-helpers';

const SCROLL_THRESHOLD = 500;

interface StickyATCBarProps {
  product: Product;
  brand: BrandColors;
  lang: string;
}

export default function StickyATCBar({ product, brand, lang }: StickyATCBarProps) {
  const t = getFixedT(lang, 'productUi');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > SCROLL_THRESHOLD);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Guests have a local cart and signed-in shoppers a server one, as with the main button.
  const locale = lang === "en" ? "en" : "ar";
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const server = useProductCart(product);
  const guest = useCardCart(product.id, locale, product);
  const inCart = guest.isInCart;
  const isLoading = isAuthenticated ? server.isLoading : guest.isLoading;
  const handleAdd = () => {
    if (isAuthenticated) {
      server.handleAddToCart(() => document.dispatchEvent(new CustomEvent('open-mini-cart')));
    } else {
      guest.handleAddToCart();
    }
  };

  if (!visible) return null;

  const isOutOfStock =
    product.inStock === false || (typeof product.stock === "number" && product.stock < 1);
  const title = lang === "ar" ? product.nameAr : product.nameEn;
  const price = typeof product.finalPrice === "number" ? product.finalPrice : (typeof product.price === "number" ? product.price : 0);

  const money = new Intl.NumberFormat(
    intlLocaleFor(lang === "ar"),
    { style: "currency", currency: "EGP", maximumFractionDigits: 0 }
  );
  const originalPrice = product.originalPrice ?? product.price;
  const discountPercentage = product.discountPercentage ?? 0;
  const hasDiscount = discountPercentage > 0;

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur border-t border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 py-2 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
        {/* One line, so the bar stays short: the name gives way to the price. */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex min-w-0 cursor-pointer items-center gap-2 text-start sm:flex-1"
        >
          <span className="min-w-0 flex-1 truncate text-sm font-semibold sm:text-base">{title}</span>
          <span className="shrink-0 font-black">{money.format(price)}</span>
          {hasDiscount && (
            <>
              <span className="shrink-0 text-xs text-neutral-400 line-through">{money.format(originalPrice)}</span>
              <span dir="ltr" className="shrink-0 rounded-full bg-red-600 px-1.5 py-0.5 text-[11px] font-bold text-white">
                -{discountPercentage}%
              </span>
            </>
          )}
          <span className="sr-only">{t('stickyATCBar.backToTop')}</span>
        </button>

        {/* On phones the two buttons get their own row under the name and price. */}
        <div className="flex items-stretch gap-2 empty:hidden">
          <GuestOrderButton
            product={product}
            brand={brand}
            lang={lang}
            source="product_sticky_bar"
            className="flex-1 sm:flex-none"
          />

          {product.inStock === false ? (
            <button
              type="button"
              onClick={() => document.getElementById(STOCK_ALERT_ID)?.scrollIntoView({ behavior: "smooth", block: "center" })}
              className="flex-1 sm:flex-none px-5 py-3 rounded-2xl text-white font-semibold"
              style={{ background: brand.primary }}
            >
              {t('stockAlert.notify')}
            </button>
          ) : inCart ? (
            <Link
              href={getLocalizedPath("/checkout", locale)}
              className="flex flex-1 sm:flex-none items-center justify-center px-5 py-3 rounded-2xl text-white font-semibold"
              style={{ background: brand.primary }}
            >
              {t('miniCart.checkout')}
            </Link>
          ) : (
            <button
              onClick={handleAdd}
              disabled={isLoading || isOutOfStock}
              className="flex-1 sm:flex-none px-5 py-3 rounded-2xl text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: brand.primary }}
            >
              {isLoading
                ? t('stickyATCBar.adding')
                : isOutOfStock
                  ? t('stickyATCBar.outOfStock')
                  : t('stickyATCBar.addToCart')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
