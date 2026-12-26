import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { createNavigationProgress } = await loadTs('../lib/navigation-progress.ts', import.meta.url);
const BASE = 'https://safsafah.com/ar';
const at = (path = '/ar') => {
  const p = createNavigationProgress();
  p.rendered(path, '');
  return p;
};

test('a navigation shows the bar until the new page is rendered', () => {
  const p = at();
  p.start('/ar/brand/anua', BASE);
  assert.equal(p.get().active, true);
  assert.equal(p.get().href, 'https://safsafah.com/ar/brand/anua');
  p.rendered('/ar/brand/anua', '');
  assert.equal(p.get().active, false);
});

test('tapping the same link again does not restart the slow timer', () => {
  const p = at();
  p.start('/ar/quize', BASE);
  const { id } = p.get();
  p.start('/ar/quize', BASE);
  assert.equal(p.get().id, id);
  p.start('/ar/cart', BASE);
  assert.notEqual(p.get().id, id);
});

test('a link to the page already on screen shows nothing, with or without the locale', () => {
  const p = at();
  p.start('/ar', BASE);
  assert.equal(p.get().active, false);
  p.start('/', BASE);
  assert.equal(p.get().active, false);
});

test('Arabic slugs match whether encoded or not', () => {
  const p = at('/ar/product/%D9%83%D8%B1%D9%8A%D9%85');
  p.start('/ar/product/كريم', BASE);
  assert.equal(p.get().active, false);
});

test('a skeleton keeps the bar up after the address has changed, under the same timer', () => {
  const p = at();
  p.start('/ar/quize', BASE);
  const { id } = p.get();
  const done = p.holdSkeleton();
  p.rendered('/ar/quize', '');
  assert.equal(p.get().active, true);
  assert.equal(p.get().id, id);
  done();
  assert.equal(p.get().active, false);
});

test('leaving for another site and coming back clears it', () => {
  const p = at();
  p.start('https://wa.me/20100', BASE);
  assert.equal(p.get().active, false);
  p.start('/ar/cart', BASE);
  p.reset();
  assert.equal(p.get().active, false);
});

test('subscribers hear about changes', () => {
  const p = at();
  let calls = 0;
  const off = p.subscribe(() => calls++);
  p.start('/ar/cart', BASE);
  off();
  p.reset();
  assert.equal(calls, 1);
});
