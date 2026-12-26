import { cache } from 'react';
import { env } from '@/config';
import { encodeSlugSegment } from '@/lib/seo';
import type { GiftPage, GiftPageLink } from '@/types/api/gift-page.types';

async function getJson(path: string, fresh = false) {
  return fetch(`${env.NEXT_PUBLIC_API_BASE_URL}${path}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(env.NEXT_PUBLIC_API_TIMEOUT),
    // Shares the boxes' freshness, so a price here never lags the box page's.
    ...(fresh ? { cache: 'no-store' as const } : { next: { revalidate: 120, tags: ['boxes'] } }),
  });
}

/**
 * The active gift pages. A backend that does not have the endpoint yet answers 404, which is simply
 * "no pages": every link to them stays hidden.
 */
export const getGiftPagesServer = cache(async (): Promise<{ status: 'ok' | 'error'; pages: GiftPageLink[] }> => {
  try {
    const res = await getJson('/gift-pages');
    if (res.status === 404) return { status: 'ok', pages: [] };
    if (!res.ok) return { status: 'error', pages: [] };
    const json = await res.json();
    return { status: 'ok', pages: Array.isArray(json?.data) ? json.data : [] };
  } catch {
    return { status: 'error', pages: [] };
  }
});

export type GiftPageResult = { status: 'ok'; page: GiftPage } | { status: 'not_found' | 'error' };

/** `preview` is the admin panel's signed token, the only way to see a page that is switched off. */
export const getGiftPageServer = cache(async (slug: string, preview?: string): Promise<GiftPageResult> => {
  try {
    const query = preview ? `?preview=${encodeURIComponent(preview)}` : '';
    const res = await getJson(`/gift-pages/${encodeSlugSegment(slug)}${query}`, Boolean(preview));
    if (res.status === 404) return { status: 'not_found' };
    if (!res.ok) return { status: 'error' };
    const json = await res.json();
    return json?.data ? { status: 'ok', page: json.data } : { status: 'not_found' };
  } catch {
    return { status: 'error' };
  }
});
