'use client';

import { useMemo } from 'react';
import { useAnalyticsItems } from '@/hooks/useAnalyticsItems';
import type { LocalCartItem } from '@/lib/localStorageManager';
import type { CartResponse, Product } from '@/types';

interface UseCartAnalyticsItemsParams {
  isGuest: boolean;
  localItems: LocalCartItem[];
  guestProducts: Product[];
  guestLoading: boolean;
  cart: CartResponse | null;
}

/** The ecommerce items of whichever cart the shopper has: the guest one or the server one. */
export function useCartAnalyticsItems({
  isGuest,
  localItems,
  guestProducts,
  guestLoading,
  cart,
}: UseCartAnalyticsItemsParams) {
  const serverItems = cart?.items;
  const serverLines = useMemo(
    () =>
      (serverItems ?? []).map((item) => ({
        productId: Number(item.productId),
        quantity: item.quantity,
        unitPrice: item.quantity > 0 ? item.subtotal / item.quantity : item.productPrice,
        name: item.productNameEn || item.productNameAr,
      })),
    [serverItems],
  );

  const guest = useAnalyticsItems(localItems, { products: guestProducts, loading: guestLoading || !isGuest });
  const server = useAnalyticsItems(isGuest ? NO_LINES : serverLines);
  return isGuest ? guest : server;
}

const NO_LINES: LocalCartItem[] = [];
