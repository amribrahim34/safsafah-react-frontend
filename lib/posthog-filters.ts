/**
 * Errors PostHog should not record. No imports on purpose, so it can be unit-tested with plain Node.
 */

interface CapturedException {
  value?: string;
  stacktrace?: { frames?: Array<{ filename?: string; abs_path?: string }> };
}

/**
 * The Facebook and Instagram in-app browsers inject their own scripts (iabjs://) that fail with
 * "Java object is gone" when the app drops its side of the bridge. Nothing on the site can fix
 * that. Only an exception with both marks is dropped; `before_send` returns null to drop it.
 */
export function dropInAppBrowserNoise<T extends { event?: string; properties?: Record<string, unknown> } | null>(
  event: T,
): T | null {
  if (event?.event !== '$exception') return event;
  const list = event.properties?.$exception_list;
  if (!Array.isArray(list)) return event;
  const isNoise = (list as CapturedException[]).some(
    (item) =>
      item.value?.includes('Java object is gone') &&
      item.stacktrace?.frames?.some((frame) =>
        `${frame.filename ?? ''} ${frame.abs_path ?? ''}`.includes('iabjs://'),
      ),
  );
  return isNoise ? null : event;
}
