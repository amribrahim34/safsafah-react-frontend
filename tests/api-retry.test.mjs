import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { retryDelayMs, isTransientFailure } = await loadTs('../lib/api/retry.ts', import.meta.url);

test('a read that got no answer is retried twice, after 1s then 3s', () => {
  const read = { method: 'get', status: undefined };
  assert.equal(retryDelayMs({ ...read, attempt: 0 }), 1000);
  assert.equal(retryDelayMs({ ...read, attempt: 1 }), 3000);
  assert.equal(retryDelayMs({ ...read, attempt: 2 }), null);
});

test('502, 503 and 504 are retried, other answers are not', () => {
  for (const status of [502, 503, 504]) assert.equal(retryDelayMs({ method: 'get', status, attempt: 0 }), 1000);
  for (const status of [400, 401, 404, 422, 429, 500]) assert.equal(retryDelayMs({ method: 'get', status, attempt: 0 }), null);
});

test('writes are never repeated: an order or a cart line could be created twice', () => {
  for (const method of ['post', 'put', 'patch', 'delete']) {
    assert.equal(retryDelayMs({ method, status: undefined, attempt: 0 }), null);
    assert.equal(retryDelayMs({ method, status: 503, attempt: 0 }), null);
  }
});

test('a cancelled request stays cancelled', () => {
  assert.equal(retryDelayMs({ method: 'get', code: 'ERR_CANCELED', attempt: 0 }), null);
});

test('transient failure covers no answer and gateway errors', () => {
  assert.equal(isTransientFailure(0), true);
  assert.equal(isTransientFailure(undefined), true);
  assert.equal(isTransientFailure(503), true);
  assert.equal(isTransientFailure(500), false);
});
