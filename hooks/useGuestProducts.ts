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
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled || localItems.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    Promise.allSettled(localItems.map((li) => productsService.getProduct(li.productId)))
      .then((results) => {
        if (cancelled) return;
        setProducts(
          results
            .filter((r): r is PromiseFulfilledResult<Product> => r.status === 'fulfilled')
            .map((r) => r.value),
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, localItems]);

  return { products, loading };
}
