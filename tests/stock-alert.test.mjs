import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { stockAlertBody, stockAlertRefusal } = await loadTs('../lib/stock-alert.ts', import.meta.url);

test('email is trimmed and lowercased, empty fields are dropped', () => {
  assert.deepEqual(stockAlertBody({ email: ' A@B.com ', mobile: '' }), { email: 'a@b.com' });
  assert.deepEqual(stockAlertBody({ mobile: ' 01012345678 ' }), { mobile: '01012345678' });
  assert.deepEqual(stockAlertBody({}), {});
});

test('a refusal is read as back in stock, a bad field, or a failure', () => {
  assert.equal(stockAlertRefusal({ product: ['x'] }), 'available');
  assert.equal(stockAlertRefusal({ email: ['x'] }), 'fields');
  assert.equal(stockAlertRefusal({ mobile: ['x'] }), 'fields');
  assert.equal(stockAlertRefusal(undefined), 'failed');
});
