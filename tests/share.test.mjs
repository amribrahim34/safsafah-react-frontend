import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { SHARE_NETWORKS, absoluteShareUrl, buildShareHref, siteOrigin } = await loadTs(
  '../lib/share.ts',
  import.meta.url,
);

test('the site address falls back to the live store and loses trailing slashes', () => {
  assert.equal(siteOrigin(undefined), 'https://safsafah.com');
  assert.equal(siteOrigin('  '), 'https://safsafah.com');
  assert.equal(siteOrigin('https://staging.safsafah.com//'), 'https://staging.safsafah.com');
});

test('paths become absolute addresses and lose filters, pages and fragments', () => {
  const origin = 'https://safsafah.com';
  assert.equal(absoluteShareUrl('/ar/product/serum', origin), 'https://safsafah.com/ar/product/serum');
  assert.equal(absoluteShareUrl('ar/brand/cosrx', origin), 'https://safsafah.com/ar/brand/cosrx');
  assert.equal(absoluteShareUrl('/ar/brand/cosrx?page=2&skinType=oily#products', origin), 'https://safsafah.com/ar/brand/cosrx');
  assert.equal(absoluteShareUrl('https://safsafah.com/ar/blog/post?utm_source=x', origin), 'https://safsafah.com/ar/blog/post');
});

test('every network gets a share link carrying the page address', () => {
  const url = 'https://safsafah.com/ar/product/سيروم';
  for (const network of SHARE_NETWORKS) {
    const href = buildShareHref(network, url, 'سيروم فيتامين سي');
    assert.match(href, /^https:\/\//, network);
    assert.ok(decodeURIComponent(href).includes(url), `${network} link has the page address`);
  }
});

test('whatsapp puts the title and the link in one message', () => {
  const href = buildShareHref('whatsapp', 'https://safsafah.com/en/product/a', 'Serum & more');
  assert.equal(href, `https://wa.me/?text=${encodeURIComponent('Serum & more\nhttps://safsafah.com/en/product/a')}`);
});

test('the title is encoded so it cannot break out of the link', () => {
  const href = buildShareHref('x', 'https://safsafah.com/en/product/a', 'a&url=https://evil.example');
  const params = new URL(href).searchParams;
  assert.equal(params.get('url'), 'https://safsafah.com/en/product/a');
});
