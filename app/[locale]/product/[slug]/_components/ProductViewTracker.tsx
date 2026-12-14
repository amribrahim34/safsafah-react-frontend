'use client';

import { useEffect, useRef } from "react";
import posthog from "@/lib/posthog-client";
import type { Product } from "@/types/models/product";
import { trackViewItem } from "@/lib/analytics";

export default function ProductViewTracker({ product }: { product: Product }) {
  // StrictMode runs effects twice; one product view is one event.
  const trackedIdRef = useRef<number | null>(null);
  useEffect(() => {
    if (trackedIdRef.current === product.id) return;
    trackedIdRef.current = product.id;
    posthog.capture('product_viewed', {
      product_id: product.id,
      product_name_en: product.nameEn,
      product_name_ar: product.nameAr,
      price: typeof product.price === 'number' ? product.price : undefined,
    });
    trackViewItem(product);
  }, [product.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
