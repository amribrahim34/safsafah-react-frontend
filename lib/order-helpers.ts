import { ApiException } from '@/lib/api';
import { purchase as fbPurchase } from '@/lib/fbpixel';
import {
  mapOrderItemsToPurchaseItems,
  pushPurchase,
  type OrderItemLike,
  type PurchaseItem,
} from '@/lib/gtmPurchase';
import type { User } from '@/types';
import type { ApiUserProfile } from '@/types/models/user';
import { trackTikTokItems } from '@/lib/tiktok-pixel';

/** The order fields the tracking code reads; the API returns more. */
export interface TrackableOrder {
  id?: string | number;
  total?: number | string;
  shipping?: number | string;
  items?: OrderItemLike[];
  payment?: {
    status?: string;
  };
}

/** Turns the user returned with a guest order into the app's signed-in user shape. */
export function toAuthUser(apiUser: ApiUserProfile): User {
  return {
    id: apiUser.id.toString(),
    name: apiUser.name,
    email: apiUser.email,
    phone: apiUser.mobile,
    tier: 'Bronze',
    points: apiUser.points,
    addresses: apiUser.addresses,
  };
}

const numberOr = (value: unknown, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

interface TrackPurchaseParams {
  order: TrackableOrder | null | undefined;
  /** Used when the API response has no (or an unreadable) total / shipping. */
  fallbackTotal: number;
  fallbackShipping: number;
  /** Used when the API response has no line items. */
  fallbackItems: PurchaseItem[];
}

/**
 * Reports an accepted order to Meta Pixel and Google Tag Manager, preferring server totals.
 * TikTok receives PlaceAnOrder here and Purchase only when payment is confirmed complete.
 */
export function trackPurchase({
  order,
  fallbackTotal,
  fallbackShipping,
  fallbackItems,
}: TrackPurchaseParams): { total: number; shipping: number } {
  const total = numberOr(order?.total, fallbackTotal);
  const shipping = numberOr(order?.shipping, fallbackShipping);

  fbPurchase(order?.id, total);

  const itemsFromApi = mapOrderItemsToPurchaseItems(order?.items);
  const items = itemsFromApi.length > 0 ? itemsFromApi : fallbackItems;
  const tiktokItems = items.map((item) => ({
    id: item.item_id,
    nameEn: item.item_name,
    price: item.price,
    quantity: item.quantity,
  }));
  trackTikTokItems('PlaceAnOrder', tiktokItems, total);
  if (order?.payment?.status?.toLowerCase() === 'completed') {
    trackTikTokItems('Purchase', tiktokItems, total);
  }

  pushPurchase({
    orderId: order?.id,
    total,
    shipping,
    items,
  });

  return { total, shipping };
}

/**
 * A readable message for a failed order request.
 *
 * `offline` is used when the request never got an answer (no status code): the client's own
 * text for that case is English-only.
 */
export function getOrderErrorMessage(err: unknown, copy: { offline: string; fallback: string }): string {
  if (err instanceof ApiException) {
    if (!err.statusCode) return copy.offline;
    if (err.errors && Object.keys(err.errors).length > 0) {
      return Object.values(err.errors).flat().join('\n');
    }
    return err.message;
  }
  return err instanceof Error ? err.message : copy.fallback;
}
