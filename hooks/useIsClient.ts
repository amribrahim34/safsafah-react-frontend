import { useSyncExternalStore } from 'react';

const subscribeToNothing = () => () => {};

/**
 * False while rendering on the server and during hydration, true afterwards in the browser.
 * Use it to hold back anything that differs between server and client (dates, localStorage,
 * the signed-in user) so the first render matches the server's.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(subscribeToNothing, () => true, () => false);
}
