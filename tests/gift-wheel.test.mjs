import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { canAutoOpenOn, showsButtonOn, isUsableEmail, rotationFor, textColorFor, withCodeUsed } = await loadTs(
  '../lib/gift-wheel.ts',
  import.meta.url,
);

test('the wheel never opens by itself while buying or signing in', () => {
  for (const path of ['/ar/cart', '/en/checkout', '/ar/login', '/en/signup', '/ar/landing/tetra-glow']) {
    assert.equal(canAutoOpenOn(path), false, path);
  }
  for (const path of ['/ar', '/en', '/ar/catalog', '/en/product/some-serum', '/ar/blog/post']) {
    assert.equal(canAutoOpenOn(path), true, path);
  }
});

test('the gift button stays off pages with their own bottom bar', () => {
  assert.equal(showsButtonOn('/ar/product/some-serum'), false);
  assert.equal(showsButtonOn('/ar/cart'), false);
  assert.equal(showsButtonOn('/ar'), true);
  assert.equal(showsButtonOn('/en/catalog'), true);
});

test('placeholder and guest-dummy emails are not usable', () => {
  for (const email of ['a@example.com', 'x@test.com', 'noemail@gmail.com', '01012345678@guest.safsafah.com', 'a@b.test', 'nope']) {
    assert.equal(isUsableEmail(email), false, email);
  }
  for (const email of ['sara.ahmed@gmail.com', ' Mona@Yahoo.com ']) {
    assert.equal(isUsableEmail(email), true, email);
  }
});

test('the wheel stops with the chosen slice under the top pointer', () => {
  for (const count of [2, 5, 6, 8]) {
    for (let index = 0; index < count; index += 1) {
      const rotation = rotationFor(index, count, 1234, 6, 0);
      // The pointer at the top sits over wheel angle (360 - rotation) mod 360.
      const under = (((360 - rotation) % 360) + 360) % 360;
      const segment = 360 / count;
      assert.ok(under > index * segment && under < (index + 1) * segment, `${index}/${count}: ${under}`);
      assert.ok(rotation >= 1234 + 6 * 360, 'always turns forward, several times');
    }
  }
});

test('slice text colour contrasts with its background', () => {
  assert.equal(textColorFor('#237971'), '#FFFFFF');
  assert.equal(textColorFor('#EAF4F2'), '#16302D');
  assert.equal(textColorFor(null), '#16302D');
});

test('a saved wheel code is no longer offered once an order used it', () => {
  const saved = JSON.stringify({ won: true, code: 'WHEEL-AB12', next_spin_at: '2030-01-01' });
  assert.deepEqual(JSON.parse(withCodeUsed(saved, 'wheel-ab12')), {
    won: true, code: null, code_status: 'used', next_spin_at: '2030-01-01',
  });
  assert.equal(withCodeUsed(saved, 'OTHER10'), null);
  assert.equal(withCodeUsed(saved, null), null);
  assert.equal(withCodeUsed(null, 'WHEEL-AB12'), null);
  assert.equal(withCodeUsed('not json', 'WHEEL-AB12'), null);
});
