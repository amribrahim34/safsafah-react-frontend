import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { parsePageParam, totalPages, pagePath, paginationItems, titleWithPage, MAX_PAGE } = await loadTs(
  '../lib/pagination.ts',
  import.meta.url,
);

test('page param: only positive whole numbers count, everything else is page 1', () => {
  assert.equal(parsePageParam('3'), 3);
  assert.equal(parsePageParam(['4', '9']), 4);
  for (const bad of [undefined, '', '0', '-2', '1.5', 'abc', '2abc', ' 2', '١٢', '1e3', '0x10']) {
    assert.equal(parsePageParam(bad), 1, `"${bad}" should be page 1`);
  }
});

test('page param is capped so a huge value cannot cause huge work', () => {
  assert.equal(parsePageParam('999999'), MAX_PAGE);
  assert.equal(parsePageParam('9999999'), 1); // more than 6 digits is rejected outright
});

test('total pages rounds up and never drops below 1', () => {
  assert.equal(totalPages(0, 24), 1);
  assert.equal(totalPages(24, 24), 1);
  assert.equal(totalPages(25, 24), 2);
  assert.equal(totalPages(240, 24), 10);
  assert.equal(totalPages(-5, 24), 1);
  assert.equal(totalPages(Number.NaN, 24), 1);
  assert.equal(totalPages(10, 0), 1);
});

test('page 1 is the clean URL, so ?page=1 never becomes a second URL', () => {
  assert.equal(pagePath('/ar/category/serums', 1), '/ar/category/serums');
  assert.equal(pagePath('/ar/category/serums', 0), '/ar/category/serums');
  assert.equal(pagePath('/ar/category/serums', 2), '/ar/category/serums?page=2');
});

test('pagination window keeps first and last page and marks gaps', () => {
  assert.deepEqual(paginationItems(1, 1), [1]);
  assert.deepEqual(paginationItems(1, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(paginationItems(1, 20), [1, 2, 3, 'gap', 20]);
  assert.deepEqual(paginationItems(10, 20), [1, 'gap', 8, 9, 10, 11, 12, 'gap', 20]);
  assert.deepEqual(paginationItems(20, 20), [1, 'gap', 18, 19, 20]);
});

test('a gap is only used when at least two pages are skipped', () => {
  assert.deepEqual(paginationItems(4, 8), [1, 2, 3, 4, 5, 6, 7, 8]); // only page 7 would be hidden
  assert.deepEqual(paginationItems(4, 9), [1, 2, 3, 4, 5, 6, 'gap', 9]);
  assert.ok(!paginationItems(3, 6).includes('gap'));
});

test('every page number appears at most once and in order', () => {
  for (let pages = 1; pages <= 30; pages++) {
    for (let current = 1; current <= pages; current++) {
      const nums = paginationItems(current, pages).filter((x) => x !== 'gap');
      assert.deepEqual(nums, [...new Set(nums)].sort((a, b) => a - b));
      assert.ok(nums.includes(current) && nums.includes(1) && nums.includes(pages));
    }
  }
});

test('page 2+ get their own title; page 1 is untouched', () => {
  assert.equal(titleWithPage('Serums', 1, 'en'), 'Serums');
  assert.equal(titleWithPage('Serums', 3, 'en'), 'Serums - Page 3');
  assert.equal(titleWithPage('سيروم', 2, 'ar'), 'سيروم - صفحة 2');
});
