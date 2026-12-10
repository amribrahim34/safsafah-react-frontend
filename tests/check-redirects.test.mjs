import test from 'node:test';
import assert from 'node:assert/strict';
import { judgeRedirect, parseCsv } from '../scripts/check-redirects.mjs';

const hop = (status, location = null) => ({ status, location });

test('a single permanent hop to a 200 page passes', () => {
  assert.equal(judgeRedirect(hop(301, 'https://x/ar/product/new'), hop(200)).ok, true);
  assert.equal(judgeRedirect(hop(308, 'https://x/ar/product/new'), hop(200)).ok, true);
});

test('a chain is reported even when it eventually reaches a 200 page', () => {
  const v = judgeRedirect(hop(308, 'https://x/a'), hop(308, 'https://x/b'));
  assert.equal(v.ok, false);
  assert.match(v.reason, /chain/);
});

test('temporary redirects fail, because Google treats them as weak signals', () => {
  for (const status of [302, 307]) {
    const v = judgeRedirect(hop(status, 'https://x/a'), hop(200));
    assert.equal(v.ok, false);
    assert.match(v.reason, /permanent/);
  }
});

test('dead, direct-200, header-less and failing responses all fail', () => {
  assert.equal(judgeRedirect(hop(404), null).ok, false);
  assert.equal(judgeRedirect(hop(410), null).ok, false);
  assert.match(judgeRedirect(hop(200), null).reason, /instead of redirecting/);
  assert.match(judgeRedirect(hop(301, null), null).reason, /Location/);
  assert.match(judgeRedirect({ error: 'ECONNRESET' }, null).reason, /ECONNRESET/);
  assert.equal(judgeRedirect(hop(301, 'https://x/a'), hop(404)).ok, false);
  assert.equal(judgeRedirect(hop(301, 'https://x/a'), hop(500)).ok, false);
  assert.equal(judgeRedirect(hop(301, 'https://x/a'), { error: 'timeout' }).ok, false);
});

test('CSV parser handles quotes, commas, CRLF and a BOM', () => {
  const rows = parseCsv('﻿locale,old_slug,product_id\r\nen,"a,b",1\r\nar,"say ""hi""",2\r\n\r\n');
  assert.deepEqual(rows, [
    { locale: 'en', old_slug: 'a,b', product_id: '1' },
    { locale: 'ar', old_slug: 'say "hi"', product_id: '2' },
  ]);
});

test('the shipped CSV parses with Arabic slugs intact', async () => {
  const { readFileSync, existsSync } = await import('node:fs');
  const path = new URL('../../safsafah-laravel/database/seeders/data/product_redirects_by_id.csv', import.meta.url);
  if (!existsSync(path)) return; // frontend checked out without the backend next to it
  const rows = parseCsv(readFileSync(path, 'utf8'));
  assert.equal(rows.length, 746);
  assert.ok(rows.every((r) => r.old_slug && r.product_id && (r.locale === 'en' || r.locale === 'ar')));
  assert.ok(rows.some((r) => /[؀-ۿ]/.test(r.old_slug)));
});
