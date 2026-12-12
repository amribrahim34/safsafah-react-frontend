'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { openAuthModal, type AuthModalView } from '@/store/slices/authModalSlice';
import { useLocaleRouter } from '@/lib/locale-navigation';
import { readNextFromLocation } from '@/lib/auth-redirect';
import { useDir } from '@/hooks/useDir';

/**
 * Behind the old /login, /signup and /forgot-password links (Google, emails, bookmarks and
 * account pages still use them). Opens the sign-in window on the requested view; a visitor
 * who is already signed in goes straight to `next` (or home).
 */
export default function AuthRoutePage({ view }: { view: AuthModalView }) {
  const dispatch = useAppDispatch();
  const router = useLocaleRouter();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  useDir();

  useEffect(() => {
    if (isAuthenticated) {
      router.replace(readNextFromLocation());
      return;
    }
    dispatch(openAuthModal({ view }));
    // Only on arrival: later changes (e.g. switching views inside the window) are the window's.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isAuthenticated) router.replace(readNextFromLocation());
  }, [isAuthenticated, router]);

  return <div className="min-h-[60vh] bg-neutral-50" aria-hidden="true" />;
}
