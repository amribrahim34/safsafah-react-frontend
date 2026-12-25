'use client';

import { useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import { useSelector } from "react-redux";
import type { RootState } from "@/store";
import type { Product } from "@/types/models/product";
import type { BrandColors } from "../types";
import { getFixedT } from "@/lib/i18n-helpers";
import { useIsClient } from "@/hooks/useIsClient";

const GuestOrderModal = dynamic(() => import("@/components/products/GuestOrderModal"), {
  ssr: false,
});

interface GuestOrderButtonProps {
  product: Product;
  brand: BrandColors;
  lang: string;
  /** Where on the page the button sits, so orders can be told apart in analytics. */
  source: "product_page" | "product_sticky_bar";
  className?: string;
}

/**
 * "Order now without an account" for signed-out shoppers on the product page.
 * Renders nothing for signed-in shoppers or unavailable products.
 */
export default function GuestOrderButton({ product, brand, lang, source, className = "" }: GuestOrderButtonProps) {
  const t = getFixedT(lang, 'productUi');
  const locale = lang === "en" ? "en" : "ar";
  const isAuthenticated = useSelector((s: RootState) => s.auth.isAuthenticated);
  const [open, setOpen] = useState(false);
  // The server cannot know who is signed in, so the first render in the browser has to match it
  // and show the button. It is removed for signed-in shoppers right after.
  const isClient = useIsClient();
  const isSignedIn = isClient && isAuthenticated;

  const isOutOfStock =
    product.inStock === false || (typeof product.stock === "number" && product.stock < 1);

  return (
    <>
      {!isSignedIn && !isOutOfStock && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`min-h-12 rounded-2xl bg-brand-terracotta px-4 text-sm sm:text-base font-semibold text-white hover:opacity-90 transition-opacity ${className}`.trim()}
        >
          {source === "product_sticky_bar" ? t('productCard.orderNow') : t('productCard.orderNowWithoutAnAccount')}
        </button>
      )}

      {/* Portalled so the sticky bar and its backdrop blur can't cover or clip the form. */}
      {open &&
        createPortal(
          <GuestOrderModal
            productId={product.id}
            productName={locale === "ar" ? product.nameAr : product.nameEn}
            unitPrice={product.finalPrice ?? product.price}
            lang={locale}
            brand={brand}
            source={source}
            onClose={() => setOpen(false)}
          />,
          document.body,
        )}
    </>
  );
}
