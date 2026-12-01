declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export interface PurchaseItem {
  item_id: string;
  item_name: string;
  item_brand: string;
  price: number;
  quantity: number;
}

export interface PushPurchaseParams {
  orderId: string | number | null | undefined;
  total: number;
  shipping: number;
  items: PurchaseItem[];
}

export interface OrderItemBrandLike {
  nameEn?: string | null;
  nameAr?: string | null;
}

export interface OrderItemProductLike {
  id: number | string;
  sku?: string | null;
  nameEn?: string | null;
  nameAr?: string | null;
  brand?: OrderItemBrandLike | string | null;
  price?: number | string | null;
  finalPrice?: number | string | null;
}

export interface OrderItemLike {
  quantity: number | string;
  unitPrice?: number | string | null;
  product?: OrderItemProductLike | null;
}

const STORAGE_KEY_PREFIX = 'gtm_purchase_sent:';
const sentOrderIds = new Set<string>();

function toMoneyFloat(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Number(num.toFixed(2));
}

function toPositiveInt(value: unknown): number {
  const num = Math.trunc(Number(value));
  return Number.isFinite(num) && num > 0 ? num : 1;
}

/**
 * Matches GoogleMerchantFeedService.php `<g:id>` format:
 * uses trimmed `sku` when non-empty, otherwise `'P' + product.id`.
 */
export function resolveMerchantItemId(
  productId: number | string,
  sku?: string | null
): string {
  const trimmedSku = typeof sku === 'string' ? sku.trim() : '';
  return trimmedSku ? trimmedSku : `P${String(productId)}`;
}

function resolveBrandName(brand: OrderItemBrandLike | string | null | undefined): string {
  if (typeof brand === 'string') {
    return brand.trim();
  }
  if (brand && typeof brand === 'object') {
    return brand.nameEn?.trim() || brand.nameAr?.trim() || '';
  }
  return '';
}

/**
 * Maps a product-like object into a GA4/Merchant Center ecommerce item.
 */
export function mapProductToEcommerceItem(
  product: OrderItemProductLike,
  quantity = 1,
  unitPriceOverride?: number | string | null
): PurchaseItem {
  const unitPrice = product.finalPrice ?? unitPriceOverride ?? product.price ?? 0;

  return {
    item_id: resolveMerchantItemId(product.id, product.sku),
    item_name: product.nameEn?.trim() || product.nameAr?.trim() || '',
    item_brand: resolveBrandName(product.brand),
    price: toMoneyFloat(unitPrice),
    quantity: toPositiveInt(quantity),
  };
}

/**
 * Maps Laravel `OrderItemResource` entries (which embed `product.sku`, `product.brand`, and `product.finalPrice`)
 * into GA4/Merchant Center `purchase` items.
 */
export function mapOrderItemsToPurchaseItems(
  orderItems: ReadonlyArray<OrderItemLike> | null | undefined
): PurchaseItem[] {
  if (!Array.isArray(orderItems) || orderItems.length === 0) {
    return [];
  }

  return orderItems.flatMap((item): PurchaseItem[] => {
    const product = item?.product;
    if (!product || product.id === undefined || product.id === null) {
      return [];
    }

    return [mapProductToEcommerceItem(product, toPositiveInt(item.quantity), item.unitPrice)];
  });
}

function hasAlreadySent(orderId: string): boolean {
  if (sentOrderIds.has(orderId)) {
    return true;
  }

  try {
    if (window.sessionStorage.getItem(`${STORAGE_KEY_PREFIX}${orderId}`) === '1') {
      sentOrderIds.add(orderId);
      return true;
    }
  } catch {
    // Ignore storage access errors in restricted browser contexts.
  }

  return false;
}

function markAsSent(orderId: string): void {
  sentOrderIds.add(orderId);

  try {
    window.sessionStorage.setItem(`${STORAGE_KEY_PREFIX}${orderId}`, '1');
  } catch {
    // Ignore storage access errors in restricted browser contexts.
  }
}

/**
 * Pushes a single GA4/Google Ads `purchase` event with cart items to `window.dataLayer`.
 * Guarded per `orderId` across React strict mode, re-renders, and retries.
 */
export function pushPurchase({
  orderId,
  total,
  shipping,
  items,
}: PushPurchaseParams): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  if (orderId === undefined || orderId === null) {
    return false;
  }

  const normalizedOrderId = String(orderId).trim();
  if (!normalizedOrderId || hasAlreadySent(normalizedOrderId)) {
    return false;
  }

  const normalizedItems: PurchaseItem[] = items.map((item) => ({
    item_id: String(item.item_id),
    item_name: String(item.item_name),
    item_brand: String(item.item_brand ?? ''),
    price: toMoneyFloat(item.price),
    quantity: toPositiveInt(item.quantity),
  }));

  markAsSent(normalizedOrderId);

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push({
    event: 'purchase',
    ecommerce: {
      transaction_id: normalizedOrderId,
      value: toMoneyFloat(total),
      currency: 'EGP',
      shipping: toMoneyFloat(shipping),
      items: normalizedItems,
    },
  });

  return true;
}

/**
 * Pushes a GA4 `view_item` event to `window.dataLayer` with the same Merchant item shape.
 */
export function pushViewItem(product: OrderItemProductLike | null | undefined): void {
  if (typeof window === 'undefined' || !product || product.id === undefined || product.id === null) {
    return;
  }

  const item = mapProductToEcommerceItem(product, 1);

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push({
    event: 'view_item',
    ecommerce: {
      currency: 'EGP',
      value: item.price,
      items: [item],
    },
  });
}

/**
 * Pushes a GA4 `add_to_cart` event to `window.dataLayer` with the same Merchant item shape.
 */
export function pushAddToCart(
  product: OrderItemProductLike | null | undefined,
  quantity = 1
): void {
  if (typeof window === 'undefined' || !product || product.id === undefined || product.id === null) {
    return;
  }

  const item = mapProductToEcommerceItem(product, quantity);

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push({
    event: 'add_to_cart',
    ecommerce: {
      currency: 'EGP',
      value: toMoneyFloat(item.price * item.quantity),
      items: [item],
    },
  });
}
