import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { field, text, textOrNull, records, isRecord } = await loadTs('../lib/api/raw.ts', import.meta.url);

test('field reads camelCase first, then snake_case', () => {
  assert.equal(field({ nameEn: 'A', name_en: 'B' }, 'nameEn'), 'A');
  assert.equal(field({ name_en: 'B' }, 'nameEn'), 'B');
  assert.equal(field({ products_count: 3 }, 'productsCount'), 3);
  assert.equal(field({ seo_title_ar: 'x' }, 'seoTitleAr'), 'x');
});

test('field is safe on anything that is not an object', () => {
  assert.equal(field(null, 'id'), undefined);
  assert.equal(field('text', 'id'), undefined);
  assert.equal(field([1], 'id'), undefined);
});

test('text never produces "undefined" or "null"', () => {
  assert.equal(text(undefined), '');
  assert.equal(text(null), '');
  assert.equal(text(0), '0');
  assert.equal(text('x'), 'x');
});

test('textOrNull trims and rejects blanks and non-strings', () => {
  assert.equal(textOrNull('  hi '), 'hi');
  assert.equal(textOrNull('   '), null);
  assert.equal(textOrNull(5), null);
  assert.equal(textOrNull(undefined), null);
});

test('records keeps only objects', () => {
  assert.deepEqual(records([{ a: 1 }, null, 'x', [1], { b: 2 }]), [{ a: 1 }, { b: 2 }]);
  assert.deepEqual(records(undefined), []);
  assert.equal(isRecord([]), false);
});
