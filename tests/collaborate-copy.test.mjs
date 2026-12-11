import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const FILES = ['collaborate', 'collaboratorPortal'];

const load = (lang, file) =>
  JSON.parse(readFileSync(new URL(`../locales/${lang}/${file}.json`, import.meta.url), 'utf8'));

/** Every key path in the copy, with array positions, e.g. "faq.items.2.q". */
function keyPaths(value, prefix = '') {
  if (value === null || typeof value !== 'object') return [prefix];
  return Object.entries(value).flatMap(([k, v]) => keyPaths(v, prefix ? `${prefix}.${k}` : k));
}

for (const file of FILES) {
  test(`${file} has the same copy in Arabic and English`, () => {
    assert.deepEqual(keyPaths(load('ar', file)).sort(), keyPaths(load('en', file)).sort());
  });
}

test('no collaboration copy is left empty', () => {
  for (const file of FILES) {
    for (const lang of ['ar', 'en']) {
      const copy = load(lang, file);
      for (const path of keyPaths(copy)) {
        const value = path.split('.').reduce((v, k) => v[k], copy);
        assert.ok(typeof value === 'string' && value.trim() !== '', `${lang}/${file}: ${path} is empty`);
      }
    }
  }
});
