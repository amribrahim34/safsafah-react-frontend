import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { parseCatalogUrl, buildCatalogQuery, DEFAULT_PRICE_RANGE } = await loadTs(
  '../app/[locale]/catalog/_lib/catalogUrl.ts',
  import.meta.url,
);

test('parseCatalogUrl reads ids, flags and sorting, and drops junk ids', () => {
  const state = parseCatalogUrl(
    new URLSearchParams('brandIds=3,x,-1,7&categoryId=5&sale=true&sortBy=price&sortOrder=asc&searchQuery=serum'),
  );
  assert.deepEqual(state.brandIds, [3, 7]);
  assert.deepEqual(state.categoryIds, [5]); // legacy singular param is still honoured
  assert.equal(state.onSale, true);
  assert.equal(state.sortValue, 'price');
  assert.equal(state.baseFilters.searchQuery, 'serum');
  assert.equal(state.baseFilters.sortOrder, 'asc');
  assert.equal(state.baseFilters.sale, true);
});

test('parseCatalogUrl falls back to the full price range when no price is in the URL', () => {
  const state = parseCatalogUrl(new URLSearchParams(''));
  assert.deepEqual(state.priceRange, DEFAULT_PRICE_RANGE);
  assert.equal(state.sortValue, 'relevance');
  assert.equal(state.baseFilters.minPrice, undefined);
});

test('parseCatalogUrl uses the URL price when present', () => {
  const state = parseCatalogUrl(new URLSearchParams('minPrice=100&maxPrice=300'));
  assert.deepEqual(state.priceRange, [100, 300]);
  assert.equal(state.baseFilters.maxPrice, 300);
});

const draft = {
  searchQuery: '',
  brandIds: [],
  categoryIds: [],
  skinTypeIds: [],
  skinConcernIds: [],
  priceRange: [0, 5000],
  recommended: false,
  onSale: false,
};

test('buildCatalogQuery omits everything that is not set', () => {
  assert.equal(buildCatalogQuery(draft), '');
});

test('buildCatalogQuery writes only the filters that were chosen', () => {
  const query = new URLSearchParams(
    buildCatalogQuery({ ...draft, searchQuery: '  cream ', brandIds: [2, 4], priceRange: [50, 800], onSale: true }),
  );
  assert.equal(query.get('searchQuery'), 'cream');
  assert.equal(query.get('brandIds'), '2,4');
  assert.equal(query.get('minPrice'), '50');
  assert.equal(query.get('maxPrice'), '800');
  assert.equal(query.get('sale'), 'true');
  assert.equal(query.has('recommended'), false);
});
