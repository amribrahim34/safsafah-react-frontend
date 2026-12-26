import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadTs } from './helpers/load-ts.mjs';

const { giftBoxHref, knownValue } = await loadTs('../lib/gift-pages.ts', import.meta.url);
const { chatPlacementFor } = await loadTs('../lib/chat-links.ts', import.meta.url);
const { showsButtonOn, canAutoOpenOn } = await loadTs('../lib/gift-wheel.ts', import.meta.url);

test('a choose link says who the box is for and where to return, with no campaign parameters', () => {
  assert.equal(giftBoxHref('cosrx-dry-skin', 'mom', 'mother'), '/ar/boxes/cosrx-dry-skin?for=mom&from=mother');
});

test('only known values are taken from a link', () => {
  assert.equal(knownValue('wife', ['mom', 'wife']), 'wife');
  for (const value of ['boss', '', undefined, ['wife'], '<script>']) assert.equal(knownValue(value, ['mom', 'wife']), null);
});

test('no floating button covers a gift page', () => {
  assert.equal(chatPlacementFor('/ar/gifts/wife'), 'hidden');
  assert.equal(showsButtonOn('/ar/gifts/wife'), false);
  assert.equal(canAutoOpenOn('/ar/gifts/wife'), false);
});

test('the gift page copy comes in a form for each buyer', () => {
  const { gifts } = JSON.parse(readFileSync(new URL('../locales/ar/boxes.json', import.meta.url)));
  assert.equal(gifts.male.choose, 'اختار دي');
  assert.equal(gifts.female.choose, 'اختاري دي');
  for (const by of ['male', 'female']) assert.match(gifts[by].delivery, /\{\{shipping\}\}.*\{\{min\}\}.*\{\{max\}\}/);
});
