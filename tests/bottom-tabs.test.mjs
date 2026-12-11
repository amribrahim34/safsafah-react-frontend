import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { shouldHideBottomTabs } = await loadTs('../lib/bottom-tabs.ts', import.meta.url);

test('the tab bar is hidden where a page has its own fixed bottom bar', () => {
  for (const path of [
    '/ar/cart',
    '/en/cart',
    '/ar/checkout',
    '/ar/product/some-product',
    '/en/product/some-product',
    '/ar/landing/vichy-normaderm',
    '/ar/landing/cicaplast-baume-b5',
    '/en/landing/tetra-glow',
  ]) {
    assert.equal(shouldHideBottomTabs(path), true, path);
  }
});

test('the tab bar stays on browsing pages', () => {
  for (const path of ['/ar', '/en', '/ar/catalog', '/ar/brands', '/ar/account', '/ar/blog', '/ar/blog/cart-tips']) {
    assert.equal(shouldHideBottomTabs(path), false, path);
  }
});

test('similar-looking sections are not hidden by accident', () => {
  assert.equal(shouldHideBottomTabs('/ar/products'), false);
  assert.equal(shouldHideBottomTabs('/ar/category/cart'), false);
});

test('a missing pathname keeps the tab bar', () => {
  assert.equal(shouldHideBottomTabs(null), false);
  assert.equal(shouldHideBottomTabs(undefined), false);
});
