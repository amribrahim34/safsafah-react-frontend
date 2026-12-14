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
