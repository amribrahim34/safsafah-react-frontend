'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/store/hooks';
import { useLocale } from '@/lib/locale-navigation';
import { buildAuthUrl } from '@/lib/auth-redirect';

/**
 * For pages that need an account. Sends a guest to the login page and brings them back to
 * `nextPath` afterwards. `ready` is true once we know the visitor is signed in, so pages can
 * hold off fetching and rendering until then (the session is only known on the client).
 */
export function useRequireLogin(nextPath: string): { ready: boolean } {
  const router = useRouter();
  const locale = useLocale();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  // False while rendering on the server and during hydration, true afterwards.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  useEffect(() => {
    if (mounted && !isAuthenticated) {
      router.replace(buildAuthUrl('login', locale, nextPath));
    }
  }, [mounted, isAuthenticated, router, locale, nextPath]);

  return { ready: mounted && isAuthenticated };
}
