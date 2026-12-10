import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadTs } from './helpers/load-ts.mjs';

const { HANDLING_DAYS, TRANSIT_DAYS, TOTAL_DELIVERY_DAYS } = await loadTs('../lib/shipping-times.ts', import.meta.url);

test('handling plus transit adds up to the 3-7 days shown to customers', () => {
  assert.deepEqual({ ...TOTAL_DELIVERY_DAYS }, { min: 3, max: 7 });
  assert.equal(TOTAL_DELIVERY_DAYS.min, HANDLING_DAYS.min + TRANSIT_DAYS.min);
  assert.equal(TOTAL_DELIVERY_DAYS.max, HANDLING_DAYS.max + TRANSIT_DAYS.max);
});

test('the default delivery window in the site settings matches the structured data', () => {
  const settings = readFileSync(new URL('../lib/api/server/settings.ts', import.meta.url), 'utf8');
  const en = settings.match(/deliveryWindowEn: '(\d+)-(\d+) days'/);
  assert.ok(en, 'deliveryWindowEn default not found');
  assert.deepEqual([Number(en[1]), Number(en[2])], [TOTAL_DELIVERY_DAYS.min, TOTAL_DELIVERY_DAYS.max]);
});

test('dropshipping means handling cannot be same-day', () => {
  assert.ok(HANDLING_DAYS.min >= 1);
});
