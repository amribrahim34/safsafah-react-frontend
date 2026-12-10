/**
 * Pure helpers for "this URL's slug is not the current one" redirects.
 * No framework imports on purpose, so they can be unit-tested with plain Node.
 *
 * The backend answers old slugs with the entity's CURRENT data, so the page only has to
 * compare the requested slug with the canonical one and redirect once. That keeps every
 * old URL at a single hop however many times the slug changed.
 */

export type RawSearchParams = Record<string, string | string[] | undefined>;

export interface CanonicalRedirectInput {
  locale: string;
  /** Route segment, e.g. "product", "category", "brand", "ingredient", "concern", "blog". */
  section: string;
  /** The slug from the URL (percent-encoded or not). */
  requestedSlug: string;
  /** The slug the API says is current. Empty/undefined means "unknown": never redirect. */
  canonicalSlug?: string | null;
  /** Kept on the redirect so filters and pagination survive. */
  searchParams?: RawSearchParams;
}

/**
 * Makes two spellings of the same slug comparable: Next may hand route params over
 * percent-encoded, the API returns them decoded, and Arabic can arrive in either
 * Unicode normalization form. Case is kept: URLs are case-sensitive for Google.
 */
export function normalizeSlug(raw: string): string {
  let value = raw;
  try {
    value = decodeURIComponent(raw);
  } catch {
    value = raw;
  }
  return value.normalize('NFC').trim();
}

export function isSameSlug(requested: string, canonical: string): boolean {
  return normalizeSlug(requested) === normalizeSlug(canonical);
}

export function serializeSearchParams(searchParams?: RawSearchParams): string {
  if (!searchParams) return '';
  const out = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (value === undefined) continue;
    for (const item of Array.isArray(value) ? value : [value]) out.append(key, item);
  }
  const text = out.toString();
  return text ? `?${text}` : '';
}

/**
 * The URL to send the visitor to, or null when the requested slug is already canonical
 * (or the canonical slug is unknown). Never returns the URL it was called for, so it
 * cannot create a redirect loop.
 */
export function canonicalRedirectTarget(input: CanonicalRedirectInput): string | null {
  const canonical = input.canonicalSlug?.trim();
  if (!canonical || isSameSlug(input.requestedSlug, canonical)) return null;

  const segment = encodeURIComponent(normalizeSlug(canonical));
  return `/${input.locale}/${input.section}/${segment}${serializeSearchParams(input.searchParams)}`;
}
