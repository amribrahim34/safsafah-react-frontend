import { cache } from 'react';
import { encodeSlugSegment } from '@/lib/seo';
import { normalizeRoutineDetail, normalizeRoutineSummary } from '@/lib/routine-normalize';
import type { RoutineDetail, RoutineListFilters, RoutineSummary } from '@/types/api/routine.types';
import type { FetchDetailResult } from './collections';
import { fetchSeoApiJson, type FetchApiOptions } from './seo-landings';

/** Builds `?skinTypeIds[]=1&skinConcernIds[]=2` the way Laravel reads arrays. */
export function routinesQuery(filters: RoutineListFilters): string {
  const params = new URLSearchParams();
  for (const id of filters.skinTypeIds ?? []) params.append('skinTypeIds[]', String(id));
  for (const id of filters.skinConcernIds ?? []) params.append('skinConcernIds[]', String(id));
  if (filters.target) params.set('target', filters.target);
  if (filters.limit) params.set('limit', String(filters.limit));
  const query = params.toString();
  return query ? `?${query}` : '';
}

/** Routines for a list, a strip or the sitemap. Newest edits show within five minutes. */
export const getRoutinesListServer = cache(
  async (
    filters: RoutineListFilters = {},
    options: FetchApiOptions = { revalidate: 300, tags: ['routines'] },
  ): Promise<FetchDetailResult<RoutineSummary[]>> => {
    const res = await fetchSeoApiJson<unknown[]>(`/routines${routinesQuery(filters)}`, options);
    if (res.status !== 'ok') return res;

    const list = Array.isArray(res.data) ? res.data : [];
    return {
      status: 'ok',
      data: list.map(normalizeRoutineSummary).filter((item): item is RoutineSummary => item !== null),
    };
  },
);

/** One routine by an English or Arabic slug, or by a slug it used to have. */
export const getRoutineDetailServer = cache(
  async (slug: string): Promise<FetchDetailResult<RoutineDetail>> => {
    const res = await fetchSeoApiJson<unknown>(`/routines/${encodeSlugSegment(slug)}`, {
      revalidate: 300,
      tags: ['routines'],
    });
    if (res.status !== 'ok') return res;

    const routine = normalizeRoutineDetail(res.data);
    return routine ? { status: 'ok', data: routine } : { status: 'not_found' };
  },
);
