'use client';

import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addLocalCartItem, addToCart } from '@/store/slices/cartsSlice';
import { localStorageManager } from '@/lib/localStorageManager';
import { trackAddToCart } from '@/lib/analytics';
import type { Product } from '@/types/models/product';

/**
 * Puts several products in the cart at once (a whole routine), one of each, for a signed-in
 * shopper or a guest. Products already in the cart are left alone and no event is sent for
 * them. `addAll` resolves true when it finished and false when the cart rejected a product
 * (the cart slice keeps the error).
 */
export function useAddProductsToCart(products: Product[]) {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const cart = useAppSelector((state) => state.cart.cart);
  const localItems = useAppSelector((state) => state.cart.localItems);
  const [isAdding, setIsAdding] = useState(false);

  const allInCart =
    products.length > 0 &&
    products.every(
      (product) =>
        cart?.items?.some((item) => item.productId === product.id) ||
        localItems.some((item) => item.productId === product.id),
    );

  const addAll = async (): Promise<boolean> => {
    if (isAdding || allInCart) return false;
    setIsAdding(true);

    try {
      if (isAuthenticated) {
        for (const product of products) {
          const alreadyInServerCart = cart?.items?.some((item) => item.productId === product.id);
          if (!alreadyInServerCart) {
            await dispatch(addToCart({ productId: product.id, quantity: 1 })).unwrap();
            trackAddToCart(product, 1);
          }
        }
      } else {
        const currentItems = localStorageManager.getCartItems();
        for (const product of products) {
          if (!currentItems.some((item) => item.productId === product.id)) {
            currentItems.push({ productId: product.id, quantity: 1 });
            dispatch(addLocalCartItem(product.id));
            trackAddToCart(product, 1);
          }
        }
        localStorageManager.setCartItems(currentItems);
      }
      return true;
    } catch {
      // The cart slice records the error.
      return false;
    } finally {
      setIsAdding(false);
    }
  };

  return { isAdding, allInCart, addAll };
}
