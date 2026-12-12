import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const container = JSON.parse(
  readFileSync(new URL('../gtm/safsafah-gtm-container.json', import.meta.url), 'utf8'),
).containerVersion;
const analyticsSource = readFileSync(new URL('../lib/analytics.ts', import.meta.url), 'utf8');

const BUILT_IN_TRIGGERS = new Set(['2147479553', '2147479573']);
const variableNames = new Set([
  ...container.variable.map((v) => v.name),
  ...container.builtInVariable.map((v) => v.name),
  '_event',
]);

function referencedVariables(node, found = new Set()) {
  if (typeof node === 'string') {
    for (const match of node.matchAll(/\{\{([^}]+)\}\}/g)) found.add(match[1]);
  } else if (Array.isArray(node)) {
    node.forEach((child) => referencedVariables(child, found));
  } else if (node && typeof node === 'object') {
    Object.values(node).forEach((child) => referencedVariables(child, found));
  }
  return found;
}

test('every {{variable}} used in the GTM container is defined', () => {
  const missing = [...referencedVariables([container.tag, container.trigger, container.variable])].filter(
    (name) => !variableNames.has(name),
  );
  assert.deepEqual(missing, []);
});

test('every tag fires on a trigger that exists and every setup tag exists', () => {
  const triggerIds = new Set(container.trigger.map((t) => t.triggerId));
  const tagNames = new Set(container.tag.map((t) => t.name));
  for (const tag of container.tag) {
    for (const id of tag.firingTriggerId) {
      assert.ok(triggerIds.has(id) || BUILT_IN_TRIGGERS.has(id), `${tag.name}: unknown trigger ${id}`);
    }
    for (const setup of tag.setupTag ?? []) {
      assert.ok(tagNames.has(setup.tagName), `${tag.name}: unknown setup tag ${setup.tagName}`);
    }
  }
});

test('the shopper-events trigger covers every event the site pushes', () => {
  const trigger = container.trigger.find((t) => t.name === 'CE - Shopper events');
  const pattern = new RegExp(trigger.customEventFilter[0].parameter.find((p) => p.key === 'arg1').value);
  const pushed = [...analyticsSource.matchAll(/(?:pushEcommerce\(|event: )'([a-z_]+)'/g)].map((m) => m[1]);
  assert.ok(pushed.length >= 8);
  for (const name of pushed.filter((n) => n !== 'virtual_page_view')) {
    assert.ok(pattern.test(name), `${name} is not sent to the tags`);
  }
  for (const name of ['gift_wheel_spin', 'generate_lead', 'login']) {
    assert.ok(pattern.test(name), `${name} is not sent to the tags`);
  }
});

test('custom HTML tags stay ES5 so GTM accepts them', () => {
  for (const tag of container.tag.filter((t) => t.type === 'html')) {
    const code = tag.parameter.find((p) => p.key === 'html').value;
    assert.doesNotMatch(code, /=>|\bconst\b|\blet\b|`/, `${tag.name} uses ES2015 syntax`);
  }
});
