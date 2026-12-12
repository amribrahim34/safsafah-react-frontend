/**
 * The one place the site reports shopper actions.
 *
 * The code only pushes GA4-style events to `window.dataLayer`. Google Tag Manager
 * (container in `components/AnalyticsScripts.tsx`) turns them into GA4, Google Ads,
 * Meta Pixel and TikTok Pixel calls, so no pixel is called from the code.
 *
 * Events: view_item, add_to_cart, add_to_wishlist, begin_checkout, add_payment_info,
 * purchase, sign_up, login, search, virtual_page_view (route changes after the first page).
 * Every ecommerce event carries `ecommerce.currency` (EGP), `ecommerce.value` and
 * `ecommerce.items[]` (item_id in Merchant feed format, item_name, item_brand, price, quantity).
 */
import {
  mapProductToEcommerceItem,
  pushPurchase,
  type OrderItemProductLike,
  type PurchaseItem,
} from '@/lib/gtmPurchase';

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export type AnalyticsProduct = OrderItemProductLike;
export type AnalyticsItem = PurchaseItem;

const CURRENCY = 'EGP';

function money(value: unknown): number {
  const num = Number(value);
  return Number.isFinite(num) ? Number(num.toFixed(2)) : 0;
}

function itemsValue(items: ReadonlyArray<AnalyticsItem>): number {
  return money(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
}

/** Pushes one event to the data layer. Safe to call on the server (does nothing). */
export function pushDataLayer(payload: { event: string } & Record<string, unknown>): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

function pushEcommerce(
  event: string,
  items: ReadonlyArray<AnalyticsItem>,
  value?: number,
  extra: Record<string, unknown> = {},
  ecommerceExtra: Record<string, unknown> = {},
): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  // Clears the previous ecommerce object so GTM never merges items from two events.
  window.dataLayer.push({ ecommerce: null });
  pushDataLayer({
    event,
    ...extra,
    ecommerce: {
      ...ecommerceExtra,
      currency: CURRENCY,
      value: value === undefined ? itemsValue(items) : money(value),
      items: items.map((item) => ({ ...item })),
    },
  });
}

/** Turns a product (full or card-sized) into one ecommerce item. */
export function toAnalyticsItem(
  product: AnalyticsProduct,
  quantity = 1,
  unitPrice?: number | string | null,
): AnalyticsItem {
  return mapProductToEcommerceItem(product, quantity, unitPrice);
}

function hasId(product: AnalyticsProduct | null | undefined): product is AnalyticsProduct {
  return Boolean(product) && product?.id !== undefined && product?.id !== null;
}

export function trackViewItem(product: AnalyticsProduct | null | undefined): void {
  if (!hasId(product)) return;
  pushEcommerce('view_item', [toAnalyticsItem(product, 1)]);
}

export function trackAddToCart(product: AnalyticsProduct | null | undefined, quantity = 1): void {
  if (!hasId(product)) return;
  pushEcommerce('add_to_cart', [toAnalyticsItem(product, quantity)]);
}

export function trackAddToWishlist(product: AnalyticsProduct | null | undefined): void {
  if (!hasId(product)) return;
  pushEcommerce('add_to_wishlist', [toAnalyticsItem(product, 1)]);
}

/** The shopper starts checkout (cart button, landing order form, quick-order modal). */
export function trackBeginCheckout(items: ReadonlyArray<AnalyticsItem>, value?: number): void {
  if (items.length === 0) return;
  pushEcommerce('begin_checkout', items, value);
}

/** The shopper submits checkout with a payment method (cod, card, wallet). */
export function trackAddPaymentInfo(
  paymentType: string,
  items: ReadonlyArray<AnalyticsItem>,
  value?: number,
): void {
  pushEcommerce('add_payment_info', items, value, {}, { payment_type: paymentType });
}

/** A placed order. Sent once per order id (see `pushPurchase`). */
export const trackPurchase = pushPurchase;

export function trackSignUp(method: 'email' | 'google' | string = 'email'): void {
  pushDataLayer({ event: 'sign_up', method });
}

export function trackLogin(method: 'email' | 'google' | string = 'email'): void {
  pushDataLayer({ event: 'login', method });
}

export function trackSearch(term: string): void {
  const searchTerm = term.trim();
  if (!searchTerm) return;
  pushDataLayer({ event: 'search', search_term: searchTerm });
}

/** A client-side route change. The first page view is counted by GTM itself. */
export function trackPageView(path: string): void {
  pushDataLayer({ event: 'virtual_page_view', page_path: path });
}
