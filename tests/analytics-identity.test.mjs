import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { identityStep } = await loadTs('../lib/analytics-identity.ts', import.meta.url);

test('a signed-in shopper is identified by account id', () => {
  assert.deepEqual(identityStep({ isAuthenticated: true, userId: '7', storedId: null }), { type: 'identify', id: '7' });
});

test('after a reload the remembered id is used until the profile loads', () => {
  assert.deepEqual(identityStep({ isAuthenticated: true, userId: null, storedId: '7' }), { type: 'identify', id: '7' });
});

test('signed in with no known id asks for the profile', () => {
  assert.deepEqual(identityStep({ isAuthenticated: true, userId: null, storedId: null }), { type: 'fetch' });
});

test('signing out, or a session that expired while away, resets', () => {
  assert.deepEqual(identityStep({ isAuthenticated: false, userId: null, storedId: '7' }), { type: 'reset' });
});

test('a guest who never signed in is left alone', () => {
  assert.deepEqual(identityStep({ isAuthenticated: false, userId: null, storedId: null }), { type: 'none' });
});
