import { buildSeoLandingSitemapEntries } from '@/lib/sitemap-helpers';
import { sitemapResponse } from '@/lib/sitemap-response';

// Rendered per request (never prerendered at build time, when the API may be
// unreachable). API data is cached in lib/sitemap-helpers and the CDN caches
// good responses via s-maxage; failures answer 503 with no-store.
export const dynamic = 'force-dynamic';

export function GET() {
  return sitemapResponse('sitemap-ingredients', () => buildSeoLandingSitemapEntries('ingredient'), 900);
}
