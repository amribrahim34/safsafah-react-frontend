import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));

function flatten(value, prefix = '') {
  if (value === null || typeof value !== 'object') return [prefix];
  if (Array.isArray(value)) return value.flatMap((v, i) => flatten(v, `${prefix}.${i}`));
  return Object.entries(value).flatMap(([k, v]) => flatten(v, prefix ? `${prefix}.${k}` : k));
}

const namespaces = readdirSync(join(root, 'locales/en'))
  .filter((f) => f.endsWith('.json'))
  .map((f) => f.replace(/\.json$/, ''));

test('every namespace exists in both Arabic and English with the same keys', () => {
  for (const ns of namespaces) {
    const en = flatten(readJson(join(root, 'locales/en', `${ns}.json`))).sort();
    const ar = flatten(readJson(join(root, 'locales/ar', `${ns}.json`))).sort();
    assert.deepEqual(ar, en, `locales/ar/${ns}.json and locales/en/${ns}.json have different keys`);
  }
});

test('no translation is empty', () => {
  for (const lang of ['ar', 'en']) {
    for (const ns of namespaces) {
      const data = readJson(join(root, 'locales', lang, `${ns}.json`));
      const walk = (v, path) => {
        if (typeof v === 'string') assert.ok(v.trim() !== '', `${lang}/${ns}: ${path} is empty`);
        else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`);
      };
      walk(data, ns);
    }
  }
});

function* sourceFiles(dir) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.next' || name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* sourceFiles(p);
    else if (/\.(ts|tsx)$/.test(name)) yield p;
  }
}

test("every t('group.key') in a file that uses one namespace points at a real key", () => {
  const dictionaries = Object.fromEntries(
    namespaces.map((ns) => [ns, new Set(flatten(readJson(join(root, 'locales/en', `${ns}.json`))))]),
  );
  const missing = [];
  for (const top of ['app', 'components', 'lib', 'hooks']) {
    for (const file of sourceFiles(join(root, top))) {
      const code = readFileSync(file, 'utf8');
      const used = [...code.matchAll(/getFixedT\([^)]*,\s*['"](\w+)['"]\)/g)].map((m) => m[1]);
      const unique = [...new Set(used)];
      if (unique.length !== 1) continue; // several namespaces in one file: keys cannot be attributed
      const ns = unique[0];
      for (const m of code.matchAll(/\bt\('([\w]+\.[\w.]+)'/g)) {
        if (!dictionaries[ns]?.has(m[1])) missing.push(`${file.replace(root, '')}: ${ns}:${m[1]}`);
      }
    }
  }
  assert.deepEqual(missing, [], `keys missing from the locale files:\n${missing.join('\n')}`);
});
