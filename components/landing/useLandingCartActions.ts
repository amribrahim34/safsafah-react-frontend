'use client';

import { logger } from '@/lib/logger';
import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addToCart, addLocalCartItem } from '@/store/slices/cartsSlice';
import { localStorageManager } from '@/lib/localStorageManager';
import { showProductToast } from '@/lib/swal';
import posthog from '@/lib/posthog-client';
import { addToCart as fbAddToCart, initiateCheckout as fbInitiateCheckout } from '@/lib/fbpixel';
import { pushAddToCart } from '@/lib/gtmPurchase';
import { trackTikTokProduct } from '@/lib/tiktok-pixel';
import { LANDING_ORDER_SECTION_ID } from './useOrderSectionInView';
import type { LandingLang, LandingProductBase } from './types';
import { getFixedT } from '@/lib/i18n-helpers';

type CartProduct = Pick<LandingProductBase, 'id' | 'nameAr' | 'nameEn' | 'price'>;

/**
 * Cart behaviour for a landing page hero.
 *
 * - "Add to cart" uses the server cart when signed in and the local (guest) cart otherwise,
 *   tracks the event in PostHog, Meta Pixel and GTM, and opens the mini cart.
 * - "Buy now" does not go to /checkout; it scrolls to the express cash-on-delivery form.
 */
export function useLandingCartActions(product: CartProduct, lang: LandingLang) {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const [isAdding, setIsAdding] = useState(false);
  const isAr = lang === 'ar';
  const t = getFixedT(lang, 'landingShared');

  const addToCartAndTrack = async (quantity: number): Promise<boolean> => {
    try {
      if (isAuthenticated) {
        await dispatch(addToCart({ productId: product.id, quantity })).unwrap();
      } else {
        const items = localStorageManager.getCartItems();
        const existing = items.find((item) => item.productId === product.id);
        if (existing) {
          existing.quantity += quantity;
        } else {
          items.push({ productId: product.id, quantity });
        }
        localStorageManager.setCartItems(items);
        dispatch(addLocalCartItem(product.id));
      }

      posthog.capture('product_added_to_cart', {
        product_id: product.id,
        product_name_en: product.nameEn,
        product_name_ar: product.nameAr,
        price: product.price,
        quantity,
      });
      fbAddToCart(
        { id: product.id, nameEn: product.nameEn, nameAr: product.nameAr, price: product.price },
        quantity,
      );
      pushAddToCart(product, quantity);
      trackTikTokProduct('AddToCart', product, quantity);

      document.dispatchEvent(new CustomEvent('open-mini-cart'));
      return true;
    } catch (err) {
      logger.error('Failed to add product to cart:', err);
      return false;
    }
  };

  const handleAddToCart = async () => {
    setIsAdding(true);
    try {
      if (await addToCartAndTrack(1)) {
        showProductToast(
          t('useLandingCartActions.addedToCartSuccessfully'),
          isAr,
        );
      }
    } finally {
      setIsAdding(false);
    }
  };

  const scrollToOrderForm = () => {
    document.getElementById(LANDING_ORDER_SECTION_ID)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBuyNow = () => {
    posthog.capture('order_cta_clicked', {
      product_id: product.id,
      cart_total: product.price,
      item_count: 1,
      source: 'landing_hero_buy_now',
    });
    fbInitiateCheckout(product.price, 1);
    scrollToOrderForm();
  };

  return { isAdding, handleAddToCart, handleBuyNow, scrollToOrderForm };
}
