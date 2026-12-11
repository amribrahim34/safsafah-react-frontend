'use client';

import { useEffect, useState } from 'react';
import type { Product } from '@/types';
import type { LocalCartItem } from '@/lib/localStorageManager';
import { productsService } from '@/lib/api/services/products.service';

/**
 * Product details for a guest's localStorage cart, which only stores ids and quantities.
 * Shared by the cart and the checkout so both price the cart the same way.
 */
export function useGuestProducts(localItems: LocalCartItem[], enabled: boolean) {
  const active = enabled && localItems.length > 0;
  // Remember which cart the products were fetched for, so "loading" can be derived from it.
  const [result, setResult] = useState<{ source: LocalCartItem[]; products: Product[] } | null>(null);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    Promise.allSettled(localItems.map((li) => productsService.getProduct(li.productId))).then(
      (results) => {
        if (cancelled) return;
        setResult({
          source: localItems,
          products: results
            .filter((r): r is PromiseFulfilledResult<Product> => r.status === 'fulfilled')
            .map((r) => r.value),
        });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [active, localItems]);

  return {
    products: active ? (result?.products ?? EMPTY_PRODUCTS) : EMPTY_PRODUCTS,
    loading: active && result?.source !== localItems,
  };
}

const EMPTY_PRODUCTS: Product[] = [];
