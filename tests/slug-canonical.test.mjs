import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { canonicalRedirectTarget, isSameSlug, normalizeSlug, serializeSearchParams } = await loadTs(
  '../lib/slug-canonical.ts',
  import.meta.url,
);

const base = { locale: 'ar', section: 'product' };

test('no redirect when the requested slug is already the current one', () => {
  assert.equal(
    canonicalRedirectTarget({ ...base, requestedSlug: 'skinoren-cream-azelaic-acid-20-30gm', canonicalSlug: 'skinoren-cream-azelaic-acid-20-30gm' }),
    null,
  );
});

test('an old slug redirects to the current one, in the same language', () => {
  assert.equal(
    canonicalRedirectTarget({ locale: 'en', section: 'product', requestedSlug: 'skinoren-cream-azelaic-acid-2030gm', canonicalSlug: 'skinoren-cream-azelaic-acid-20-30gm' }),
    '/en/product/skinoren-cream-azelaic-acid-20-30gm',
  );
});

test('a numeric id or the other language slug redirects to the canonical slug', () => {
  assert.equal(canonicalRedirectTarget({ ...base, requestedSlug: '299', canonicalSlug: 'كوزركس-تونر' }), `/ar/product/${encodeURIComponent('كوزركس-تونر')}`);
  assert.equal(canonicalRedirectTarget({ ...base, requestedSlug: 'cosrx-toner', canonicalSlug: 'كوزركس-تونر' }), `/ar/product/${encodeURIComponent('كوزركس-تونر')}`);
});

test('Arabic slugs compare equal whether percent-encoded or not (no redirect loop)', () => {
  const slug = 'كريم-سكينورين-30-جم';
  assert.equal(canonicalRedirectTarget({ ...base, requestedSlug: encodeURIComponent(slug), canonicalSlug: slug }), null);
  assert.equal(canonicalRedirectTarget({ ...base, requestedSlug: slug, canonicalSlug: encodeURIComponent(slug) }), null);
  assert.equal(canonicalRedirectTarget({ ...base, requestedSlug: encodeURIComponent(slug).toLowerCase(), canonicalSlug: slug }), null);
});

test('different Unicode normalization forms of the same slug are equal', () => {
  const composed = 'loréal-vitamin-c';
  const decomposed = 'loréal-vitamin-c';
  assert.notEqual(composed, decomposed);
  assert.equal(isSameSlug(composed, decomposed), true);
  assert.equal(canonicalRedirectTarget({ ...base, requestedSlug: decomposed, canonicalSlug: composed }), null);
});

test('case differences redirect to the canonical case (URLs are case-sensitive)', () => {
  assert.equal(canonicalRedirectTarget({ ...base, requestedSlug: 'Cosrx-Toner', canonicalSlug: 'cosrx-toner' }), '/ar/product/cosrx-toner');
});

test('an unknown canonical slug never redirects', () => {
  for (const canonicalSlug of [undefined, null, '', '   ']) {
    assert.equal(canonicalRedirectTarget({ ...base, requestedSlug: 'whatever', canonicalSlug }), null);
  }
});

test('the target is never the URL that was requested, so a loop is impossible', () => {
  const samples = [
    ['a', 'b'], ['b', 'a'], ['كريم', encodeURIComponent('كريم')], ['x y', 'x-y'], ['%E0%A4%A', 'bad-escape'], ['A', 'a'],
  ];
  for (const [requested, canonical] of samples) {
    const target = canonicalRedirectTarget({ ...base, requestedSlug: requested, canonicalSlug: canonical });
    if (target === null) continue;
    // Following the redirect lands on the canonical slug, which must then not redirect again.
    const landed = decodeURIComponent(target.split('/').pop());
    assert.equal(canonicalRedirectTarget({ ...base, requestedSlug: landed, canonicalSlug: canonical }), null);
  }
});

test('malformed percent-encoding does not throw', () => {
  assert.equal(normalizeSlug('%E0%A4%A'), '%E0%A4%A');
  assert.equal(canonicalRedirectTarget({ ...base, requestedSlug: '%E0%A4%A', canonicalSlug: 'ok' }), '/ar/product/ok');
});

test('query string (filters, pagination) is kept on the redirect', () => {
  assert.equal(
    canonicalRedirectTarget({
      locale: 'en',
      section: 'category',
      requestedSlug: 'old-cat',
      canonicalSlug: 'new-cat',
      searchParams: { page: '2', brand: ['a', 'b'], empty: undefined },
    }),
    '/en/category/new-cat?page=2&brand=a&brand=b',
  );
  assert.equal(serializeSearchParams(undefined), '');
  assert.equal(serializeSearchParams({}), '');
});

test('slugs with reserved characters are encoded as one path segment', () => {
  assert.equal(
    canonicalRedirectTarget({ ...base, requestedSlug: 'old', canonicalSlug: 'a/b?c#d' }),
    '/ar/product/a%2Fb%3Fc%23d',
  );
});
