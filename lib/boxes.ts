/** Pure helpers for gift boxes: no React or browser imports, so they are unit tested in Node. */
import type { BoxCard, GiftBox } from '../types/api/box.types';

export const CARD_NAME_MAX = 40;
export const CARD_MESSAGE_MAX = 150;
export const RECIPIENTS = ['mom', 'wife', 'fiancee', 'girlfriend', 'friend'] as const;
export type Recipient = (typeof RECIPIENTS)[number];

/** Skin types in the order the filter shows them, by the ids of the store's "skin" attribute. */
export const SKIN_TYPE_ORDER = [2, 1, 3, 4];

/** Today as Y-m-d in Cairo. */
export function cairoToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(now);
}

export type CardErrorKey = 'required' | 'tooLong' | 'datePassed' | 'phone' | null;

/** The same rules the server applies, so problems show before sending. */
export function cardFieldError(field: keyof BoxCard, card: BoxCard, minDate: string, isMobile: (value: string) => boolean): CardErrorKey {
  switch (field) {
    case 'cardFrom':
    case 'cardTo':
    case 'cardMessage': {
      const value = card[field].trim();
      if (!value) return 'required';
      return [...value].length > (field === 'cardMessage' ? CARD_MESSAGE_MAX : CARD_NAME_MAX) ? 'tooLong' : null;
    }
    case 'neededBy':
      if (!card.neededBy) return 'required';
      return card.neededBy < minDate ? 'datePassed' : null;
    case 'recipientPhone':
      if (!card.shipsToRecipient) return null;
      if (!card.recipientPhone?.trim()) return 'required';
      return isMobile(card.recipientPhone) ? null : 'phone';
    default:
      return null;
  }
}

export interface BoxTotals {
  /** Products at list price. */
  products: number;
  /** What product sales take off that. */
  saving: number;
  packaging: number;
}

/**
 * What the boxes in a cart add up to. Unavailable boxes count for nothing. A promo code replaces
 * product sales on the server, so with one applied there is no saving here.
 */
export function boxTotals(boxes: ReadonlyArray<GiftBox | null | undefined>, promoApplied = false): BoxTotals {
  const totals = { products: 0, saving: 0, packaging: 0 };
  for (const box of boxes) {
    if (!box?.available) continue;
    for (const { quantity, product } of box.items) {
      totals.products += product.price * quantity;
      if (!promoApplied) totals.saving += (product.price - product.finalPrice) * quantity;
    }
    totals.packaging += box.packagingPrice;
  }
  return totals;
}

/** The box's products as analytics items. Packaging is not a product and is never sent. */
export function boxAnalyticsProducts(box: GiftBox) {
  return box.items.map(({ quantity, product }) => ({
    quantity,
    product: {
      id: product.id,
      sku: product.sku ?? undefined,
      nameEn: product.nameEn,
      nameAr: product.nameAr,
      price: product.price,
      finalPrice: product.finalPrice,
      brand: box.brand ? { nameEn: box.brand.nameEn } : undefined,
    },
  }));
}

/** True while the date (YYYY-MM-DD) is in the Christmas season,, up to 7 January. */
export function isChristmasSeason(day: string): boolean {
  const monthDay = day.slice(5);
  return monthDay >= '11-01' || monthDay <= '01-07';
}
