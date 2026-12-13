import { NextResponse } from 'next/server';
import { logger } from '@/lib/logger';
import { renderUrlSetXml, type SitemapUrlEntry } from '@/lib/sitemap-helpers';

const XML_TYPE = 'application/xml; charset=utf-8';

/**
 * Builds a urlset sitemap response. When the data cannot be loaded it answers
 * 503 with no-store, so neither the CDN nor Google keeps a partial sitemap and
 * Google simply retries later with the last good copy still in place.
 */
export async function sitemapResponse(
  name: string,
  build: () => Promise<SitemapUrlEntry[]>,
  sMaxAge: number,
): Promise<NextResponse> {
  try {
    const entries = await build();
    return new NextResponse(renderUrlSetXml(entries), {
      status: 200,
      headers: {
        'Content-Type': XML_TYPE,
        'Cache-Control': `public, s-maxage=${sMaxAge}, stale-while-revalidate=3600`,
      },
    });
  } catch (err) {
    logger.error(`[${name}] Not serving a partial sitemap:`, err);
    return new NextResponse('Sitemap temporarily unavailable', {
      status: 503,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
        'Retry-After': '600',
      },
    });
  }
}
