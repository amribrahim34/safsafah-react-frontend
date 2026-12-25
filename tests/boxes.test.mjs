import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { boxTotals, cardFieldError, earliestDate } = await loadTs('../lib/boxes.ts', import.meta.url);

const box = (over = {}) => ({
  available: true,
  packagingPrice: 140,
  items: [
    { quantity: 2, product: { price: 100, finalPrice: 80 } },
    { quantity: 1, product: { price: 50, finalPrice: 50 } },
  ],
  ...over,
});

test('box totals keep products, sale saving and wrapping apart', () => {
  assert.deepEqual(boxTotals([box()]), { products: 250, saving: 40, packaging: 140 });
  // A promo code replaces product sales.
  assert.deepEqual(boxTotals([box()], true), { products: 250, saving: 0, packaging: 140 });
  // Sold out or withdrawn boxes are not charged.
  assert.deepEqual(boxTotals([box({ available: false }), null]), { products: 0, saving: 0, packaging: 0 });
});

test('the earliest date is counted from today in Cairo', () => {
  // 23:30 UTC is already the next day in Cairo.
  assert.equal(earliestDate(10, new Date('2026-12-26T23:30:00Z')), '2027-01-06');
  assert.equal(earliestDate(10, new Date('2026-12-26T12:00:00Z')), '2027-01-05');
});

test('the card is checked the way the server checks it', () => {
  const card = { cardFrom: 'a', cardTo: ' ', cardMessage: 'x'.repeat(151), neededBy: '2027-01-01', shipsToRecipient: true, recipientPhone: '123' };
  const check = (field, over = {}) => cardFieldError(field, { ...card, ...over }, '2027-01-05', (v) => v === '01012345678');
  assert.equal(check('cardFrom'), null);
  assert.equal(check('cardTo'), 'required');
  assert.equal(check('cardMessage'), 'tooLong');
  assert.equal(check('cardMessage', { cardMessage: 'x'.repeat(150) }), null);
  assert.equal(check('neededBy'), 'dateTooEarly');
  assert.equal(check('recipientPhone'), 'phone');
  assert.equal(check('recipientPhone', { shipsToRecipient: false }), null);
});
