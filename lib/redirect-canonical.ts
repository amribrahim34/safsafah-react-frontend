import { permanentRedirect } from 'next/navigation';
import { canonicalRedirectTarget, type CanonicalRedirectInput } from '@/lib/slug-canonical';

/**
 * Sends a permanent redirect (HTTP 308, treated by Google like a 301) when the URL used an
 * old or alternate slug. Call it right after the data fetch and OUTSIDE any try/catch,
 * because redirects work by throwing.
 */
export function redirectToCanonicalSlug(input: CanonicalRedirectInput): void {
  const target = canonicalRedirectTarget(input);
  if (target) permanentRedirect(target);
}
