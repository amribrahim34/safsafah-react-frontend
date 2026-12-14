import { ApiException } from '@/lib/api';
import {
  mapOrderItemsToPurchaseItems,
  type OrderItemLike,
  type PurchaseItem,
} from '@/lib/gtmPurchase';
import { pushPurchase, type CustomerDetails } from '@/lib/analytics';
import type { User } from '@/types';
import type { ApiUserProfile } from '@/types/models/user';

/** The order fields the tracking code reads; the API returns more. */
export interface TrackableOrder {
  id?: string | number;
  total?: number | string;
  shipping?: number | string;
  items?: OrderItemLike[];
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
  /** What the shopper typed in the order form, sent as `user_data`. */
  customer: CustomerDetails;
}

/**
 * Reports a placed order to the GTM data layer (`purchase`), preferring what the server says
 * it charged over what the page computed. GTM forwards it to GA4, Google Ads, Meta and TikTok.
 * Most orders are cash on delivery, so the order itself counts as the purchase.
 * Returns the amounts that were reported.
 */
export function trackPurchase({
  order,
  fallbackTotal,
  fallbackShipping,
  fallbackItems,
  customer,
}: TrackPurchaseParams): { total: number; shipping: number } {
  const total = numberOr(order?.total, fallbackTotal);
  const shipping = numberOr(order?.shipping, fallbackShipping);

  const itemsFromApi = mapOrderItemsToPurchaseItems(order?.items);
  const items = itemsFromApi.length > 0 ? itemsFromApi : fallbackItems;
  pushPurchase({
    orderId: order?.id,
    total,
    shipping,
    items,
    customer,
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
