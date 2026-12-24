import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { stockAlertBody } = await loadTs('../lib/stock-alert.ts', import.meta.url);

test('email is trimmed and lowercased, empty fields are dropped', () => {
  assert.deepEqual(stockAlertBody({ email: ' A@B.com ', mobile: '' }), { email: 'a@b.com' });
  assert.deepEqual(stockAlertBody({ mobile: ' 01012345678 ' }), { mobile: '01012345678' });
  assert.deepEqual(stockAlertBody({}), {});
});
