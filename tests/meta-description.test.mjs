import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { buildMetaDescription } = await loadTs('../lib/meta-description.ts', import.meta.url);

test('short text is kept, without emojis', () => {
  assert.equal(buildMetaDescription('كريم مهدئ 💚 للبشرة ✨ الحساسة ❤️.'), 'كريم مهدئ للبشرة الحساسة.');
  assert.equal(buildMetaDescription(''), '');
});

test('long text is cut at the last full sentence that fits', () => {
  const first = `${'a'.repeat(50)} ${'b'.repeat(40)}.`;
  assert.equal(buildMetaDescription(`${first} ${'c '.repeat(80)}`), first);
});

test('without a usable sentence it is cut between words, never inside one', () => {
  const result = buildMetaDescription('ترطيب '.repeat(60));

  assert.ok(result.length <= 150);
  assert.ok(result.split(' ').every((word) => word === 'ترطيب'));
});

test('a very short first sentence does not throw the rest away', () => {
  assert.ok(buildMetaDescription(`نعم. ${'ترطيب '.repeat(60)}`).length > 100);
});

test('decimals are not treated as the end of a sentence', () => {
  const result = buildMetaDescription(`${'word '.repeat(20)}retinol 0.5 ${'more '.repeat(20)}`);
  assert.ok(result.length > 120);
});
