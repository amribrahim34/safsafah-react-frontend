'use client';

import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { closeAuthModal } from '@/store/slices/authModalSlice';
import { useLocaleRouter } from '@/lib/locale-navigation';
import { isAuthRoutePath, readNextFromLocation, safeNextPath } from '@/lib/auth-redirect';

/**
 * What happens right after a successful sign-in or sign-up (email, mobile or Google):
 * close the sign-in window, then go to the page it was opened for, if any. Opened from a
 * normal page with no destination, the visitor simply stays where they were. On the
 * /login, /signup and /forgot-password links, go to their `next` parameter (or home).
 */
export function useAuthSuccess(): () => void {
  const dispatch = useAppDispatch();
  const router = useLocaleRouter();
  const next = useAppSelector((state) => state.authModal.next);

  return useCallback(() => {
    dispatch(closeAuthModal());
    const target = safeNextPath(next);
    if (target) {
      router.push(target);
      return;
    }
    if (typeof window !== 'undefined' && isAuthRoutePath(window.location.pathname)) {
      router.push(readNextFromLocation());
    }
  }, [dispatch, router, next]);
}
