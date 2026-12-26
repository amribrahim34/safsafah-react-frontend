/**
 * Gift wheel helpers with no React or browser imports, so they can be unit tested in Node.
 */

/** Sections where the wheel never opens by itself: buying, signing in, and ad landing pages. */
const NO_AUTO_OPEN_SECTIONS = new Set(['cart', 'checkout', 'login', 'signup', 'landing', 'wallet-payment', 'quize', 'gifts']);

/**
 * Sections where the floating gift button is not drawn, because the page has its own bar
 * pinned to the bottom of the screen (or is a step where it would only distract).
 */
const NO_BUTTON_SECTIONS = new Set([
  'cart', 'checkout', 'login', 'signup', 'landing', 'wallet-payment', 'quize', 'product', 'gifts',
]);

const LOCALES = new Set(['ar', 'en']);

function sectionOf(pathname: string | null | undefined): string {
  if (!pathname) return '';
  const [, first, second] = pathname.split('/');
  return (LOCALES.has(first) ? second : first) ?? '';
}

export function canAutoOpenOn(pathname: string | null | undefined): boolean {
  return !NO_AUTO_OPEN_SECTIONS.has(sectionOf(pathname));
}

export function showsButtonOn(pathname: string | null | undefined): boolean {
  return !NO_BUTTON_SECTIONS.has(sectionOf(pathname));
}

const BLOCKED_DOMAINS = new Set([
  'example.com', 'example.org', 'example.net', 'test.com', 'test.net', 'test.org',
  'email.com', 'mail.test', 'domain.com', 'localhost', 'guest.safsafah.com',
  'mailinator.com', 'yopmail.com', 'tempmail.com', '10minutemail.com', 'guerrillamail.com',
]);
const BLOCKED_TLDS = new Set(['test', 'example', 'invalid', 'localhost', 'local']);
const BLOCKED_LOCAL_PARTS = new Set([
  'noemail', 'no-email', 'no_email', 'no.email', 'nomail', 'no-mail', 'none', 'null', 'nil', 'na',
  'n-a', 'test', 'tester', 'testing', 'email', 'mail', 'example', 'fake', 'dummy', 'asdf', 'xxx',
  'abc', 'noreply', 'no-reply', 'donotreply',
]);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Mirrors the server's App\Rules\RealEmail, so the shopper hears about a bad address before spinning. */
export function isUsableEmail(raw: string | null | undefined): boolean {
  const email = (raw ?? '').trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email)) return false;
  const [local, domain] = email.split('@');
  const tld = domain.slice(domain.lastIndexOf('.') + 1);
  return !(
    BLOCKED_DOMAINS.has(domain) ||
    domain.endsWith('.guest.safsafah.com') ||
    BLOCKED_TLDS.has(tld) ||
    BLOCKED_LOCAL_PARTS.has(local)
  );
}

/**
 * The wheel's rotation (degrees, clockwise) that brings slice `index` of `count` under the pointer
 * at the top, after at least `turns` full turns past `current`. Slice 0 starts at the top and
 * slices go clockwise. `offset` in [-0.5, 0.5] moves the stop inside the slice so it does not
 * always land dead centre.
 */
export function rotationFor(index: number, count: number, current: number, turns = 6, offset = 0): number {
  const segment = 360 / count;
  const sliceAngle = (index + 0.5 + Math.max(-0.4, Math.min(0.4, offset))) * segment;
  const base = Math.ceil(current / 360) * 360 + turns * 360;
  return base + (360 - sliceAngle);
}

/** Black or white, whichever reads better on the given background. */
export function textColorFor(hex: string | null | undefined): '#16302D' | '#FFFFFF' {
  const value = (hex ?? '').replace('#', '');
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return '#16302D';
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const luminance = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return luminance > 0.4 ? '#16302D' : '#FFFFFF';
}

/** Fallback slice colours (brand palette) for prizes saved without one. */
export const SLICE_PALETTE = ['#EAF4F2', '#237971', '#FAF7F2', '#28A69E', '#FFFFFF', '#FF4757'];

/** localStorage keys. */
export const GIFT_WHEEL_STATE_KEY = 'gift_wheel_state';
export const GIFT_WHEEL_FIRST_SEEN_KEY = 'gift_wheel_first_seen';
export const GIFT_WHEEL_RESULT_KEY = 'gift_wheel_result';

/**
 * The saved spin result (JSON) after an order was placed with `usedCode`. A won code works once,
 * and the wheel replays the saved result without asking the server, so it must stop offering it.
 * Returns null when there is nothing to change.
 */
export function withCodeUsed(saved: string | null, usedCode: string | null | undefined): string | null {
  if (!saved || !usedCode) return null;
  try {
    const result = JSON.parse(saved) as { code?: string | null } | null;
    if (result?.code?.toUpperCase() !== usedCode.toUpperCase()) return null;
    return JSON.stringify({ ...result, code: null, code_status: 'used' });
  } catch {
    return null;
  }
}

/** Seconds after the first visit before the wheel opens by itself. */
export const AUTO_OPEN_DELAY_MS = 20_000;
