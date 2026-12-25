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

const { isChristmasSeason } = await loadTs('../lib/boxes.ts', import.meta.url);
const { giftSearchRest, matchBoxes } = await loadTs('../lib/gift-search.ts', import.meta.url);

test('box, kit and gift words are one search; booster is not one of them', () => {
  for (const word of ['بوكس', 'البوكسات', 'أطقم', 'هدية لماما', 'gift set']) assert.deepEqual(giftSearchRest(word), [], word);
  assert.equal(giftSearchRest('بوستر'), null);
  assert.equal(giftSearchRest('sunset cream'), null);
});

test('matching boxes are those that name the other words', () => {
  const boxes = [
    { nameAr: 'بوكس سيرافي', nameEn: 'CeraVe box', brand: { nameAr: 'سيرافي', nameEn: 'CeraVe' }, skinType: null },
    { nameAr: 'بوكس كوزركس', nameEn: 'COSRX box', brand: { nameAr: 'كوزركس', nameEn: 'Cosrx' }, skinType: null },
  ];
  assert.equal(matchBoxes(boxes, 'بوكس').length, 2);
  assert.deepEqual(matchBoxes(boxes, 'طقم سيرافي'), [boxes[0]]);
  assert.deepEqual(matchBoxes(boxes, 'cosrx kit'), [boxes[1]]);
  assert.deepEqual(matchBoxes(boxes, 'بوستر'), []);
});

test('the Christmas banner stops once Christmas can no longer be made', () => {
  for (const day of ['2026-11-01', '2026-12-31', '2027-01-07']) assert.equal(isChristmasSeason(day), true, day);
  for (const day of ['2027-01-08', '2027-02-14', '2026-10-31']) assert.equal(isChristmasSeason(day), false, day);
});
