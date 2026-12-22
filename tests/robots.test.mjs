import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { default: robots } = await loadTs('../app/robots.ts', import.meta.url);

test('crawlers may fetch /_next/ assets, but not /api/ or /ingest/', () => {
  assert.deepEqual(robots().rules.disallow, ['/api/', '/ingest/']);
});
