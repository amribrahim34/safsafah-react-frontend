export interface PurchaseItem {
  item_id: string;
  item_name: string;
  item_brand: string;
  price: number;
  quantity: number;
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

export function toMoneyFloat(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Number(num.toFixed(2));
}

export function toPositiveInt(value: unknown): number {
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

/** Reads an API amount (number or formatted string such as "1,250.00"); null when there is none. */
export function toAmount(value: unknown): number | null {
  const text = typeof value === 'string' ? value.replace(/[^\d.-]/g, '') : value;
  if (text === '' || text === null || text === undefined) return null;
  const num = Number(text);
  return Number.isFinite(num) ? num : null;
}

/** The amounts of a placed order, as the API may send them. */
export interface OrderAmountsLike {
  total?: number | string | null;
  subtotal?: number | string | null;
  discount?: number | string | null;
  pointsDiscount?: number | string | null;
  items?: ReadonlyArray<OrderItemLike>;
}

interface ResolvePurchaseTotalParams {
  order: OrderAmountsLike | null | undefined;
  /** What the page showed the shopper. */
  fallbackTotal: number;
  shipping: number;
  /** The lines the page ordered, priced after product discounts. */
  items: ReadonlyArray<{ price: number; quantity: number }>;
}

const lineTotal = (lines: ReadonlyArray<{ price: unknown; quantity: unknown }>): number =>
  lines.reduce((sum: number, line) => sum + (toAmount(line.price) ?? 0) * (toAmount(line.quantity) ?? 0), 0);

/**
 * The order total to report: the server's `total`, else items + shipping - discount from the
 * server's figures (its item prices are before discounts), else the page's total, else the
 * page's items plus shipping. Returns 0 only when none of these is above 0.
 */
export function resolvePurchaseTotal({ order, fallbackTotal, shipping, items }: ResolvePurchaseTotalParams): number {
  const serverGross =
    toAmount(order?.subtotal) ||
    lineTotal((order?.items ?? []).map((item) => ({ price: item.unitPrice, quantity: item.quantity })));
  const serverTotal = serverGross
    ? serverGross + shipping - (toAmount(order?.discount) ?? 0) - (toAmount(order?.pointsDiscount) ?? 0)
    : 0;
  const pageItems = lineTotal(items);

  const candidates = [toAmount(order?.total), serverTotal, fallbackTotal, pageItems ? pageItems + shipping : 0];
  const total = candidates.find((amount) => amount !== null && amount > 0) ?? 0;
  return toMoneyFloat(total);
}
