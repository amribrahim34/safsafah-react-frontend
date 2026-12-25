"use client";

import { Trash2, Check, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { getLocalizedPath } from "@/lib/locale-navigation";
import { useProductCart } from "@/hooks/useProductCart";
import { useCardCart } from "@/hooks/useCardCart";
import { useAppSelector } from "@/store/hooks";
import type { Product } from "@/types/models/product";
import type { BrandColors } from "@/types/models/brand";
import type { AnalyticsProduct } from "@/lib/analytics";

type Variant = "card" | "detail";

interface AddToCartButtonProps {
  /** Product id — all that the guest/local cart needs. */
  productId: number;
  /** Full product — required by the `detail` variant for the quantity stepper. */
  product?: Product | null;
  brand: BrandColors;
  lang: string;
  /** `card` = compact icon button + "In cart" link. `detail` = full button + stepper. */
  variant: Variant;
  /**
   * Whether the product can't be bought. Defaults to what `product` says (`inStock === false` or
   * no stock left); pass it when only `productId` is known, as the card does.
   */
  outOfStock?: boolean;
  /** Details for analytics when only the product ID is needed for cart behavior. */
  analyticsProduct?: AnalyticsProduct;
  className?: string;
  onSuccess?: () => void;
}

/**
 * AddToCartButton
 * Single source of truth for add-to-cart behaviour shared by the product card
 * and the product detail page. Handles both authenticated (server cart) and
 * guest (localStorage) flows; the `variant` prop only changes presentation.
 */
export default function AddToCartButton({
  productId,
  product,
  brand,
  lang,
  variant,
  outOfStock,
  analyticsProduct,
  className = "",
  onSuccess,
}: AddToCartButtonProps) {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const langKey = lang === "en" ? "en" : "ar";

  // Server cart (authenticated) — drives the detail-page quantity stepper.
  const {
    cartItem,
    isLoading: productLoading,
    handleAddToCart: handleProductAdd,
    handleIncrement,
    handleDecrement,
  } = useProductCart(product);

  // Guest-aware add (localStorage + toast) — also covers the authenticated
  // "card" flow, mirroring the original ProductCard behaviour.
  const {
    isInCart: cardInCart,
    isLoading: cardLoading,
    handleAddToCart: handleCardAdd,
  } = useCardCart(productId, langKey, product ?? analyticsProduct);

  const isOutOfStock =
    outOfStock ?? (product?.inStock === false || (product?.stock != null && product.stock < 1));
  const atStockLimit = Boolean(
    product?.stock && cartItem && cartItem.quantity >= product.stock
  );

  // The detail page uses the richer authenticated flow (mini-cart + analytics);
  // everything else falls back to the guest-aware card flow.
  const useProductFlow = variant === "detail" && isAuthenticated;
  const addLoading = useProductFlow ? productLoading : cardLoading;

  const handleAdd = () => {
    if (useProductFlow) {
      handleProductAdd(() => {
        document.dispatchEvent(new CustomEvent("open-mini-cart"));
        onSuccess?.();
      });
    } else {
      // useCardCart reports add_to_cart once the item is really in the cart.
      handleCardAdd();
      onSuccess?.();
    }
  };

  // ─── Card variant — compact button with icon + short label ──────────────────
  if (variant === "card") {
    if (isOutOfStock) {
      return (
        <button
          type="button"
          disabled
          aria-label={langKey === "ar" ? "غير متوفر" : "Out of stock"}
          className={`w-full min-w-0 rounded-lg bg-neutral-200 text-neutral-400 min-h-11 px-1.5 sm:px-2.5 flex items-center justify-center gap-1 text-[11px] sm:text-xs font-semibold whitespace-nowrap cursor-not-allowed ${className}`.trim()}
        >
          <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
          <span>{langKey === "ar" ? "غير متوفر" : "Out of stock"}</span>
        </button>
      );
    }

    if (cardInCart) {
      return (
        <Link
          href={getLocalizedPath("/cart", langKey)}
          className={`flex w-full min-w-0 min-h-11 items-center justify-center gap-0.5 sm:gap-1 rounded-lg text-white px-1 sm:px-2.5 text-[11px] sm:text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap ${className}`.trim()}
          style={{ background: "#4E6B4B" }}
        >
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span>{langKey === "ar" ? "في السلة" : "In Cart"}</span>
        </Link>
      );
    }

    return (
      <button
        onClick={handleAdd}
        disabled={addLoading}
        aria-label={langKey === "ar" ? "أضِف إلى السلة" : "Add to cart"}
        className={`w-full min-w-0 rounded-lg text-white min-h-11 px-1 sm:px-2.5 hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-0.5 sm:gap-1 text-[11px] sm:text-xs font-semibold whitespace-nowrap ${className}`.trim()}
        style={{ background: brand.primary }}
      >
        {addLoading ? (
          "..."
        ) : (
          <>
            <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
            <span>{langKey === "ar" ? "+ السلة" : "+ Cart"}</span>
          </>
        )}
      </button>
    );
  }

  // ─── Detail variant — full button / quantity stepper ────────────────────────
  return (
    <div className="flex flex-col gap-2">
      {cartItem ? (
        /* Quantity stepper — authenticated user with a server cart item */
        <div
          className="flex items-center justify-between border rounded-2xl overflow-hidden"
          style={{ borderColor: brand.primary }}
        >
          <button
            className="px-3 py-2 hover:bg-neutral-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleDecrement}
            disabled={productLoading}
            style={{ color: cartItem.quantity <= 1 ? "#ef4444" : brand.primary }}
            aria-label={langKey === "ar" ? "تقليل الكمية" : "Decrease quantity"}
          >
            {cartItem.quantity <= 1 ? <Trash2 className="w-4 h-4" /> : "–"}
          </button>

          <div
            className="px-4 py-2 min-w-[40px] text-center font-semibold"
            style={{ color: brand.primary }}
            aria-live="polite"
          >
            {cartItem.quantity}
          </div>

          <button
            className="px-3 py-2 hover:bg-neutral-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleIncrement}
            disabled={productLoading || atStockLimit}
            style={{ color: brand.primary }}
            aria-label={langKey === "ar" ? "زيادة الكمية" : "Increase quantity"}
          >
            +
          </button>
        </div>
      ) : !isAuthenticated && cardInCart ? (
        /* Guest already added the item locally — show in-cart state */
        <div
          className="px-6 py-3 rounded-2xl text-white font-semibold flex items-center justify-center gap-2"
          style={{ background: brand.primary }}
        >
          <Check className="w-5 h-5" />
          {langKey === "ar" ? "في السلة" : "In cart"}
        </div>
      ) : (
        /* Add to cart button — shown when product is NOT in cart */
        <button
          onClick={handleAdd}
          disabled={addLoading || isOutOfStock}
          className="flex-1 px-3 sm:px-6 py-3 rounded-2xl text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ background: brand.primary }}
        >
          {addLoading
            ? langKey === "ar" ? "جاري الإضافة..." : "Adding..."
            : isOutOfStock
            ? langKey === "ar" ? "غير متوفر" : "Out of stock"
            : langKey === "ar" ? "أضِف إلى السلة" : "Add to cart"}
        </button>
      )}

      {/* Stock-limit warning */}
      {atStockLimit && (
        <div className="text-sm text-amber-600">
          {langKey === "ar"
            ? `الحد الأقصى المتاح: ${product?.stock}`
            : `Maximum available: ${product?.stock}`}
        </div>
      )}
    </div>
  );
}
