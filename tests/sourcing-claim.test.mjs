import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

// We buy from trusted merchants, not only from each brand's agent in Egypt. No page may claim otherwise.
const CLAIM = /وكيل|وكلاء|موردين معتمدين|مصادرها المعتمدة|official(ly)? (egyptian )?distributor|authori[sz]ed (beauty and skincare )?(supplier|distributor|agent)/i;

const files = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? files(path) : [path];
});

test('no page claims we buy from the official agent', () => {
  const found = ['app', 'components', 'locales', 'lib', 'public']
    .flatMap(files)
    .filter((path) => /\.(tsx?|json|txt|md)$/.test(path))
    .flatMap((path) => readFileSync(path, 'utf8').split('\n')
      .flatMap((line, i) => (CLAIM.test(line) ? [`${path}:${i + 1}`] : [])));

  assert.deepEqual(found, []);
});
