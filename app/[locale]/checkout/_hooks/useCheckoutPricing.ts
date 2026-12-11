import { useMemo } from 'react';
import type { CartResponse, Product } from '@/types';
import type { LocalCartItem } from '@/lib/localStorageManager';

export const FREE_SHIPPING_THRESHOLD = 2000;
export const SHIPPING_FEE = 50;

interface UseCheckoutPricingParams {
  lang: 'ar' | 'en';
  isGuest: boolean;
  localItems: LocalCartItem[];
  guestProducts: Product[];
  cart: CartResponse | null;
}

/** What the order is made of and what it costs: guest cart lines or the signed-in server cart. */
export function useCheckoutPricing({ lang, isGuest, localItems, guestProducts, cart }: UseCheckoutPricingParams) {
  const guestLines = useMemo(
    () =>
      localItems.flatMap((li) => {
        const p = guestProducts.find((prod) => prod.id === li.productId);
        if (!p) return [];
        return [
          {
            productId: li.productId,
            quantity: li.quantity,
            price: p.finalPrice ?? p.price,
            name: lang === 'ar' ? p.nameAr : p.nameEn,
          },
        ];
      }),
    [localItems, guestProducts, lang],
  );

  const subtotal = isGuest
    ? guestLines.reduce((sum, l) => sum + l.price * l.quantity, 0)
    : cart?.items?.reduce((sum, item) => sum + item.productPrice * item.quantity, 0) || cart?.totalPrice || 0;
  const itemsTotal = isGuest
    ? subtotal
    : cart?.items?.reduce((sum, item) => sum + item.subtotal, 0) || cart?.totalPrice || 0;
  const discount = isGuest ? 0 : Math.max(0, subtotal - itemsTotal) + (cart?.discountAmount || 0);
  const shipping = subtotal - discount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = Math.max(0, subtotal - discount + shipping);
  const itemCount = isGuest ? guestLines.length : (cart?.items?.length ?? 0);

  return { guestLines, subtotal, discount, shipping, total, itemCount };
}
