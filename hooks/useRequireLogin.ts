'use client';

import { useSyncExternalStore } from 'react';
import { useAppSelector } from '@/store/hooks';

/**
 * For pages that need an account. Guests are no longer redirected to a login page: they
 * stay where they are and the page shows <LoginRequired /> (which opens the sign-in window)
 * when `needsLogin` is true. `ready` is true once we know the visitor is signed in, so pages
 * can hold off fetching until then (the session is only known on the client).
 */
export function useRequireLogin(): { ready: boolean; needsLogin: boolean } {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  // False while rendering on the server and during hydration, true afterwards.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  return { ready: mounted && isAuthenticated, needsLogin: mounted && !isAuthenticated };
}
