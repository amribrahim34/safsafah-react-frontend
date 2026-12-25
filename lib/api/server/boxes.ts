import { cache } from 'react';
import { env } from '@/config';
import { encodeSlugSegment } from '@/lib/seo';
import type { BoxMeta, GiftBox } from '@/types/api/box.types';

const DEFAULT_META: BoxMeta = { minLeadDays: 10, prepayDetails: null };

async function getJson(path: string) {
  return fetch(`${env.NEXT_PUBLIC_API_BASE_URL}${path}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(env.NEXT_PUBLIC_API_TIMEOUT),
    next: { revalidate: 120, tags: ['boxes'] },
  });
}

export type BoxListResult = { status: 'ok' | 'error'; boxes: GiftBox[]; meta: BoxMeta };

/**
 * The active boxes. A backend that does not have the endpoint yet answers 404, which is simply
 * "no boxes": every link to the section stays hidden.
 */
export const getBoxesServer = cache(async (): Promise<BoxListResult> => {
  try {
    const res = await getJson('/boxes');
    if (res.status === 404) return { status: 'ok', boxes: [], meta: DEFAULT_META };
    if (!res.ok) return { status: 'error', boxes: [], meta: DEFAULT_META };
    const json = await res.json();
    return { status: 'ok', boxes: Array.isArray(json?.data) ? json.data : [], meta: { ...DEFAULT_META, ...json?.meta } };
  } catch {
    return { status: 'error', boxes: [], meta: DEFAULT_META };
  }
});

export const getBoxServer = cache(
  async (slug: string): Promise<{ status: 'ok'; box: GiftBox; meta: BoxMeta } | { status: 'not_found' | 'error' }> => {
    try {
      const res = await getJson(`/boxes/${encodeSlugSegment(slug)}`);
      if (res.status === 404) return { status: 'not_found' };
      if (!res.ok) return { status: 'error' };
      const json = await res.json();
      return json?.data ? { status: 'ok', box: json.data, meta: { ...DEFAULT_META, ...json.meta } } : { status: 'not_found' };
    } catch {
      return { status: 'error' };
    }
  },
);
