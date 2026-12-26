import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { dropInAppBrowserNoise } = await loadTs('../lib/posthog-filters.ts', import.meta.url);

const exception = (value, filename, event = '$exception') => ({
  event,
  properties: { $exception_list: [{ type: 'Error', value, stacktrace: { frames: [{ filename }] } }] },
});

test("drops the Facebook browser's own bridge error", () => {
  assert.equal(dropInAppBrowserNoise(exception('Error invoking postMessage: Java object is gone', 'iabjs://pcm.js')), null);
});

test('keeps everything else', () => {
  for (const event of [
    exception('Java object is gone', 'https://safsafah.com/_next/static/app.js'),
    exception('Cannot read properties of undefined', 'iabjs://pcm.js'),
    exception('Java object is gone', 'iabjs://pcm.js', 'order_placement_failed'),
    { event: '$exception', properties: {} },
    { event: '$pageview' },
  ]) assert.equal(dropInAppBrowserNoise(event), event);
  assert.equal(dropInAppBrowserNoise(null), null);
});
