import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { loadTs } from './helpers/load-ts.mjs';

const { TOTAL_DELIVERY_DAYS } = await loadTs('../lib/shipping-times.ts', import.meta.url);
const root = new URL('..', import.meta.url).pathname;

function sources(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...sources(path));
    else if (/\.(ts|tsx)$/.test(name)) out.push(path);
  }
  return out;
}

const files = [...sources(join(root, 'app/[locale]/landing')), ...sources(join(root, 'components/landing'))];

test('landing pages never promise a delivery time other than the site-wide window', () => {
  assert.deepEqual({ ...TOTAL_DELIVERY_DAYS }, { min: 3, max: 7 });
  const offenders = [];
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    // "72 hours", "48 to 72 hours", "72h" and the Arabic equivalents.
    if (/72\s*ساعة|\b72\s*-?\s*(h|hours?|hour)\b|48\s*(إلى|to)\s*72/i.test(text)) offenders.push(file.replace(root, ''));
  }
  assert.deepEqual(offenders, []);
});

test('landing pages do not promise inspection before payment (returns are for unopened items)', () => {
  const offenders = [];
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    if (/معاينة|inspect[- ]before|inspect the product|Inspect Before/i.test(text)) offenders.push(file.replace(root, ''));
  }
  assert.deepEqual(offenders, []);
});
