export interface TikTokProductData {
  id: number | string;
  nameEn?: string | null;
  nameAr?: string | null;
  price?: number | null;
  finalPrice?: number | null;
}

export interface TikTokLineItem extends TikTokProductData {
  quantity: number;
}

type TikTokEventName =
  | 'ViewContent'
  | 'AddToWishlist'
  | 'Search'
  | 'AddToCart'
  | 'InitiateCheckout'
  | 'AddPaymentInfo'
  | 'PlaceAnOrder'
  | 'CompleteRegistration'
  | 'Purchase';

interface TikTokEventProperties {
  contents?: Array<{
    content_id: string;
    content_type: 'product';
    content_name?: string;
    price?: number;
    quantity: number;
  }>;
  value?: number;
  currency?: 'EGP';
  search_string?: string;
}

declare global {
  interface Window {
    ttq?: {
      page?: () => void;
      track?: (event: TikTokEventName, properties?: TikTokEventProperties) => void;
    };
  }
}

export function trackTikTokPageView(): void {
  if (typeof window !== 'undefined') {
    window.ttq?.page?.();
  }
}

export function trackTikTokEvent(
  event: TikTokEventName,
  properties?: TikTokEventProperties,
): void {
  if (typeof window !== 'undefined') {
    window.ttq?.track?.(event, properties);
  }
}

export function trackTikTokItems(
  event: TikTokEventName,
  items: readonly TikTokLineItem[],
  value?: number,
): void {
  const contents = items.map((item) => {
    const itemPrice = item.finalPrice ?? item.price;
    const contentName = item.nameEn?.trim() || item.nameAr?.trim();

    return {
      content_id: String(item.id),
      content_type: 'product' as const,
      ...(contentName ? { content_name: contentName } : {}),
      ...(typeof itemPrice === 'number' && Number.isFinite(itemPrice)
        ? { price: itemPrice }
        : {}),
      quantity: item.quantity,
    };
  });

  trackTikTokEvent(event, {
    contents,
    ...(typeof value === 'number' && Number.isFinite(value)
      ? { value, currency: 'EGP' as const }
      : {}),
  });
}

export function trackTikTokProduct(
  event: 'ViewContent' | 'AddToWishlist' | 'AddToCart',
  product: TikTokProductData,
  quantity = 1,
): void {
  const price = product.finalPrice ?? product.price;
  const value = typeof price === 'number' && Number.isFinite(price)
    ? price * quantity
    : undefined;

  trackTikTokItems(event, [{ ...product, quantity }], value);
}

export function trackTikTokSearch(query: string): void {
  const trimmedQuery = query.trim();
  const searchString = trimmedQuery
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '')
    .replace(/\+?\d[\d\s().-]{6,}\d/g, '')
    .trim();

  trackTikTokEvent('Search', {
    ...(searchString ? { search_string: searchString } : {}),
  });
}
