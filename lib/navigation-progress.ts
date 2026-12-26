/**
 * State behind the loading bar at the top of the page. A navigation starts it (see
 * instrumentation-client.ts) and it ends when the new page is on screen: the address has changed
 * and no loading skeleton is left. No imports on purpose, so it can be unit-tested with plain Node.
 */

export interface ProgressState {
  active: boolean;
  /** Changes with each new destination, so tapping one link again keeps the same slow timer. */
  id: number;
  /** Where she is going, for the "try again" full load. */
  href: string;
}

/** One spelling per page: decoded, locale-prefixed (unprefixed links go to /ar) and no trailing slash. */
function pageKey(pathname: string, search: string): string {
  let path = pathname.replace(/\/+$/, '');
  if (!/^\/(ar|en)(\/|$)/.test(path)) path = `/ar${path}`;
  try {
    path = decodeURIComponent(path);
  } catch {
    // A malformed escape: compare it as written.
  }
  const query = new URLSearchParams(search).toString();
  return query ? `${path}?${query}` : path;
}

export function createNavigationProgress() {
  let shown = '';
  let pending: string | null = null;
  let skeletons = 0;
  let state: ProgressState = { active: false, id: 0, href: '' };
  const listeners = new Set<() => void>();

  const update = (patch: Partial<ProgressState> = {}) => {
    const next = { ...state, ...patch, active: pending !== null || skeletons > 0 };
    if (next.active === state.active && next.id === state.id && next.href === state.href) return;
    state = next;
    listeners.forEach((listener) => listener());
  };

  return {
    get: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    /** A navigation to `href` began. */
    start(href: string, base: string) {
      const target = new URL(href, base);
      if (target.origin !== new URL(base).origin) return;
      const key = pageKey(target.pathname, target.search);
      if (key === shown) {
        pending = null;
        update();
      } else if (key !== pending) {
        pending = key;
        update({ id: state.id + 1, href: target.href });
      }
    },
    /** The router now shows this address. */
    rendered(pathname: string, search: string) {
      const key = pageKey(pathname, search);
      if (key === shown) return;
      shown = key;
      pending = null;
      update();
    },
    /** A loading skeleton is on screen; call the returned function when it leaves. */
    holdSkeleton() {
      skeletons += 1;
      update(pending === null && !state.active ? { id: state.id + 1, href: '' } : {});
      return () => {
        skeletons -= 1;
        update();
      };
    },
    /** The page came back from the back/forward cache. */
    reset() {
      pending = null;
      update();
    },
  };
}

export const navigationProgress = createNavigationProgress();
