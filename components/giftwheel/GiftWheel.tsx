'use client';

import { Check, Copy, Gift, X } from 'lucide-react';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { giftWheelService, type GiftWheelPrize, type GiftWheelSpinResult } from '@/lib/api/services/gift-wheel.service';
import {
  AUTO_OPEN_DELAY_MS,
  GIFT_WHEEL_FIRST_SEEN_KEY,
  GIFT_WHEEL_RESULT_KEY,
  GIFT_WHEEL_STATE_KEY,
  canAutoOpenOn,
  isUsableEmail,
  rotationFor,
  showsButtonOn,
} from '@/lib/gift-wheel';
import { getFixedT } from '@/lib/i18n-helpers';
import { setPendingPromo } from '@/lib/pending-promo';
import { useIsClient } from '@/hooks/useIsClient';
import { useAppSelector } from '@/store/hooks';
import WheelSvg from './WheelSvg';

type Phase = 'loading' | 'unavailable' | 'form' | 'spinning' | 'result';

const SPIN_MS = 5200;
const REDUCED_SPIN_MS = 900;

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode: the wheel may just open again on a later visit */
  }
}

function readStoredResult(): GiftWheelSpinResult | null {
  const raw = readStorage(GIFT_WHEEL_RESULT_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as GiftWheelSpinResult;
    return parsed && typeof parsed === 'object' && 'won' in parsed ? parsed : null;
  } catch {
    return null;
  }
}

function pushDataLayer(payload: Record<string, unknown>): void {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

/**
 * Floating gift button plus the spin-to-win dialog. Opens by itself once per visitor, about
 * 20 seconds after their first visit, and never again once dismissed or used.
 * The server picks the prize; the wheel only animates to the slice it returned.
 */
export default function GiftWheel({ enabled }: { enabled: boolean }) {
  const pathname = usePathname();
  const params = useParams();
  const locale: 'ar' | 'en' = params?.locale === 'en' ? 'en' : 'ar';
  const t = getFixedT(locale, 'common');
  const mounted = useIsClient();

  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const accountEmail = isAuthenticated && user?.email && isUsableEmail(user.email) ? user.email : null;

  const [open, setOpen] = useState(false);
  const [remoteEnabled, setRemoteEnabled] = useState(true);
  const [phase, setPhase] = useState<Phase>('loading');
  const [prizes, setPrizes] = useState<GiftWheelPrize[]>([]);
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GiftWheelSpinResult | null>(null);
  const [rotation, setRotation] = useState(0);
  const [duration, setDuration] = useState(0);
  const [copied, setCopied] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const spinTimer = useRef<number | null>(null);
  const titleId = useId();
  const descId = useId();
  const errorId = useId();

  const finishSpin = useCallback(() => {
    if (spinTimer.current) window.clearTimeout(spinTimer.current);
    spinTimer.current = null;
    setPhase((current) => (current === 'spinning' ? 'result' : current));
  }, []);

  const openWheel = useCallback(() => {
    triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setOpen(true);
    setError(null);
    setCopied(false);

    let stored = readStoredResult();
    // A result kept from an earlier visit may hold a code that has run out since.
    if (stored?.code && stored.expires_at && Date.parse(stored.expires_at) < Date.now()) {
      stored = { ...stored, code: null, code_status: 'expired' };
    }
    if (stored) {
      setResult(stored);
      setPhase('result');
    } else {
      setPhase((current) => (current === 'spinning' || current === 'result' ? current : 'loading'));
    }

    giftWheelService
      .getPrizes()
      .then(({ prizes: list, enabled: on }) => {
        setPrizes(list);
        setRemoteEnabled(on);
        if (!stored) {
          setPhase((current) =>
            current === 'loading' ? (on && list.length > 0 ? 'form' : 'unavailable') : current,
          );
        }
      })
      .catch(() => {
        if (!stored) setPhase((current) => (current === 'loading' ? 'unavailable' : current));
      });
  }, []);

  const closeWheel = useCallback(() => {
    setOpen(false);
    if (!readStorage(GIFT_WHEEL_STATE_KEY)) writeStorage(GIFT_WHEEL_STATE_KEY, 'dismissed');
    finishSpin();
    triggerRef.current?.focus?.();
  }, [finishSpin]);

  // Opens by itself once: ~20s after the visitor was first seen, on a page where it won't get in the way.
  useEffect(() => {
    if (!enabled || !mounted) return;
    if (readStorage(GIFT_WHEEL_STATE_KEY)) return;

    let firstSeen = Number(readStorage(GIFT_WHEEL_FIRST_SEEN_KEY));
    if (!firstSeen) {
      firstSeen = Date.now();
      writeStorage(GIFT_WHEEL_FIRST_SEEN_KEY, String(firstSeen));
    }
    if (!canAutoOpenOn(pathname)) return;

    const wait = Math.max(0, firstSeen + AUTO_OPEN_DELAY_MS - Date.now());
    const timer = window.setTimeout(() => {
      if (readStorage(GIFT_WHEEL_STATE_KEY)) return;
      writeStorage(GIFT_WHEEL_STATE_KEY, 'shown');
      openWheel();
    }, wait);
    return () => window.clearTimeout(timer);
  }, [enabled, mounted, pathname, openWheel]);

  // While open: no page scroll behind, and focus starts inside the dialog.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      const target = emailRef.current ?? panelRef.current?.querySelector<HTMLElement>('[data-autofocus]');
      target?.focus();
    }, 30);
    return () => {
      document.body.style.overflow = previous;
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  useEffect(() => () => {
    if (spinTimer.current) window.clearTimeout(spinTimer.current);
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      closeWheel();
      return;
    }
    if (event.key !== 'Tab' || !panelRef.current) return;
    const focusable = Array.from(
      panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const spin = async () => {
    const typed = email.trim();
    if (!accountEmail && !isUsableEmail(typed)) {
      setError(t('giftWheel.emailInvalid'));
      emailRef.current?.focus();
      return;
    }

    setError(null);
    setPhase('spinning');

    try {
      const { result: spun } = await giftWheelService.spin(accountEmail ? undefined : typed);
      setResult(spun);
      writeStorage(GIFT_WHEEL_RESULT_KEY, JSON.stringify(spun));
      writeStorage(GIFT_WHEEL_STATE_KEY, 'used');
      if (spun.code) setPendingPromo(spun.code);

      const index =
        spun.slice_index ?? (spun.prize.id !== null ? prizes.findIndex((p) => p.id === spun.prize.id) : -1);

      if (spun.already_spun || index < 0 || prizes.length === 0) {
        setPhase('result');
        return;
      }

      pushDataLayer({ event: 'gift_wheel_spin', prize_type: spun.prize.type, prize_value: spun.prize.value });
      if (spun.won && !accountEmail) {
        pushDataLayer({ event: 'generate_lead', method: 'gift_wheel' });
      }

      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const ms = reduced ? REDUCED_SPIN_MS : SPIN_MS;
      setDuration(ms);
      setRotation((current) => rotationFor(index, prizes.length, current, reduced ? 1 : 6, Math.random() - 0.5));
      // Fallback in case transitionend never fires (tab hidden, element re-rendered).
      spinTimer.current = window.setTimeout(finishSpin, ms + 400);
    } catch (err) {
      const status = (err as { statusCode?: number }).statusCode;
      const fieldErrors = (err as { errors?: Record<string, string[]> }).errors;
      const message = fieldErrors?.email?.[0] ?? (err instanceof Error ? err.message : '');
      if (status === 403 || status === 503) {
        setRemoteEnabled(false);
        setPhase('unavailable');
        return;
      }
      setPhase('form');
      setError(status === 422 || status === 429 ? message || t('giftWheel.error') : t('giftWheel.error'));
    }
  };

  const copyCode = async () => {
    if (!result?.code) return;
    try {
      await navigator.clipboard.writeText(result.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the code is still shown and selectable */
    }
  };

  if (!enabled || !mounted) return null;

  const formatDate = (iso: string | null) =>
    iso
      ? new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long' }).format(
          new Date(iso),
        )
      : '';

  const showButton = showsButtonOn(pathname) && remoteEnabled;
  const spinning = phase === 'spinning';

  return (
    <>
      {showButton && !open && (
        <button
          type="button"
          onClick={openWheel}
          aria-label={t('giftWheel.launcher')}
          aria-haspopup="dialog"
          title={t('giftWheel.launcher')}
          className="fixed left-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-6 md:left-6 z-40 grid h-12 w-12 place-items-center rounded-full bg-brand text-white shadow-lg ring-4 ring-white/80 transition hover:bg-brand-dark focus:outline-none focus-visible:ring-brand-light"
        >
          <span className="absolute inset-0 rounded-full bg-brand/40 motion-safe:animate-ping" aria-hidden="true" />
          <Gift className="relative h-6 w-6" aria-hidden="true" />
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeWheel();
          }}
        >
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descId}
            dir={locale === 'ar' ? 'rtl' : 'ltr'}
            onKeyDown={handleKeyDown}
            className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-brand-cream px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-5 shadow-2xl sm:max-w-md sm:rounded-3xl sm:pb-6"
          >
            <button
              type="button"
              onClick={closeWheel}
              aria-label={t('giftWheel.close')}
              data-autofocus
              className="absolute end-3 top-3 grid h-9 w-9 place-items-center rounded-full text-brand-ink/70 hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="mb-4 pe-8 text-center">
              <h2 id={titleId} className="text-xl font-extrabold text-brand-ink">
                {phase === 'result' && result
                  ? result.already_spun
                    ? t('giftWheel.alreadyTitle')
                    : result.won
                      ? t('giftWheel.wonTitle', { prize: result.prize.label })
                      : t('giftWheel.lostTitle')
                  : t('giftWheel.title')}
              </h2>
              <p id={descId} className="mt-1 text-sm text-neutral-600">
                {phase === 'unavailable' ? t('giftWheel.unavailable') : phase === 'result' ? '' : t('giftWheel.subtitle')}
              </p>
            </div>

            {phase === 'loading' && (
              <div className="mx-auto my-8 h-10 w-10 animate-spin rounded-full border-4 border-brand/20 border-t-brand" />
            )}

            {(phase === 'form' || phase === 'spinning') && (
              <>
                <WheelSvg
                  prizes={prizes}
                  locale={locale}
                  rotation={rotation}
                  durationMs={duration}
                  label={t('giftWheel.wheelLabel', { count: prizes.length })}
                  onSpinEnd={finishSpin}
                />

                <form
                  className="mt-5 space-y-3"
                  noValidate
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (!spinning) void spin();
                  }}
                >
                  {accountEmail ? (
                    <p className="text-center text-sm text-neutral-700">
                      {t('giftWheel.accountEmail', { email: accountEmail })}
                    </p>
                  ) : (
                    <div>
                      <label htmlFor={`${titleId}-email`} className="mb-1 block text-sm font-semibold text-brand-ink">
                        {t('giftWheel.emailLabel')}
                      </label>
                      <input
                        ref={emailRef}
                        id={`${titleId}-email`}
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        dir="ltr"
                        required
                        value={email}
                        disabled={spinning}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder={t('giftWheel.emailPlaceholder')}
                        aria-invalid={error ? true : undefined}
                        aria-describedby={error ? errorId : `${titleId}-hint`}
                        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-start text-base outline-none focus:border-brand focus:ring-2 focus:ring-brand/30"
                      />
                      <p id={`${titleId}-hint`} className="mt-1 text-xs text-neutral-500">
                        {t('giftWheel.emailHint')}
                      </p>
                    </div>
                  )}

                  {error && (
                    <p id={errorId} role="alert" className="text-sm font-medium text-brand-terracotta">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={spinning}
                    className="w-full rounded-xl bg-brand py-3 text-base font-bold text-white shadow transition hover:bg-brand-dark disabled:opacity-70 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                  >
                    {spinning ? t('giftWheel.spinning') : t('giftWheel.spin')}
                  </button>
                </form>
              </>
            )}

            {phase === 'result' && result && (
              <div className="space-y-4 text-center" aria-live="polite">
                {result.won && result.code ? (
                  <>
                    {result.already_spun && (
                      <>
                        <p className="text-base font-bold text-brand">{result.prize.label}</p>
                        <p className="text-sm text-neutral-700">{t('giftWheel.sameCode')}</p>
                      </>
                    )}
                    <div className="rounded-2xl border-2 border-dashed border-brand bg-white p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                        {t('giftWheel.codeLabel')}
                      </p>
                      <p dir="ltr" className="mt-1 select-all font-mono text-2xl font-extrabold tracking-widest text-brand-ink">
                        {result.code}
                      </p>
                      <button
                        type="button"
                        onClick={copyCode}
                        className="mt-3 inline-flex items-center gap-2 rounded-full bg-brand-mint px-4 py-2 text-sm font-semibold text-brand-dark hover:bg-brand/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                        {copied ? t('giftWheel.copied') : t('giftWheel.copy')}
                      </button>
                    </div>
                    <p className="text-sm text-neutral-700">{t('giftWheel.expires', { date: formatDate(result.expires_at) })}</p>
                    {!isAuthenticated && <p className="text-xs text-neutral-500">{t('giftWheel.savedForCart')}</p>}
                  </>
                ) : (
                  <p className="text-sm text-neutral-700">
                    {t(
                      result.code_status === 'used'
                        ? 'giftWheel.codeUsed'
                        : result.code_status === 'expired'
                          ? 'giftWheel.codeExpired'
                          : 'giftWheel.lostBody',
                      { date: formatDate(result.next_spin_at) },
                    )}
                  </p>
                )}

                <Link
                  href={`/${locale}/catalog`}
                  onClick={closeWheel}
                  className="block w-full rounded-xl bg-brand py-3 text-base font-bold text-white hover:bg-brand-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                >
                  {t('giftWheel.shop')}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
