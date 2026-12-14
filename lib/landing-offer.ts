/**
 * What a landing page may say about buying its product. It always comes from the backend,
 * which is also what an order is charged, so the page never promises another price.
 *
 * No framework imports, so it runs in plain Node tests.
 */
export interface LandingOffer {
  /** False when the backend has no such product: nothing to price or order. */
  listed: boolean;
  inStock: boolean;
  /** What the shopper pays now, in EGP. */
  price: number;
  /** Price before the discount. Equals `price` when there is no running discount. */
  originalPrice: number;
  /** Whole percent off, 0 when there is no running discount. */
  discountPercentage: number;
  /**
   * How the backend names the product. Analytics uses it so item ids match the product feed
   * and the order the API returns; page copy does not.
   */
  catalog?: { sku?: string; brand?: string; nameEn?: string };
}

export const UNLISTED_OFFER: LandingOffer = {
  listed: false,
  inStock: false,
  price: 0,
  originalPrice: 0,
  discountPercentage: 0,
};

/** Reads `GET /products/{id}`. Returns null when the response has no usable price. */
export function offerFromApiProduct(raw: unknown): LandingOffer | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const { price, finalPrice, inStock, sku, brand, nameEn } = raw as Record<string, unknown>;

  const originalPrice = Number(price);
  const current = Number(finalPrice ?? price);
  if (!(originalPrice > 0) || !(current > 0)) return null;

  const discounted = current < originalPrice;
  const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : undefined);
  const catalog = {
    sku: text(sku),
    brand: text((brand as { nameEn?: unknown } | null | undefined)?.nameEn),
    nameEn: text(nameEn),
  };

  return {
    ...(Object.values(catalog).some(Boolean) ? { catalog } : {}),
    listed: true,
    inStock: inStock !== false,
    price: current,
    originalPrice: discounted ? originalPrice : current,
    discountPercentage: discounted ? Math.round((1 - current / originalPrice) * 100) : 0,
  };
}

export const isOrderable = (offer: LandingOffer): boolean => offer.listed && offer.inStock;

/** The price phrase used in meta descriptions, with a leading space. Empty when unlisted. */
export function offerPriceText(offer: LandingOffer, isAr: boolean): string {
  if (!offer.listed) return '';
  const { price, originalPrice, discountPercentage } = offer;
  if (discountPercentage === 0) return isAr ? ` بسعر ${price} جنيه` : ` for ${price} EGP`;
  return isAr
    ? ` بسعر ${price} جنيه فقط (بدلاً من ${originalPrice} جنيه بخصم ${discountPercentage}٪)`
    : ` for ${price} EGP (was ${originalPrice} EGP, save ${discountPercentage}%)`;
}
