import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { fetchJsonWithRetry, fetchAllPages, fetchList } = await loadTs('../lib/sitemap-fetch.ts', import.meta.url);

const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });

function fakeFetch(handler) {
  const calls = [];
  const impl = async (url) => {
    calls.push(url);
    return handler(url, calls.length);
  };
  return { impl, calls };
}

const fast = { baseDelayMs: 0, timeoutMs: 1000 };

test('retries a failed request and returns the later success', async () => {
  const { impl, calls } = fakeFetch((_url, n) => (n < 3 ? json({}, 502) : json({ data: [1] })));
  const body = await fetchJsonWithRetry('https://api.test/x', { ...fast, fetchImpl: impl });
  assert.deepEqual(body, { data: [1] });
  assert.equal(calls.length, 3);
});

test('throws after the last attempt fails', async () => {
  const { impl, calls } = fakeFetch(() => json({}, 500));
  await assert.rejects(fetchJsonWithRetry('https://api.test/x', { ...fast, attempts: 2, fetchImpl: impl }));
  assert.equal(calls.length, 2);
});

test('fetchAllPages collects every page', async () => {
  const { impl } = fakeFetch((url) => {
    const page = Number(new URL(url).searchParams.get('page'));
    return json({ data: [`p${page}`], meta: { last_page: 5 } });
  });
  const items = await fetchAllPages('https://api.test', '/products', { ...fast, fetchImpl: impl });
  assert.deepEqual(items, ['p1', 'p2', 'p3', 'p4', 'p5']);
});

test('fetchAllPages fails instead of dropping a page that keeps failing', async () => {
  const { impl } = fakeFetch((url) => {
    const page = Number(new URL(url).searchParams.get('page'));
    if (page === 4) return json({}, 504);
    return json({ data: [`p${page}`], meta: { last_page: 5 } });
  });
  await assert.rejects(fetchAllPages('https://api.test', '/products', { ...fast, attempts: 2, fetchImpl: impl }));
});

test('fetchList rejects a response without a data list', async () => {
  const { impl } = fakeFetch(() => json({ message: 'Server Error' }));
  await assert.rejects(fetchList('https://api.test', '/brands', { ...fast, attempts: 1, fetchImpl: impl }));
});

test('fetchList accepts a bare array or a data wrapper', async () => {
  const a = fakeFetch(() => json([1, 2]));
  assert.deepEqual(await fetchList('https://api.test', '/brands', { ...fast, fetchImpl: a.impl }), [1, 2]);
  const b = fakeFetch(() => json({ data: [3] }));
  assert.deepEqual(await fetchList('https://api.test', '/brands', { ...fast, fetchImpl: b.impl }), [3]);
});
