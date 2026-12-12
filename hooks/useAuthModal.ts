'use client';

import { useCallback } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { openAuthModal, type AuthModalView } from '@/store/slices/authModalSlice';

/**
 * Opens the sign-in window. Without `next` the visitor stays on the current page after
 * signing in; with it (an in-site path, no locale) they are taken there.
 */
export function useAuthModal() {
  const dispatch = useAppDispatch();
  return useCallback(
    (options?: { view?: AuthModalView; next?: string | null; reason?: string | null }) => {
      dispatch(openAuthModal(options));
    },
    [dispatch],
  );
}
