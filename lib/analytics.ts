/**
 * The one place the site reports shopper actions.
 *
 * The code only pushes GA4-style events to `window.dataLayer`. Google Tag Manager
 * (container in `components/AnalyticsScripts.tsx`) turns them into GA4, Google Ads,
 * Meta Pixel and TikTok Pixel calls, so no pixel is called from the code.
 *
 * Events: view_item, add_to_cart, add_to_wishlist, view_cart, begin_checkout, add_shipping_info,
 * add_payment_info, purchase, sign_up, login, search, virtual_page_view (route changes after the
 * first page). The chat events are in `lib/chat-tracking.ts`.
 * Every ecommerce event goes through `pushEcommerce` and carries `ecommerce.currency` (EGP),
 * `ecommerce.value` and `ecommerce.items[]` (item_id in Merchant feed format, item_name,
 * item_brand, price, quantity).
 *
 * Add `?debug_dl=1` to any address in `npm run dev` to print every push to the console.
 */
import {
  mapProductToEcommerceItem,
  toMoneyFloat,
  toPositiveInt,
  type OrderItemProductLike,
  type PurchaseItem,
} from '@/lib/gtmPurchase';
import { normalizeEgyptianMobile } from '@/lib/phone';
import { logger } from '@/lib/logger';

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export type AnalyticsProduct = OrderItemProductLike;
export type AnalyticsItem = PurchaseItem;

export type EcommerceEvent =
  | 'view_item'
  | 'add_to_cart'
  | 'add_to_wishlist'
  | 'view_cart'
  | 'begin_checkout'
  | 'add_shipping_info'
  | 'add_payment_info'
  | 'purchase';

const CURRENCY = 'EGP';

/** Pushes one event to the data layer. Safe to call on the server (does nothing). */
export function pushDataLayer(payload: { event: string } & Record<string, unknown>): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

/**
 * Pushes one ecommerce event. `{ ecommerce: null }` goes first so GTM never merges the items of
 * two events. `extra` holds top-level keys of the same push, such as `user_data`.
 */
export function pushEcommerce(
  event: EcommerceEvent,
  ecommerce: Record<string, unknown>,
  extra: Record<string, unknown> = {},
): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ ecommerce: null });
  pushDataLayer({ ...extra, event, ecommerce });
}

/** The `ecommerce` object for a list of items: `value` is what the items cost, without shipping. */
function itemsEcommerce(items: ReadonlyArray<AnalyticsItem>) {
  return {
    currency: CURRENCY,
    value: toMoneyFloat(items.reduce((sum, item) => sum + item.price * item.quantity, 0)),
    items: items.map((item) => ({ ...item })),
  };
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
  pushEcommerce('view_item', itemsEcommerce([toAnalyticsItem(product, 1)]));
}

export function trackAddToCart(product: AnalyticsProduct | null | undefined, quantity = 1): void {
  if (!hasId(product)) return;
  pushEcommerce('add_to_cart', itemsEcommerce([toAnalyticsItem(product, quantity)]));
}

/** Several products viewed or added at once, as with a gift box. */
export function trackItems(event: 'view_item' | 'add_to_cart', items: ReadonlyArray<AnalyticsItem>): void {
  if (items.length === 0) return;
  pushEcommerce(event, itemsEcommerce(items));
}

export function trackAddToWishlist(product: AnalyticsProduct | null | undefined): void {
  if (!hasId(product)) return;
  pushEcommerce('add_to_wishlist', itemsEcommerce([toAnalyticsItem(product, 1)]));
}

export function trackViewCart(items: ReadonlyArray<AnalyticsItem>): void {
  if (items.length === 0) return;
  pushEcommerce('view_cart', itemsEcommerce(items));
}

/** The shopper starts checkout (checkout page, landing order form, quick-order modal). */
export function trackBeginCheckout(items: ReadonlyArray<AnalyticsItem>): void {
  if (items.length === 0) return;
  pushEcommerce('begin_checkout', itemsEcommerce(items));
}

/** The shopper sent valid delivery details. */
export function trackAddShippingInfo(items: ReadonlyArray<AnalyticsItem>): void {
  if (items.length === 0) return;
  pushEcommerce('add_shipping_info', itemsEcommerce(items));
}

/** The shopper submits checkout with a payment method (cod, card, wallet). */
export function trackAddPaymentInfo(paymentType: string, items: ReadonlyArray<AnalyticsItem>): void {
  pushEcommerce('add_payment_info', { payment_type: paymentType, ...itemsEcommerce(items) });
}

export interface CustomerDetails {
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  city?: string | null;
}

/**
 * The `user_data` sent with a purchase, for ad platform matching. Raw, trimmed values; the
 * phone in E.164 (+20...). Anything missing is left out.
 */
export function toUserData({ name, phone, email, city }: CustomerDetails): Record<string, string> {
  const userData: Record<string, string> = {};
  const local = phone ? normalizeEgyptianMobile(phone) : '';
  if (/^01\d{9}$/.test(local)) userData.phone_number = `+20${local.slice(1)}`;
  if (email?.trim()) userData.email = email.trim();
  const firstName = name?.trim().split(/\s+/)[0];
  if (firstName) userData.first_name = firstName;
  if (city?.trim()) userData.city = city.trim();
  return userData;
}

export interface PushPurchaseParams {
  orderId: string | number | null | undefined;
  /** Order total including shipping. */
  total: number;
  shipping: number;
  items: ReadonlyArray<AnalyticsItem>;
  customer?: CustomerDetails;
}

const PURCHASE_KEY_PREFIX = 'purchase_';
const sentOrderIds = new Set<string>();

/** Marks the order as reported; false when it already was (also after a reload of the tab). */
function claimPurchase(orderId: string): boolean {
  if (sentOrderIds.has(orderId)) return false;
  sentOrderIds.add(orderId);
  try {
    const key = `${PURCHASE_KEY_PREFIX}${orderId}`;
    if (window.sessionStorage.getItem(key)) return false;
    window.sessionStorage.setItem(key, '1');
  } catch {
    // Storage is blocked: the in-memory set still stops repeats on this page.
  }
  return true;
}

/**
 * A placed order. Sent once per order id. An order without an id or a positive total is still
 * sent (a lost sale is worse than an imperfect one) and logged.
 */
export function pushPurchase({ orderId, total, shipping, items, customer }: PushPurchaseParams): boolean {
  if (typeof window === 'undefined') return false;
  const id = String(orderId ?? '').trim();
  if (id && !claimPurchase(id)) return false;
  const value = toMoneyFloat(total);
  if (!id || value <= 0) logger.warn('Purchase reported with incomplete data', { orderId: id, value });

  const userData = customer ? toUserData(customer) : {};
  pushEcommerce(
    'purchase',
    {
      ...(id ? { transaction_id: id } : {}),
      value,
      currency: CURRENCY,
      shipping: toMoneyFloat(shipping),
      items: items.map((item) => ({
        item_id: String(item.item_id),
        item_name: String(item.item_name),
        item_brand: String(item.item_brand ?? ''),
        price: toMoneyFloat(item.price),
        quantity: toPositiveInt(item.quantity),
      })),
    },
    Object.keys(userData).length > 0 ? { user_data: userData } : {},
  );
  return true;
}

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
  pushDataLayer({
    event: 'virtual_page_view',
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  });
}

/**
 * Development only: with `?debug_dl=1`, prints every data layer push as a table. `user_data`
 * holds the shopper's phone and name, so it is never printed.
 */
export function installDataLayerDebug(): void {
  if (typeof window === 'undefined') return;
  if (new URLSearchParams(window.location.search).get('debug_dl') !== '1') return;

  const layer = (window.dataLayer = window.dataLayer || []);
  const push = layer.push.bind(layer);
  layer.push = (...entries: unknown[]) => {
    entries.forEach(printPush);
    return push(...entries);
  };
}

function printPush(entry: unknown): void {
  if (!entry || typeof entry !== 'object') return;
  const { ecommerce, user_data: userData, ...rest } = entry as Record<string, unknown>;
  const { items, ...totals } = (ecommerce ?? {}) as Record<string, unknown>;
  console.table({
    ...rest,
    ...totals,
    ...(ecommerce === null ? { ecommerce: null } : {}),
    ...(userData ? { user_data: '[hidden]' } : {}),
  });
  if (Array.isArray(items)) console.table(items);
}
