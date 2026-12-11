import { logger } from '@/lib/logger';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  removeFromCart,
  updateCartItem,
  removeLocalCartItem,
  updateLocalCartItemQuantity,
} from '@/store/slices/cartsSlice';
import { localStorageManager } from '@/lib/localStorageManager';
import { useGuestProducts } from '@/hooks/useGuestProducts';
import { getLocalizedPath } from '@/lib/locale-navigation';
import type { CartDrawerLine } from './CartDrawerItem';

/**
 * The drawer's rows and totals. Signed-in shoppers have a server cart; guests have ids and
 * quantities in localStorage that are resolved to products. Both are turned into the same shape.
 */
export function useCartDrawerLines(lang: 'ar' | 'en') {
  const dispatch = useAppDispatch();
  const cart = useAppSelector((state) => state.cart.cart);
  const isBusy = useAppSelector((state) => state.cart.isLoading);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const localItems = useAppSelector((state) => state.cart.localItems);
  const { products: guestProducts, loading: guestLoading } = useGuestProducts(
    localItems,
    !isAuthenticated,
  );

  const productHref = (slug: string | null | undefined) =>
    slug ? getLocalizedPath(`/product/${slug}`, lang) : '#';

  const removeServerItem = async (itemId: number) => {
    try {
      await dispatch(removeFromCart(itemId)).unwrap();
    } catch (error) {
      logger.error('Failed to remove item from cart:', error);
    }
  };

  const setServerQuantity = async (itemId: number, quantity: number) => {
    if (quantity < 1) return removeServerItem(itemId);
    try {
      await dispatch(updateCartItem({ itemId, quantity })).unwrap();
    } catch (error) {
      logger.error('Failed to update cart item quantity:', error);
    }
  };

  const removeGuestItem = (productId: number) => {
    dispatch(removeLocalCartItem(productId));
    localStorageManager.setCartItems(
      localStorageManager.getCartItems().filter((ci) => ci.productId !== productId),
    );
  };

  const setGuestQuantity = (productId: number, quantity: number) => {
    if (quantity < 1) return removeGuestItem(productId);
    dispatch(updateLocalCartItemQuantity({ productId, quantity }));
    localStorageManager.setCartItems(
      localStorageManager
        .getCartItems()
        .map((ci) => (ci.productId === productId ? { ...ci, quantity } : ci)),
    );
  };

  if (isAuthenticated) {
    const items = cart?.items ?? [];
    const lines: CartDrawerLine[] = items.map((item) => ({
      key: item.id,
      name: lang === 'ar' ? item.productNameAr : item.productNameEn,
      image: item.productImage,
      href: productHref(lang === 'ar' ? item.productSlugAr : item.productSlugEn),
      lineTotal: item.subtotal,
      quantity: item.quantity,
      onDecrease: () => setServerQuantity(item.id, item.quantity - 1),
      onIncrease: () => setServerQuantity(item.id, item.quantity + 1),
    }));

    const subtotal = items.reduce((sum, i) => sum + i.productPrice * i.quantity, 0);
    const itemLevelDiscount = subtotal - items.reduce((sum, i) => sum + i.subtotal, 0);
    const discount = Math.max(0, itemLevelDiscount) + (cart?.discountAmount ?? 0);

    return { lines, subtotal, discount, isAuthenticated, isBusy, isLoading: false };
  }

  const lines = localItems.flatMap((li): CartDrawerLine[] => {
    const product = guestProducts.find((p) => p.id === li.productId);
    if (!product) return [];
    const price = product.finalPrice ?? product.price;
    return [
      {
        key: li.productId,
        name: lang === 'ar' ? product.nameAr : product.nameEn,
        image: product.image,
        href: productHref(lang === 'ar' ? product.slugAr : product.slugEn),
        lineTotal: price * li.quantity,
        quantity: li.quantity,
        onDecrease: () => setGuestQuantity(li.productId, li.quantity - 1),
        onIncrease: () => setGuestQuantity(li.productId, li.quantity + 1),
      },
    ];
  });
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);

  // Guests have no server cart, so their buttons are never busy.
  return { lines, subtotal, discount: 0, isAuthenticated, isBusy: false, isLoading: guestLoading };
}
