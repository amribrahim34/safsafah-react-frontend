import { getBoxesServer } from '@/lib/api/server/boxes';
import { getGiftPagesServer } from '@/lib/api/server/gift-pages';
import { BASE_URL, toIsoLastModified, type SitemapUrlEntry } from '@/lib/sitemap-helpers';
import { sitemapResponse } from '@/lib/sitemap-response';

// Rendered per request, like the other sitemaps: the API may be unreachable at build time.
export const dynamic = 'force-dynamic';

async function build(): Promise<SitemapUrlEntry[]> {
  const { status, boxes } = await getBoxesServer();
  // A failing API answers 503 rather than an empty sitemap; no boxes is a valid empty one.
  if (status !== 'ok') throw new Error('Gift boxes unavailable');
  const { pages: giftPages } = await getGiftPagesServer();
  // Arabic only, so no language alternates. Only active pages are listed by the API.
  const gifts = giftPages.map((page) => ({
    url: `${BASE_URL}/ar/gifts/${page.slug}`,
    ...(toIsoLastModified(page.updatedAt) ? { lastModified: toIsoLastModified(page.updatedAt) } : {}),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));
  if (!boxes.length) return gifts;

  const pages = [{ path: '/boxes', updatedAt: undefined as string | undefined }, ...boxes.map((b) => ({ path: `/boxes/${b.slug}`, updatedAt: b.updatedAt }))];

  return [...gifts, ...pages.flatMap(({ path, updatedAt }) => {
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
  })];
}

export function GET() {
  return sitemapResponse('sitemap-boxes', build, 900);
}
