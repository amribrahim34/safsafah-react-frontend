/**
 * GTM dataLayer events for sign-in and sign-up (GA4 recommended event names).
 * Tags in Google Tag Manager decide where these go; no pixel is called from here.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export type AuthMethod = 'google';

export function pushAuthEvent(isNewUser: boolean, method: AuthMethod): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: isNewUser ? 'sign_up' : 'login', method });
}
