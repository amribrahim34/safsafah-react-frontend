import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { safeNextPath, buildAuthUrl, shouldRedirectToLoginOn401, shouldPromptSignInOn401 } = await loadTs(
  '../lib/auth-redirect.ts',
  import.meta.url,
);
const { normalizePromoCode } = await loadTs('../lib/pending-promo.ts', import.meta.url);

test('safeNextPath keeps same-site paths and drops the locale prefix', () => {
  assert.equal(safeNextPath('/cart'), '/cart');
  assert.equal(safeNextPath('/ar/cart'), '/cart');
  assert.equal(safeNextPath('/en/checkout?x=1'), '/checkout?x=1');
  assert.equal(safeNextPath('/ar'), '/');
  assert.equal(safeNextPath(encodeURIComponent('/ar/cart')), '/cart');
});

test('safeNextPath refuses anything that could leave the site', () => {
  for (const bad of [
    'https://evil.com',
    '//evil.com',
    '/\\evil.com',
    'javascript:alert(1)',
    '/javascript:alert(1)',
    'cart',
    '',
    null,
    undefined,
    '/ok\nbad',
    '%E0%A4%A',
  ]) {
    assert.equal(safeNextPath(bad), null, String(bad));
  }
});

test('buildAuthUrl adds next only when it is useful and safe', () => {
  assert.equal(buildAuthUrl('login', 'ar', '/cart'), '/ar/login?next=%2Fcart');
  assert.equal(buildAuthUrl('signup', 'en', '/ar/checkout'), '/en/signup?next=%2Fcheckout');
  assert.equal(buildAuthUrl('login', 'ar'), '/ar/login');
  assert.equal(buildAuthUrl('login', 'ar', '/'), '/ar/login');
  assert.equal(buildAuthUrl('login', 'ar', 'https://evil.com'), '/ar/login');
});

test('a guest 401 on a cart call is not a session expiry', () => {
  assert.equal(shouldRedirectToLoginOn401({ hadToken: false, url: '/cart' }), false);
  assert.equal(shouldRedirectToLoginOn401({ hadToken: false, url: '/cart/promo-code' }), false);
  assert.equal(shouldRedirectToLoginOn401({ hadToken: false, url: '/cart/items?x=1' }), false);
});

test('a guest 401 on the quiz questions never opens the sign-in window', () => {
  assert.equal(shouldRedirectToLoginOn401({ hadToken: false, url: '/beauty-questionnaire' }), false);
  assert.equal(shouldRedirectToLoginOn401({ hadToken: false, url: 'beauty-questionnaire?x=1' }), false);
  // Saving the profile does need an account, and an expired token still means sign in again.
  assert.equal(shouldRedirectToLoginOn401({ hadToken: false, url: '/beauty-profile' }), true);
  assert.equal(shouldRedirectToLoginOn401({ hadToken: true, url: '/beauty-questionnaire' }), true);
});

test('a 401 from a sign-in endpoint stays on the page', () => {
  assert.equal(shouldRedirectToLoginOn401({ hadToken: false, url: '/auth/google' }), false);
  assert.equal(shouldRedirectToLoginOn401({ hadToken: true, url: '/auth/google' }), false);
  assert.equal(shouldRedirectToLoginOn401({ hadToken: false, url: '/auth/login' }), false);
  assert.equal(shouldRedirectToLoginOn401({ hadToken: false, url: 'auth/register' }), false);
  assert.equal(shouldRedirectToLoginOn401({ hadToken: true, url: '/auth/logout' }), true);
});

test('other 401s, and any 401 with a token, still go to login', () => {
  assert.equal(shouldRedirectToLoginOn401({ hadToken: true, url: '/cart' }), true);
  assert.equal(shouldRedirectToLoginOn401({ hadToken: false, url: '/orders' }), true);
  assert.equal(shouldRedirectToLoginOn401({ hadToken: false, url: '/users/me' }), true);
  assert.equal(shouldRedirectToLoginOn401({ hadToken: false, url: undefined }), true);
  assert.equal(shouldRedirectToLoginOn401({ hadToken: false, url: '/cartography' }), true);
});

test('promo codes are normalised and junk is rejected', () => {
  assert.equal(normalizePromoCode(' glow10 '), 'GLOW10');
  assert.equal(normalizePromoCode('SARA-10'), 'SARA-10');
  assert.equal(normalizePromoCode('x'), null);
  assert.equal(normalizePromoCode('<script>'), null);
  assert.equal(normalizePromoCode('a b'), null);
  assert.equal(normalizePromoCode(''), null);
  assert.equal(normalizePromoCode(null), null);
});

const { promoErrorKind } = await loadTs('../lib/pending-promo.ts', import.meta.url);

test('promo errors: network problems are not reported as a bad code', () => {
  assert.deepEqual(promoErrorKind('Network error. Please check your internet connection.', 'ar'), { kind: 'network' });
  assert.deepEqual(promoErrorKind('', 'en'), { kind: 'network' });
});

test('promo errors: the English validation sentence is replaced by our own text', () => {
  assert.deepEqual(promoErrorKind('The selected code is invalid.', 'en'), { kind: 'invalid' });
  assert.deepEqual(promoErrorKind('The selected code is invalid.', 'ar'), { kind: 'invalid' });
});

test('promo errors: a specific server reason in the page language is kept', () => {
  assert.deepEqual(promoErrorKind('انتهت صلاحية الكود', 'ar'), { kind: 'server', text: 'انتهت صلاحية الكود' });
  assert.deepEqual(promoErrorKind('Minimum order is 500 EGP', 'en'), { kind: 'server', text: 'Minimum order is 500 EGP' });
  assert.deepEqual(promoErrorKind('انتهت صلاحية الكود', 'en'), { kind: 'invalid' });
});

test('isAuthRoutePath matches the login, signup and forgot-password links only', async () => {
  const { isAuthRoutePath } = await loadTs('../lib/auth-redirect.ts', import.meta.url);
  for (const p of ['/login', '/ar/login', '/en/signup', '/ar/forgot-password', '/en/login/']) {
    assert.equal(isAuthRoutePath(p), true, p);
  }
  for (const p of ['/ar', '/ar/cart', '/ar/reset-password', '/ar/loginx', '/ar/account/login']) {
    assert.equal(isAuthRoutePath(p), false, p);
  }
});

test('a 401 from the password reset endpoints is not an expired session', () => {
  for (const url of ['/auth/forgot-password', '/auth/reset-password']) {
    assert.equal(shouldRedirectToLoginOn401({ hadToken: false, url }), false, url);
  }
});

test('a stale token found by the cart or a background read does not pop the sign-in window', () => {
  for (const url of ['/cart', '/cart/items', '/cart/items/5', '/cart/boxes']) {
    assert.equal(shouldPromptSignInOn401({ url, method: 'post' }), false);
  }
  for (const url of ['/wishlist', '/profile', '/points']) {
    assert.equal(shouldPromptSignInOn401({ url, method: 'get' }), false);
  }
});

test('actions that need an account still ask her to sign in', () => {
  assert.equal(shouldPromptSignInOn401({ url: '/orders', method: 'post' }), true);
  assert.equal(shouldPromptSignInOn401({ url: '/wishlist', method: 'post' }), true);
  assert.equal(shouldPromptSignInOn401({ url: '/cart/promo-code', method: 'post' }), true);
});
