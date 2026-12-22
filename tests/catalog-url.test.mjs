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

test('parseCatalogUrl reads a known productType and ignores anything else', () => {
  const hair = parseCatalogUrl(new URLSearchParams('productType=hair&skinTypeIds=9&skinConcernIds=11,12'));
  assert.equal(hair.productType, 'hair');
  assert.equal(hair.baseFilters.productType, 'hair');
  assert.deepEqual(hair.baseFilters.skinTypeIds, [9], 'hair type ids travel in skinTypeIds');
  assert.deepEqual(hair.skinConcernIds, [11, 12]);

  const junk = parseCatalogUrl(new URLSearchParams('productType=shoes'));
  assert.equal(junk.productType, '');
  assert.equal(junk.baseFilters.productType, undefined);
  assert.equal(parseCatalogUrl(new URLSearchParams('')).productType, '');
});

test('buildCatalogQuery writes the productType only when one is chosen', () => {
  assert.equal(buildCatalogQuery({ ...draft, productType: '' }), '');
  const query = new URLSearchParams(buildCatalogQuery({ ...draft, productType: 'hair', skinTypeIds: [9] }));
  assert.equal(query.get('productType'), 'hair');
  assert.equal(query.get('skinTypeIds'), '9');
});

test('the in-stock filter is off by default and survives a round trip through the URL', () => {
  const off = parseCatalogUrl(new URLSearchParams(''));
  assert.equal(off.inStockOnly, false);
  assert.equal(off.baseFilters.inStock, undefined);

  const on = parseCatalogUrl(new URLSearchParams(buildCatalogQuery({ ...draft, inStockOnly: true })));
  assert.equal(on.inStockOnly, true);
  assert.equal(on.baseFilters.inStock, true);
});

test('the quiz results link survives a round trip through the catalog URL', () => {
  const state = parseCatalogUrl(new URLSearchParams('productType=skin&skinTypeIds=2&skinConcernIds=4%2C7&recommended=true'));
  assert.equal(state.productType, 'skin');
  assert.deepEqual(state.skinTypeIds, [2]);
  assert.deepEqual(state.skinConcernIds, [4, 7]);
  assert.equal(state.recommended, true);
});
