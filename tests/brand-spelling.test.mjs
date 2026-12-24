import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const OLD = 'صفصافه';
const NEW = 'صفصافة';
const root = new URL('..', import.meta.url).pathname;

function* sourceFiles(dir) {
  for (const name of readdirSync(dir)) {
    if (['node_modules', '.next', '.git', 'tests'].includes(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* sourceFiles(path);
    else if (/\.(ts|tsx|js|json|webmanifest|txt|md|html)$/.test(name)) yield path;
  }
}

test('the brand is spelled صفصافة everywhere users or Google can see it', () => {
  const offenders = [];
  for (const file of sourceFiles(root)) {
    readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      // Title builders still recognise the old spelling, because titles saved in the admin may use it.
      if (line.includes(OLD) && !line.includes('.includes(')) offenders.push(`${file.replace(root, '')}:${i + 1}`);
    });
  }
  assert.deepEqual(offenders, [], `old spelling "${OLD}" found, use "${NEW}"`);
});

test('title builders accept both spellings so admin-written titles do not get a second brand suffix', () => {
  for (const file of ['app/[locale]/_lib/collectionMetadata.ts', 'app/[locale]/_lib/seoLandingMetadata.ts', 'app/[locale]/blog/[slug]/page.tsx']) {
    const src = readFileSync(join(root, file), 'utf8');
    assert.ok(src.includes(`includes('${OLD}')`) && src.includes(`includes('${NEW}')`), file);
  }
});
