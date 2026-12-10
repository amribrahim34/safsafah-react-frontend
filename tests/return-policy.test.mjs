import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { buildReturnPolicy, RETURN_WINDOW_DAYS } = await loadTs('../lib/return-policy.ts', import.meta.url);

test('return policy keeps the exact shape product pages published before the refactor', () => {
  assert.deepEqual(buildReturnPolicy(), {
    '@type': 'MerchantReturnPolicy',
    applicableCountry: 'EG',
    returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays: 14,
    returnMethod: 'https://schema.org/ReturnByMail',
    returnFees: 'https://schema.org/FreeReturn',
  });
});

test('the window matches the 14 days promised on the refund policy page', async () => {
  assert.equal(RETURN_WINDOW_DAYS, 14);
  const { readFileSync } = await import('node:fs');
  const page = readFileSync(new URL('../app/[locale]/refund-policy/page.tsx', import.meta.url), 'utf8');
  assert.match(page, /within 14 days/);
});

test('each call returns a fresh object, so one page cannot mutate another', () => {
  const a = buildReturnPolicy();
  a.merchantReturnDays = 1;
  assert.equal(buildReturnPolicy().merchantReturnDays, 14);
});

test('no page defines its own return policy: they all use the shared builder', async () => {
  const { readdirSync, readFileSync, statSync } = await import('node:fs');
  const { join } = await import('node:path');
  const root = new URL('..', import.meta.url).pathname;
  const offenders = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      if (['node_modules', '.next', '.git', 'tests'].includes(name)) continue;
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (/\.(ts|tsx)$/.test(name) && !path.endsWith('lib/return-policy.ts') && readFileSync(path, 'utf8').includes('merchantReturnDays')) offenders.push(path.replace(root, ''));
    }
  };
  walk(root);
  assert.deepEqual(offenders, []);
});
