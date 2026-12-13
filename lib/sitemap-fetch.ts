// Dependency-free fetch helpers for the sitemaps.
// A sitemap must never be built from partial data: every helper here throws
// when any request still fails after its retries, so the route can answer 503
// instead of serving (and caching) a sitemap that is missing most of its URLs.

export const SITEMAP_FETCH_TIMEOUT_MS = 30000;
export const SITEMAP_FETCH_ATTEMPTS = 3;
const RETRY_BASE_DELAY_MS = 500;

export interface RetryOptions {
  attempts?: number;
  timeoutMs?: number;
  baseDelayMs?: number;
  fetchImpl?: typeof fetch;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchJsonWithRetry(url: string, options: RetryOptions = {}): Promise<unknown> {
  const attempts = Math.max(1, options.attempts ?? SITEMAP_FETCH_ATTEMPTS);
  const timeoutMs = options.timeoutMs ?? SITEMAP_FETCH_TIMEOUT_MS;
  const baseDelayMs = options.baseDelayMs ?? RETRY_BASE_DELAY_MS;
  const doFetch = options.fetchImpl ?? fetch;

  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const res = await doFetch(url, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(timeoutMs),
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error(`${url} responded with ${res.status}`);
      }
      return await res.json();
    } catch (err) {
      lastError = err;
      if (attempt < attempts) await sleep(baseDelayMs * 2 ** (attempt - 1));
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

function dataList(json: unknown): unknown[] {
  if (Array.isArray(json)) return json;
  if (json && typeof json === 'object' && Array.isArray((json as { data?: unknown }).data)) {
    return (json as { data: unknown[] }).data;
  }
  throw new Error('API response has no data list');
}

function lastPageOf(json: unknown): number {
  const meta = json && typeof json === 'object' ? (json as { meta?: { last_page?: unknown } }).meta : undefined;
  const n = Number(meta?.last_page);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
}

/** Fetches every page of a paginated list. Throws if any page fails. */
export async function fetchAllPages(
  baseUrl: string,
  path: string,
  options: RetryOptions & { perPage?: number; batchSize?: number } = {},
): Promise<unknown[]> {
  const perPage = options.perPage ?? 100;
  const batchSize = options.batchSize ?? 3;
  const pageUrl = (page: number) => `${baseUrl}${path}?limit=${perPage}&per_page=${perPage}&page=${page}`;

  const first = await fetchJsonWithRetry(pageUrl(1), options);
  const items = [...dataList(first)];
  const lastPage = lastPageOf(first);

  for (let start = 2; start <= lastPage; start += batchSize) {
    const pages = [];
    for (let p = start; p < start + batchSize && p <= lastPage; p++) pages.push(p);
    // Promise.all: one failed page fails the whole sitemap instead of silently dropping URLs.
    const results = await Promise.all(pages.map((p) => fetchJsonWithRetry(pageUrl(p), options)));
    for (const json of results) items.push(...dataList(json));
  }
  return items;
}

/** Fetches a non-paginated list endpoint. Throws on failure. */
export async function fetchList(baseUrl: string, endpoint: string, options: RetryOptions = {}): Promise<unknown[]> {
  return dataList(await fetchJsonWithRetry(`${baseUrl}${endpoint}`, options));
}
