'use client';

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import { X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { closeAuthModal, setAuthModalView, type AuthModalView } from '@/store/slices/authModalSlice';
import { clearError } from '@/store/slices/authSlice';
import { useLocale, useLocaleRouter } from '@/lib/locale-navigation';
import { isAuthRoutePath } from '@/lib/auth-redirect';
import LoginForm from './forms/LoginForm';
import SignupForm from './forms/SignupForm';
import ForgotPasswordForm from './forms/ForgotPasswordForm';

const DESKTOP_QUERY = '(min-width: 768px)';

function subscribeDesktop(callback: () => void) {
  const mql = window.matchMedia(DESKTOP_QUERY);
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

/**
 * The sign-in window: a centered dialog on desktop and a drawer that slides up from the
 * bottom on mobile. Holds sign in, create account and forgot password. Mounted once in the
 * locale layout and opened through the authModal slice (openAuthModal).
 */
export default function AuthModal() {
  const dispatch = useAppDispatch();
  const router = useLocaleRouter();
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const { open, view, reason } = useAppSelector((state) => state.authModal);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => true,
  );
  const panelRef = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();
  const lastFocused = useRef<HTMLElement | null>(null);

  const switchView = useCallback(
    (next: AuthModalView) => {
      dispatch(clearError());
      dispatch(setAuthModalView(next));
      panelRef.current?.scrollTo({ top: 0 });
    },
    [dispatch],
  );

  const close = useCallback(() => {
    dispatch(closeAuthModal());
    dispatch(clearError());
    // On the /login-style links there is no page under the window: go home instead of a blank page.
    if (!isAuthenticated && isAuthRoutePath(window.location.pathname)) {
      router.push('/');
    }
  }, [dispatch, router, isAuthenticated]);

  // Esc closes, the page behind does not scroll, focus goes into the window and back afterwards.
  useEffect(() => {
    if (!open) return;
    lastFocused.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    const focusTimer = window.setTimeout(() => {
      const first = panelRef.current?.querySelector<HTMLElement>('input, button:not([data-auth-close])');
      (first ?? panelRef.current)?.focus();
    }, 50);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(focusTimer);
      lastFocused.current?.focus?.();
    };
  }, [open, close]);

  const panelMotion = isDesktop
    ? { initial: { opacity: 0, scale: 0.96 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.96 } }
    : { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[1000] flex items-end md:items-center justify-center" dir={isRTL ? 'rtl' : 'ltr'}>
          <motion.div
            className="absolute inset-0 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            aria-hidden="true"
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
            tabIndex={-1}
            {...panelMotion}
            transition={{ type: 'tween', duration: 0.22, ease: 'easeOut' }}
            drag={isDesktop ? false : 'y'}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 600) close();
            }}
            className="relative w-full md:max-w-md max-h-[92vh] overflow-y-auto bg-white text-neutral-900 rounded-t-3xl md:rounded-3xl shadow-2xl px-5 pb-6 pt-3 md:p-6 outline-none"
          >
            {/* Drawer handle (mobile): drag it down to close */}
            <div
              className="md:hidden -mt-3 mb-1 flex justify-center py-3 touch-none cursor-grab"
              onPointerDown={(e) => dragControls.start(e)}
              aria-hidden="true"
            >
              <div className="h-1.5 w-12 rounded-full bg-neutral-300" />
            </div>

            <button
              type="button"
              data-auth-close
              onClick={close}
              aria-label={isRTL ? 'إغلاق' : 'Close'}
              className={`absolute top-3 ${isRTL ? 'left-3' : 'right-3'} rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800`}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            {reason && (
              <p className="mb-4 me-8 rounded-2xl bg-teal-50 border border-teal-100 px-3 py-2 text-sm text-teal-900">{reason}</p>
            )}

            {view === 'login' && <LoginForm locale={locale} onSwitchView={switchView} />}
            {view === 'signup' && <SignupForm locale={locale} onSwitchView={switchView} />}
            {view === 'forgot' && <ForgotPasswordForm locale={locale} onSwitchView={switchView} />}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
