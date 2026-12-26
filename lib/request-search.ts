import { headers } from 'next/headers';
import type { RawSearchParams } from '@/lib/slug-canonical';

/** The page's query string inside a layout, shaped like a page's `searchParams`. */
export async function requestSearchParams(): Promise<RawSearchParams> {
  const params = new URLSearchParams((await headers()).get('x-search') ?? '');
  const out: RawSearchParams = {};
  for (const key of new Set(params.keys())) {
    // Next's own marker on client navigations; it must not end up in a redirect.
    if (key === '_rsc') continue;
    const values = params.getAll(key);
    out[key] = values.length > 1 ? values : values[0];
  }
  return out;
}
