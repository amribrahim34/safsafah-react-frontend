/**
 * Helpers for the floating chat widget. No React or browser imports, so they can be unit tested
 * in Node.
 */

const LOCALES = new Set(['ar', 'en']);

/**
 * How the widget sits relative to the page's own fixed bars:
 * - `default`: nothing else is pinned to the bottom (the mobile tab bar is dealt with in CSS).
 * - `lift-always`: a bar is pinned to the bottom on every screen size (product page).
 * - `lift-mobile`: a bar is pinned to the bottom on phones only (cart, checkout, landing pages).
 * - `hidden`: the page is a focused flow where the widget would only get in the way.
 */
export type ChatPlacement = 'default' | 'lift-always' | 'lift-mobile' | 'hidden';

export function chatPlacementFor(pathname: string | null | undefined): ChatPlacement {
  if (!pathname) return 'default';
  const [, first, second] = pathname.split('/');
  const section = (LOCALES.has(first) ? second : first) ?? '';
  // Gift pages have their own WhatsApp button, and a floating one would cover prices and buttons.
  if (section === 'quize' || section === 'gifts') return 'hidden';
  if (section === 'product') return 'lift-always';
  if (section === 'cart' || section === 'checkout' || section === 'landing') return 'lift-mobile';
  if (section === 'boxes' && pathname.split('/')[LOCALES.has(first) ? 3 : 2]) return 'lift-mobile';
  return 'default';
}

/** The message already written when WhatsApp opens: a price question where a product is on screen. */
export function chatMessageKeyFor(pathname: string | null | undefined): 'priceMessage' | 'defaultMessage' {
  const [, first, second] = (pathname ?? '').split('/');
  const section = (LOCALES.has(first) ? second : first) ?? '';
  return section === 'product' || section === 'landing' ? 'priceMessage' : 'defaultMessage';
}

/**
 * Digits only, in international form without "+" or "00", as wa.me expects.
 * Egyptian local numbers ("01012345678") get the country code added.
 */
export function whatsappNumber(raw: string | null | undefined): string {
  let digits = (raw ?? '').replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (/^0\d{10}$/.test(digits)) digits = `2${digits}`;
  return digits;
}

export function buildWhatsAppUrl(
  number: string | null | undefined,
  message: string,
  pageUrl: string,
  pageLabel: string,
): string | null {
  const digits = whatsappNumber(number);
  if (digits.length < 8) return null;
  const parts = [message.trim()];
  if (pageUrl) parts.push(`${pageLabel} ${pageUrl}`);
  return `https://wa.me/${digits}?text=${encodeURIComponent(parts.join('\n\n'))}`;
}
