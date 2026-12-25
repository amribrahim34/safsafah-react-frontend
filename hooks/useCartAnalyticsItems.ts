'use client';

import { useMemo } from 'react';
import { useAnalyticsItems } from '@/hooks/useAnalyticsItems';
import { useCartBoxes } from '@/hooks/useCartBoxes';
import { toAnalyticsItem } from '@/lib/analytics';
import { boxAnalyticsProducts } from '@/lib/boxes';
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
  const base = isGuest ? guest : server;

  // Box products are reported like any others; wrapping is not an item.
  const { lines, loading } = useCartBoxes();
  return useMemo(() => {
    if (loading) return null;
    const boxItems = lines.flatMap((line) =>
      line.box ? boxAnalyticsProducts(line.box).map((i) => toAnalyticsItem(i.product, i.quantity)) : [],
    );
    if (!boxItems.length) return base;
    const looseCount = isGuest ? localItems.length : (cart?.items?.length ?? 0);
    if (!base && looseCount) return null;
    return [...(base ?? []), ...boxItems];
  }, [base, lines, loading, isGuest, localItems.length, cart?.items?.length]);
}

const NO_LINES: LocalCartItem[] = [];
