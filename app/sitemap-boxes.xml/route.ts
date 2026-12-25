import { getBoxesServer } from '@/lib/api/server/boxes';
import { BASE_URL, toIsoLastModified, type SitemapUrlEntry } from '@/lib/sitemap-helpers';
import { sitemapResponse } from '@/lib/sitemap-response';

// Rendered per request, like the other sitemaps: the API may be unreachable at build time.
export const dynamic = 'force-dynamic';

async function build(): Promise<SitemapUrlEntry[]> {
  const { status, boxes } = await getBoxesServer();
  // A failing API answers 503 rather than an empty sitemap; no boxes is a valid empty one.
  if (status !== 'ok') throw new Error('Gift boxes unavailable');
  if (!boxes.length) return [];

  const pages = [{ path: '/boxes', updatedAt: undefined as string | undefined }, ...boxes.map((b) => ({ path: `/boxes/${b.slug}`, updatedAt: b.updatedAt }))];

  return pages.flatMap(({ path, updatedAt }) => {
    const ar = `${BASE_URL}/ar${path}`;
    const en = `${BASE_URL}/en${path}`;
    const lastModified = toIsoLastModified(updatedAt);
    return [ar, en].map((url) => ({
      url,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
      alternates: { languages: { 'ar-EG': ar, 'en-EG': en, 'x-default': ar } },
    }));
  });
}

export function GET() {
  return sitemapResponse('sitemap-boxes', build, 900);
}
