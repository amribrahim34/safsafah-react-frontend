import { useMemo } from 'react';
import type { CartResponse, Product } from '@/types';
import type { LocalCartItem } from '@/lib/localStorageManager';
import { egyptShippingFee } from '@/lib/offer-shipping';
import { boxTotals } from '@/lib/boxes';
import type { GiftBox } from '@/types/api/box.types';


interface UseCheckoutPricingParams {
  lang: 'ar' | 'en';
  isGuest: boolean;
  localItems: LocalCartItem[];
  guestProducts: Product[];
  cart: CartResponse | null;
  /** The gift boxes in the cart, with today's prices. */
  boxes: (GiftBox | null)[];
}

/** What the order is made of and what it costs: guest cart lines or the signed-in server cart. */
export function useCheckoutPricing({ lang, isGuest, localItems, guestProducts, cart, boxes }: UseCheckoutPricingParams) {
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

  const gift = boxTotals(boxes, !isGuest && !!cart?.promoCode);
  // The totalPrice fallback includes wrapping, so it is only for a cart without boxes.
  const fallback = boxes.length ? 0 : cart?.totalPrice || 0;
  const looseSubtotal = isGuest
    ? guestLines.reduce((sum, l) => sum + l.price * l.quantity, 0)
    : cart?.items?.reduce((sum, item) => sum + item.productPrice * item.quantity, 0) || fallback;
  const itemsTotal = isGuest
    ? looseSubtotal
    : cart?.items?.reduce((sum, item) => sum + item.subtotal, 0) || fallback;
  const subtotal = looseSubtotal + gift.products - (isGuest ? gift.saving : 0);
  const discount = isGuest ? 0 : Math.max(0, looseSubtotal - itemsTotal) + (cart?.discountAmount || 0) + gift.saving;
  // Wrapping does not count towards free shipping.
  const shipping = egyptShippingFee(subtotal - discount);
  const total = Math.max(0, subtotal - discount + shipping + gift.packaging);
  const itemCount = (isGuest ? guestLines.length : (cart?.items?.length ?? 0)) + boxes.length;

  return { guestLines, subtotal, discount, shipping, packaging: gift.packaging, total, itemCount };
}
