'use client';

import { useMemo } from 'react';
import { useGuestProducts } from '@/hooks/useGuestProducts';
import { toAnalyticsItem, type AnalyticsItem } from '@/lib/analytics';
import type { Product } from '@/types';

export interface AnalyticsLine {
  productId: number;
  quantity: number;
  /** Used when the product cannot be loaded. */
  unitPrice?: number;
  name?: string;
}

/**
 * Ecommerce items for cart lines. A server cart line has no SKU or brand, so the products are
 * loaded (unless the caller already has them) to report the same ids as the product feed.
 * Null while there is nothing to report yet. `lines` must be a stable reference.
 */
export function useAnalyticsItems(
  lines: AnalyticsLine[],
  loaded?: { products: Product[]; loading: boolean },
): AnalyticsItem[] | null {
  const fetched = useGuestProducts(lines, !loaded);
  const products = loaded?.products ?? fetched.products;
  const loading = loaded?.loading ?? fetched.loading;

  return useMemo(() => {
    if (loading) return null;
    const items = lines.flatMap((line) => {
      const product = products.find((p) => p.id === line.productId);
      if (product) return [toAnalyticsItem(product, line.quantity, line.unitPrice)];
      if (line.unitPrice === undefined) return [];
      const { productId: id, name, unitPrice } = line;
      return [toAnalyticsItem({ id, nameEn: name, price: unitPrice }, line.quantity)];
    });
    return items.length > 0 ? items : null;
  }, [lines, products, loading]);
}
