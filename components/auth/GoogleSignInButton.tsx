'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { env } from '@/config';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { googleLogin } from '@/store/slices/authSlice';
import { readNextFromLocation } from '@/lib/auth-redirect';
import { useLocaleRouter } from '@/lib/locale-navigation';
import { pushAuthEvent } from '@/lib/gtm-auth';
import posthog from '@/lib/posthog-client';

/** The part of Google Identity Services (accounts.google.com/gsi/client) used here. */
interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleAccountsId {
  initialize(config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    ux_mode?: 'popup' | 'redirect';
    context?: 'signin' | 'signup' | 'use';
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
    itp_support?: boolean;
  }): void;
  renderButton(
    parent: HTMLElement,
    options: {
      type?: 'standard' | 'icon';
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
      shape?: 'rectangular' | 'pill' | 'circle' | 'square';
      logo_alignment?: 'left' | 'center';
      width?: number;
      locale?: string;
    },
  ): void;
}

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleAccountsId } };
  }
}

const GSI_SRC = 'https://accounts.google.com/gsi/client';
/** Google's button is at most 400px wide. */
const MAX_BUTTON_WIDTH = 400;

interface GoogleSignInButtonProps {
  isRTL: boolean;
  /** Which page the button is on; tells Google's prompt wording. */
  context: 'signin' | 'signup';
}

/**
 * "Continue with Google" for the login and signup pages.
 * Renders nothing when NEXT_PUBLIC_GOOGLE_CLIENT_ID is not set.
 * Errors show through the page's own auth error box (state.auth.error).
 */
export default function GoogleSignInButton({ isRTL, context }: GoogleSignInButtonProps) {
  const clientId = env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const dispatch = useAppDispatch();
  const router = useLocaleRouter();
  const isLoading = useAppSelector((state) => state.auth.isLoading);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [width, setWidth] = useState(0);

  const handleCredential = useCallback(
    async (response: GoogleCredentialResponse) => {
      if (!response.credential) return;

      const result = await dispatch(googleLogin(response.credential));
      if (!googleLogin.fulfilled.match(result)) return;

      const { user, is_new_user: isNewUser } = result.payload;
      pushAuthEvent(isNewUser, 'google');
      posthog.identify(String(user.id), { email: user.email, name: user.name });
      posthog.capture(isNewUser ? 'user_signed_up' : 'user_logged_in', {
        login_method: 'google',
      });
      // The cart is loaded by AuthSyncInitializer after it has merged the guest cart.
      router.push(readNextFromLocation());
    },
    [dispatch, router],
  );

  // Google keeps the first callback it was given; route it through a ref so it stays current.
  const callbackRef = useRef(handleCredential);
  useEffect(() => {
    callbackRef.current = handleCredential;
  }, [handleCredential]);

  // Fit the button to its column (Google takes a fixed pixel width).
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const next = Math.min(Math.floor(el.getBoundingClientRect().width), MAX_BUTTON_WIDTH);
      setWidth((prev) => (Math.abs(prev - next) > 8 ? next : prev));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [clientId]);

  useEffect(() => {
    const gsi = window.google?.accounts?.id;
    const el = containerRef.current;
    if (!clientId || !scriptReady || !gsi || !el || width <= 0) return;

    gsi.initialize({
      client_id: clientId,
      callback: (response) => {
        void callbackRef.current(response);
      },
      ux_mode: 'popup',
      context,
      auto_select: false,
      itp_support: true,
    });
    el.innerHTML = '';
    gsi.renderButton(el, {
      type: 'standard',
      theme: 'outline',
      size: 'large',
      text: 'continue_with',
      shape: 'pill',
      logo_alignment: 'center',
      width,
      locale: isRTL ? 'ar' : 'en',
    });
  }, [clientId, scriptReady, width, isRTL, context]);

  if (!clientId) return null;

  const label = isRTL ? 'المتابعة باستخدام Google' : 'Continue with Google';

  return (
    <div className="mb-6">
      <Script src={GSI_SRC} strategy="lazyOnload" onReady={() => setScriptReady(true)} />

      <div className="relative" aria-busy={isLoading}>
        {/* Google's own button is drawn in here; the height is kept so nothing jumps when it loads. */}
        <div
          ref={containerRef}
          className={`flex min-h-[44px] w-full justify-center ${isLoading ? 'pointer-events-none opacity-60' : ''}`}
        />
        {!scriptReady && (
          // Stand-in until Google's script has loaded; Google draws the real button in the same place.
          <div
            aria-hidden="true"
            className="absolute inset-0 mx-auto flex max-w-[400px] items-center justify-center rounded-full border border-neutral-300 bg-white text-sm font-medium text-neutral-500"
          >
            {label}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 mt-6 text-sm text-neutral-500">
        <span className="h-px flex-1 bg-neutral-200" />
        <span>{isRTL ? 'أو' : 'or'}</span>
        <span className="h-px flex-1 bg-neutral-200" />
      </div>
    </div>
  );
}
