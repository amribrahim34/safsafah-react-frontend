import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { chatPlacementFor, whatsappNumber, pageUrlForChat, buildWhatsAppUrl, messengerHandle, buildMessengerUrl } =
  await loadTs('../lib/chat-links.ts', import.meta.url);

test('the widget lifts above pages that pin their own bar to the bottom', () => {
  assert.equal(chatPlacementFor('/ar/product/some-product'), 'lift-always');
  assert.equal(chatPlacementFor('/en/product/some-product'), 'lift-always');
  for (const path of ['/ar/cart', '/ar/checkout', '/ar/landing/tetra-glow']) {
    assert.equal(chatPlacementFor(path), 'lift-mobile', path);
  }
});

test('the widget stays out of the skin quiz and sits normally elsewhere', () => {
  assert.equal(chatPlacementFor('/ar/quize'), 'hidden');
  for (const path of ['/', '/ar', '/en/catalog', '/ar/products-guide', '/ar/blog/cart-tips', null, undefined]) {
    assert.equal(chatPlacementFor(path), 'default', String(path));
  }
});

test('whatsapp numbers become wa.me digits', () => {
  assert.equal(whatsappNumber('+20 101 234 5678'), '201012345678');
  assert.equal(whatsappNumber('0020 101 234 5678'), '201012345678');
  assert.equal(whatsappNumber('01012345678'), '201012345678');
  assert.equal(whatsappNumber(null), '');
});

test('the page link drops the #fragment', () => {
  assert.equal(pageUrlForChat('https://safsafah.com/ar/catalog?page=2#top'), 'https://safsafah.com/ar/catalog?page=2');
  assert.equal(pageUrlForChat(undefined), '');
});

test('the whatsapp link carries the message and the page link', () => {
  const url = buildWhatsAppUrl('+201012345678', 'مرحبا', 'https://safsafah.com/ar/catalog?a=1&b=2', 'الصفحة:');
  assert.ok(url.startsWith('https://wa.me/201012345678?text='));
  const text = decodeURIComponent(url.split('?text=')[1]);
  assert.equal(text, 'مرحبا\n\nالصفحة: https://safsafah.com/ar/catalog?a=1&b=2');
  assert.equal(buildWhatsAppUrl('', 'hi', '', 'Page:'), null);
  assert.equal(decodeURIComponent(buildWhatsAppUrl('201012345678', 'hi', '', 'Page:').split('?text=')[1]), 'hi');
});

test('the messenger handle is read from the saved facebook address', () => {
  assert.equal(messengerHandle('https://www.facebook.com/safsafah'), 'safsafah');
  assert.equal(messengerHandle('https://facebook.com/safsafah/'), 'safsafah');
  assert.equal(messengerHandle('facebook.com/safsafah.eg?ref=x'), 'safsafah.eg');
  assert.equal(messengerHandle('https://m.facebook.com/safsafah'), 'safsafah');
  assert.equal(messengerHandle('https://www.facebook.com/profile.php?id=100012345678901'), '100012345678901');
  assert.equal(messengerHandle('https://www.facebook.com/people/Safsafah/61555123456789/'), '61555123456789');
  assert.equal(messengerHandle('https://www.facebook.com/p/Safsafah-61555123456789/'), '61555123456789');
  assert.equal(messengerHandle('https://www.facebook.com/pages/Safsafah/123456789012'), '123456789012');
});

test('addresses that are not a facebook page give no messenger link', () => {
  for (const value of [null, undefined, '', '   ', 'https://instagram.com/safsafah', 'not a url', 'https://facebook.com/', 'https://facebook.com/share/abc']) {
    assert.equal(messengerHandle(value), null, String(value));
    assert.equal(buildMessengerUrl(value), null, String(value));
  }
  assert.equal(buildMessengerUrl('https://facebook.com/safsafah'), 'https://m.me/safsafah');
});
