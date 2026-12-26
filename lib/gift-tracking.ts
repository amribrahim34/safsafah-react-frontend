/** The gift pages' events, to the data layer (for GTM) and PostHog. Never names, numbers or card text. */
import posthog from 'posthog-js';

export type GiftEvent = 'gift_page_view' | 'gift_box_select' | 'gift_whatsapp_click';

export function trackGift(name: GiftEvent, data: { gift_page: string; box_slug?: string; position?: number; price?: number }): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: name, ...data });
  posthog.capture(name, data);
}
