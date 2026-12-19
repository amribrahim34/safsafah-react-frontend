/**
 * Helpers for the share buttons. No React or browser imports, so they can be unit tested in Node.
 */

export type ShareNetwork = 'whatsapp' | 'telegram' | 'facebook' | 'x';

/** Order the networks are shown in. Instagram has no web share link: phones reach it through the native share sheet. */
export const SHARE_NETWORKS: readonly ShareNetwork[] = ['whatsapp', 'telegram', 'facebook', 'x'];

const FALLBACK_SITE_URL = 'https://safsafah.com';

/** Public site address without a trailing slash. */
export function siteOrigin(configured?: string | null): string {
  const value = configured?.trim().replace(/\/+$/, '');
  return value || FALLBACK_SITE_URL;
}

/**
 * Absolute, shareable address for a page. Accepts a path ("/ar/product/x") or a full URL; the query
 * string and #fragment are dropped, since filters, pages and tracking parameters are not what the
 * recipient should land on.
 */
export function absoluteShareUrl(pathOrUrl: string, origin: string = siteOrigin()): string {
  const base = origin.replace(/\/+$/, '');
  const isAbsolute = /^https?:\/\//i.test(pathOrUrl);
  const withoutExtras = pathOrUrl.split('#')[0].split('?')[0];
  if (isAbsolute) return withoutExtras;
  return `${base}${withoutExtras.startsWith('/') ? '' : '/'}${withoutExtras}`;
}

/** Link that opens the network's own share screen with the page already filled in. */
export function buildShareHref(network: ShareNetwork, url: string, title: string): string {
  const u = encodeURIComponent(url);
  const text = encodeURIComponent(title);
  switch (network) {
    case 'whatsapp':
      return `https://wa.me/?text=${encodeURIComponent(title ? `${title}\n${url}` : url)}`;
    case 'telegram':
      return `https://t.me/share/url?url=${u}&text=${text}`;
    case 'facebook':
      return `https://www.facebook.com/sharer/sharer.php?u=${u}`;
    case 'x':
      return `https://twitter.com/intent/tweet?text=${text}&url=${u}`;
  }
}
