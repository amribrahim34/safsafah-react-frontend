/**
 * Delivery promise for Egypt, in one place. Orders are placed with the supplier after the
 * customer orders (dropshipping), so handling is 1-2 days, not same-day. Handling plus
 * transit adds up to the "3-7 days" shown to customers (settings: deliveryWindowEn/Ar).
 * The Merchant Center feed must use the same numbers (config/feeds.php in the API).
 */
export const HANDLING_DAYS = { min: 1, max: 2 } as const;
export const TRANSIT_DAYS = { min: 2, max: 5 } as const;

export const TOTAL_DELIVERY_DAYS = {
  min: HANDLING_DAYS.min + TRANSIT_DAYS.min,
  max: HANDLING_DAYS.max + TRANSIT_DAYS.max,
} as const;
