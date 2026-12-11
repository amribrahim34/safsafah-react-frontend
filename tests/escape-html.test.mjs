import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { escapeHtml } = await loadTs('../lib/escape-html.ts', import.meta.url);

test('escapeHtml neutralises markup typed by a shopper', () => {
  assert.equal(escapeHtml('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
});

test('escapeHtml escapes ampersands and quotes, and leaves Arabic text alone', () => {
  assert.equal(escapeHtml("Sarah & O'Neil"), 'Sarah &amp; O&#39;Neil');
  assert.equal(escapeHtml('سارة محمد'), 'سارة محمد');
});
