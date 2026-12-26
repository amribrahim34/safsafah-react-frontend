/**
 * Where to send people after they sign in, and when a 401 should bounce them to login.
 *
 * Until now every 401 cleared the session and sent the browser to /login with no way back, so
 * a guest who tapped "checkout" or "apply promo code" lost their place and had to find the
 * cart again. These helpers keep the destination in a `next` query parameter.
 */

const LOCALE_PREFIX = /^\/(ar|en)(?=\/|$)/;

/**
 * Returns a safe in-site path (without the locale prefix) from a `next` value, or null.
 * Only plain same-site paths are allowed, so the login page can never be used as an open
 * redirect to another website.
 */
export function safeNextPath(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let value = raw.trim();
  try {
    value = decodeURIComponent(value);
  } catch {
    return null;
  }
  if (!value.startsWith('/')) return null;
  // "//evil.com", "/\evil.com" and anything with a scheme or control characters.
  if (value.startsWith('//') || value.includes('\\') || /[\u0000-\u001f]/.test(value)) return null;
  if (/^\/[a-z][a-z0-9+.-]*:/i.test(value)) return null;

  const withoutLocale = value.replace(LOCALE_PREFIX, '');
  return withoutLocale === '' ? '/' : withoutLocale;
}

/** `/login?next=/cart` style URL, with the locale prefix. */
export function buildAuthUrl(
  page: 'login' | 'signup',
  locale: 'ar' | 'en',
  next?: string | null,
): string {
  const safe = safeNextPath(next ?? null);
  const base = `/${locale}/${page}`;
  return safe && safe !== '/' ? `${base}?next=${encodeURIComponent(safe)}` : base;
}

/**
 * A 401 from a guest (no token sent) on a cart call just means "you are not signed in".
 * It is not an expired session, so it must not wipe anything or navigate away: the page
 * decides what to tell the shopper. Everything else keeps the old behaviour.
 */
export function shouldRedirectToLoginOn401(args: {
  hadToken: boolean;
  url: string | undefined;
}): boolean {
  const path = (args.url ?? '').split('?')[0];
  // A 401 from a sign-in endpoint means the credentials were refused, not that a session expired:
  // the sign-in page shows the error itself.
  if (/^\/?auth\/(login|register|google|forgot-password|reset-password)$/.test(path)) return false;
  // The quiz questions are public. A guest who gets refused is not an expired session: never
  // wipe anything or pop the sign-in window over a quiz they are allowed to take.
  if (!args.hadToken && /^\/?beauty-questionnaire$/.test(path)) return false;
  if (args.hadToken) return true;
  return !/^\/?cart(\/|$)/.test(path);
}

/**
 * Whether an expired session should also open the sign-in window. Adding to the cart carries on
 * as a guest, and the reads the site makes by itself must not interrupt her.
 */
export function shouldPromptSignInOn401({ url, method }: { url?: string; method?: string }): boolean {
  const path = (url ?? '').split('?')[0];
  if (/^\/?cart(\/(items|boxes)(\/|$)|$)/.test(path)) return false;
  return !((method ?? 'get').toLowerCase() === 'get' && /^\/?(wishlist|profile|points)$/.test(path));
}

/** Where to go after signing in: the `next` query parameter of the current page, else home. */
export function readNextFromLocation(): string {
  if (typeof window === 'undefined') return '/';
  return safeNextPath(new URLSearchParams(window.location.search).get('next')) ?? '/';
}

/** True on the /login, /signup and /forgot-password links (with or without the locale prefix). */
export function isAuthRoutePath(pathname: string): boolean {
  return /^(\/(ar|en))?\/(login|signup|forgot-password)\/?$/.test(pathname);
}
