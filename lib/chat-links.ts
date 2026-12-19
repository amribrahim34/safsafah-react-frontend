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
  if (section === 'quize') return 'hidden';
  if (section === 'product') return 'lift-always';
  if (section === 'cart' || section === 'checkout' || section === 'landing') return 'lift-mobile';
  return 'default';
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

/** Page address to attach to a chat message: no #fragment, which only matters inside the browser. */
export function pageUrlForChat(href: string | null | undefined): string {
  if (!href) return '';
  return href.split('#')[0];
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

const FACEBOOK_HOSTS = new Set(['facebook.com', 'www.facebook.com', 'm.facebook.com', 'web.facebook.com', 'fb.com', 'www.fb.com']);
/** First path segments that are Facebook sections, not the page's own name. */
const FACEBOOK_SECTIONS = new Set(['pages', 'people', 'p', 'profile.php', 'share', 'groups', 'public']);

/**
 * The page name or numeric ID that m.me needs, taken from the Facebook page address saved in the
 * site settings. Returns null when the address is not a Facebook page link.
 *   facebook.com/safsafah               -> safsafah
 *   facebook.com/profile.php?id=1000123 -> 1000123
 *   facebook.com/people/Safsafah/615512 -> 615512
 *   facebook.com/p/Safsafah-615512/     -> 615512
 */
export function messengerHandle(facebookUrl: string | null | undefined): string | null {
  const raw = facebookUrl?.trim();
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  if (!FACEBOOK_HOSTS.has(url.hostname.toLowerCase())) return null;

  const idParam = url.searchParams.get('id');
  if (idParam && /^\d{5,}$/.test(idParam)) return idParam;

  const segments = url.pathname.split('/').filter(Boolean);
  if (segments.length === 0) return null;

  if (FACEBOOK_SECTIONS.has(segments[0].toLowerCase())) {
    // Numeric ID at the end of the path, either on its own or after a dash.
    for (const segment of [...segments].reverse()) {
      const match = segment.match(/(?:^|-)(\d{8,})$/);
      if (match) return match[1];
    }
    return null;
  }

  return /^[A-Za-z0-9.\-_]+$/.test(segments[0]) ? segments[0] : null;
}

export function buildMessengerUrl(facebookUrl: string | null | undefined): string | null {
  const handle = messengerHandle(facebookUrl);
  return handle ? `https://m.me/${encodeURIComponent(handle)}` : null;
}
