import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { chatPlacementFor, chatMessageKeyFor, whatsappNumber, buildWhatsAppUrl } = await loadTs('../lib/chat-links.ts', import.meta.url);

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

test('product and landing pages open WhatsApp with a price question', () => {
  for (const path of ['/ar/product/some-product', '/en/product/x', '/ar/landing/tetra-glow']) {
    assert.equal(chatMessageKeyFor(path), 'priceMessage', path);
  }
  for (const path of ['/', '/ar', '/en/catalog', '/ar/checkout', '/ar/blog/product', null]) {
    assert.equal(chatMessageKeyFor(path), 'defaultMessage', String(path));
  }
});

test('the whatsapp link carries the message and the page link', () => {
  const url = buildWhatsAppUrl('+201012345678', 'مرحبا', 'https://safsafah.com/ar/catalog?a=1&b=2', 'الصفحة:');
  assert.ok(url.startsWith('https://wa.me/201012345678?text='));
  const text = decodeURIComponent(url.split('?text=')[1]);
  assert.equal(text, 'مرحبا\n\nالصفحة: https://safsafah.com/ar/catalog?a=1&b=2');
  assert.equal(buildWhatsAppUrl('', 'hi', '', 'Page:'), null);
  assert.equal(decodeURIComponent(buildWhatsAppUrl('201012345678', 'hi', '', 'Page:').split('?text=')[1]), 'hi');
});
