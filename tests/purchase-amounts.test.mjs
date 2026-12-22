import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { toAmount, resolvePurchaseTotal } = await loadTs('../lib/gtmPurchase.ts', import.meta.url);

const items = [{ price: 180, quantity: 2 }];
const base = { order: {}, fallbackTotal: 0, shipping: 50, items };

test('amounts are read from numbers and formatted strings', () => {
  assert.equal(toAmount(410), 410);
  assert.equal(toAmount('410.50'), 410.5);
  assert.equal(toAmount('1,250.00'), 1250);
  assert.equal(toAmount('EGP 1,250'), 1250);
  for (const missing of [undefined, null, '', 'abc', NaN]) assert.equal(toAmount(missing), null);
});

test('the server total wins', () => {
  assert.equal(resolvePurchaseTotal({ ...base, order: { total: '1,250.00' }, fallbackTotal: 9 }), 1250);
});

test('without a server total it is items + shipping - discount from the order', () => {
  const order = { total: null, discount: 30, pointsDiscount: 20, items: [{ quantity: 2, unitPrice: '200' }] };
  assert.equal(resolvePurchaseTotal({ ...base, order, fallbackTotal: 999 }), 400);
  assert.equal(resolvePurchaseTotal({ ...base, order: { total: 0, subtotal: 400, discount: 30 } }), 420);
});

test('with nothing from the server the page total, then the page items, are used', () => {
  assert.equal(resolvePurchaseTotal({ ...base, order: undefined, fallbackTotal: 405 }), 405);
  assert.equal(resolvePurchaseTotal({ ...base, order: undefined }), 410);
});
