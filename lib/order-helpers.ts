import { ApiException } from '@/lib/api';
import { purchase as fbPurchase } from '@/lib/fbpixel';
import {
  mapOrderItemsToPurchaseItems,
  pushPurchase,
  type OrderItemLike,
  type PurchaseItem,
} from '@/lib/gtmPurchase';
import type { User } from '@/types';
import type { GuestOrderResponse } from '@/types/models/order';

/** The order fields the tracking code reads; the API returns more. */
export interface TrackableOrder {
  id?: string | number;
  total?: number | string;
  shipping?: number | string;
  items?: OrderItemLike[];
}

/** Turns the user returned with a guest order into the app's signed-in user shape. */
export function toAuthUser(apiUser: GuestOrderResponse['user']): User {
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
 * Reports a completed order to Meta Pixel and Google Tag Manager, preferring what the server
 * says it charged over what the page computed. Returns the amounts that were reported.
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
  pushPurchase({
    orderId: order?.id,
    total,
    shipping,
    items: itemsFromApi.length > 0 ? itemsFromApi : fallbackItems,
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
