import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { buildHomeProductQuery, findSlugById, collectionViewAllPath } = await loadTs(
  '../lib/home-links.ts',
  import.meta.url,
);

test('product query matches what the axios client sent from the browser', () => {
  assert.equal(buildHomeProductQuery({ sale: true }), 'sale=1&limit=4&page=1');
  assert.equal(
    decodeURIComponent(buildHomeProductQuery({ brandIds: [3] })),
    'brandIds[]=3&limit=4&page=1',
  );
  assert.equal(
    decodeURIComponent(buildHomeProductQuery({ categoryIds: [18, 22] }, 8, 2)),
    'categoryIds[]=18&categoryIds[]=22&limit=8&page=2',
  );
});

test('false booleans become 0 and empty values are skipped', () => {
  assert.equal(buildHomeProductQuery({ recommended: false }), 'recommended=0&limit=4&page=1');
  assert.equal(buildHomeProductQuery({ a: undefined, b: null, c: [undefined, 5] }), 'c%5B%5D=5&limit=4&page=1');
});

test('the same filters always give the same query string, so the fetch cache key is stable', () => {
  assert.equal(buildHomeProductQuery({ sale: true }), buildHomeProductQuery({ sale: true }));
});

const tree = [
  { id: 1, slug: 'skincare', children: [{ id: 18, slug: 'serums', children: [{ id: 30, slug: ' deep ' }] }] },
  { id: 2, slug: null },
  { id: 3 },
];

test('finds a category slug at any depth', () => {
  assert.equal(findSlugById(tree, 1), 'skincare');
  assert.equal(findSlugById(tree, 18), 'serums');
  assert.equal(findSlugById(tree, 30), 'deep');
});

test('returns null for unknown ids, missing slugs and empty trees', () => {
  assert.equal(findSlugById(tree, 999), null);
  assert.equal(findSlugById(tree, 2), null);
  assert.equal(findSlugById(tree, 3), null);
  assert.equal(findSlugById(undefined, 1), null);
  assert.equal(findSlugById([], 1), null);
});

test('view-all links prefer the indexable pages and fall back to the noindex catalog', () => {
  assert.equal(collectionViewAllPath('brand', 3, 'some-by-mi'), '/brand/some-by-mi');
  assert.equal(collectionViewAllPath('category', 18, 'serums'), '/category/serums');
  assert.equal(collectionViewAllPath('brand', 3, null), '/catalog?brandIds=3');
  assert.equal(collectionViewAllPath('category', 18, '  '), '/catalog?categoryIds=18');
  assert.equal(collectionViewAllPath('category', 5, 'سيروم'), `/category/${encodeURIComponent('سيروم')}`);
});
