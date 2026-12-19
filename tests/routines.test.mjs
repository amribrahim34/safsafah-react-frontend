import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const {
  frequencyLabel,
  groupSteps,
  isProductAvailable,
  pickText,
  purchasableProducts,
  routineSlug,
  routineTotal,
  uniqueProductIds,
} = await loadTs('../lib/routines.ts', import.meta.url);

const {
  distinctAttributes,
  filterRoutines,
  hasHubFilters,
  hubHref,
  parseHubFilters,
} = await loadTs('../lib/routine-hub.ts', import.meta.url);

const product = (id, extra = {}) => ({ id, price: 100, finalPrice: 100, inStock: true, ...extra });
const step = (position, productId, extra = {}) => ({
  position,
  period: 'both',
  frequency: 'daily',
  timesPerWeek: null,
  product: product(productId),
  ...extra,
});

test('pickText prefers the page language and falls back to the other one', () => {
  assert.equal(pickText('Cleanser', 'غسول', 'ar'), 'غسول');
  assert.equal(pickText('Cleanser', 'غسول', 'en'), 'Cleanser');
  assert.equal(pickText('Cleanser', '  ', 'ar'), 'Cleanser');
  assert.equal(pickText(null, null, 'en'), '');
});

test('routineSlug falls back to the other language', () => {
  assert.equal(routineSlug({ slugEn: 'acne', slugAr: null }, 'ar'), 'acne');
  assert.equal(routineSlug({ slugEn: 'acne', slugAr: 'حبوب' }, 'ar'), 'حبوب');
});

test('daily steps split into morning and evening, and a "both" step is in each', () => {
  const steps = [
    step(1, 1, { period: 'both' }),
    step(2, 2, { period: 'am' }),
    step(3, 3, { period: 'pm' }),
  ];
  const { morning, evening, extras } = groupSteps(steps);
  assert.deepEqual(morning.map((s) => s.product.id), [1, 2]);
  assert.deepEqual(evening.map((s) => s.product.id), [1, 3]);
  assert.equal(extras.length, 0);
});

test('anything that is not daily goes to the extras, whatever its period', () => {
  const steps = [
    step(1, 1),
    step(2, 2, { period: 'pm', frequency: 'times_per_week', timesPerWeek: 3 }),
    step(3, 3, { period: 'am', frequency: 'weekly' }),
    step(4, 4, { frequency: 'as_needed' }),
    step(5, 5, { period: 'pm', frequency: 'every_other_day' }),
  ];
  const { morning, evening, extras } = groupSteps(steps);
  assert.deepEqual(morning.map((s) => s.product.id), [1]);
  assert.deepEqual(evening.map((s) => s.product.id), [1]);
  assert.deepEqual(extras.map((s) => s.product.id), [2, 3, 4, 5]);
});

test('groupSteps orders by position, not by the order it was given', () => {
  const { morning } = groupSteps([step(3, 3), step(1, 1), step(2, 2)]);
  assert.deepEqual(morning.map((s) => s.position), [1, 2, 3]);
});

test('a product used morning and evening is counted and bought once', () => {
  const steps = [step(1, 7, { period: 'am' }), step(2, 7, { period: 'pm' }), step(3, 8)];
  assert.deepEqual(uniqueProductIds(steps), [7, 8]);
  assert.equal(routineTotal(steps), 200);
});

test('the total uses the sale price when there is one', () => {
  const steps = [
    step(1, 1, { product: product(1, { price: 100, finalPrice: 80 }) }),
    step(2, 2, { product: product(2, { price: 50, finalPrice: undefined }) }),
  ];
  assert.equal(routineTotal(steps), 130);
});

test('out-of-stock products are left out of "add the whole routine"', () => {
  assert.equal(isProductAvailable(product(1)), true);
  assert.equal(isProductAvailable(product(1, { inStock: false })), false);
  assert.equal(isProductAvailable(product(1, { stock: 0 })), false);
  assert.equal(isProductAvailable(product(1, { stock: 4 })), true);

  const steps = [step(1, 1), step(2, 2, { product: product(2, { inStock: false }) }), step(3, 1)];
  const { buy, skipped } = purchasableProducts(steps);
  assert.deepEqual(buy.map((p) => p.id), [1]);
  assert.deepEqual(skipped.map((p) => p.id), [2]);
});

test('frequencyLabel asks for the right key and passes the number of times', () => {
  const calls = [];
  const t = (key, options) => {
    calls.push([key, options]);
    return key;
  };
  frequencyLabel({ frequency: 'daily', timesPerWeek: null }, t);
  frequencyLabel({ frequency: 'times_per_week', timesPerWeek: 3 }, t);
  frequencyLabel({ frequency: 'times_per_week', timesPerWeek: null }, t);
  assert.deepEqual(calls, [
    ['frequency.daily', undefined],
    ['frequency.times_per_week', { times: 3 }],
    ['frequency.weekly', undefined],
  ]);
});

const routine = (id, extra = {}) => ({ id, skinTypes: [], skinConcerns: [], ...extra });
const attr = (id) => ({ id, nameEn: `n${id}`, nameAr: `ن${id}`, target: 'skin' });

test('hub filters are read from the URL and bad values are ignored', () => {
  assert.deepEqual(parseHubFilters({ target: 'hair', type: '3', concern: '5' }), {
    target: 'hair',
    typeId: 3,
    concernId: 5,
  });
  assert.deepEqual(parseHubFilters({ target: 'body', type: 'x', concern: '-2' }), {
    target: null,
    typeId: null,
    concernId: null,
  });
  assert.deepEqual(parseHubFilters({ target: ['skin', 'hair'] }), { target: 'skin', typeId: null, concernId: null });
  assert.equal(hasHubFilters(parseHubFilters({})), false);
  assert.equal(hasHubFilters(parseHubFilters({ concern: '1' })), true);
});

test('hubHref leaves empty filters out', () => {
  assert.equal(hubHref('ar', { target: null, typeId: null, concernId: null }), '/ar/routines');
  assert.equal(hubHref('en', { target: 'hair', typeId: null, concernId: 9 }), '/en/routines?target=hair&concern=9');
});

test('a routine with no types suits every type, and a concern must be one it treats', () => {
  const all = [
    routine(1, { skinTypes: [attr(10)], skinConcerns: [attr(1)] }),
    routine(2, { skinTypes: [], skinConcerns: [attr(1), attr(2)] }),
    routine(3, { skinTypes: [attr(11)], skinConcerns: [attr(2)] }),
  ];
  const ids = (list) => list.map((r) => r.id);
  assert.deepEqual(ids(filterRoutines(all, { target: null, typeId: 10, concernId: null })), [1, 2]);
  assert.deepEqual(ids(filterRoutines(all, { target: null, typeId: null, concernId: 2 })), [2, 3]);
  assert.deepEqual(ids(filterRoutines(all, { target: null, typeId: 11, concernId: 1 })), [2]);
  assert.deepEqual(ids(filterRoutines(all, { target: null, typeId: null, concernId: null })), [1, 2, 3]);
});

test('distinctAttributes lists each type or concern once', () => {
  const all = [
    routine(1, { skinConcerns: [attr(1), attr(2)] }),
    routine(2, { skinConcerns: [attr(2), attr(3)] }),
  ];
  assert.deepEqual(distinctAttributes(all, 'skinConcerns').map((a) => a.id), [1, 2, 3]);
  assert.deepEqual(distinctAttributes(all, 'skinTypes'), []);
});
