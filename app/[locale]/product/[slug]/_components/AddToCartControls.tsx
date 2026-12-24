'use client';

import React from "react";
import AddToCartButton from "@/components/products/AddToCartButton";
import WishlistButton from "@/components/products/WishlistButton";
import StockAlertButton from "./StockAlertButton";
import type { Product } from '@/types/models/product';
import type { BrandColors } from '../types';

interface AddToCartControlsProps {
  product: Product;
  brand: BrandColors;
  lang: string;
  onSuccess?: () => void;
}

/**
 * AddToCartControls
 * Pairs add-to-cart (or "notify me" for an unavailable product) with the
 * shared wishlist toggle on the product detail page.
 */
export default function AddToCartControls({ product, brand, lang, onSuccess }: AddToCartControlsProps) {
  return (
    <div className="mt-5">
      <div className="flex items-center gap-3">
        {product.inStock === false ? (
          <StockAlertButton productId={product.id} brand={brand} lang={lang} />
        ) : (
          <AddToCartButton
            variant="detail"
            productId={product.id}
            product={product}
            brand={brand}
            lang={lang}
            onSuccess={onSuccess}
          />
        )}

        <WishlistButton
          variant="detail"
          productId={product.id}
          product={product}
          brand={brand}
          lang={lang}
        />
      </div>
    </div>
  );
}
