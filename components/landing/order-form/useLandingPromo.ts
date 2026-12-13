'use client';

import { useEffect, useState } from 'react';
import { usePendingPromo } from '@/hooks/usePendingPromo';
import { ApiException, ordersService } from '@/lib/api';
import { getFixedT } from '@/lib/i18n-helpers';
import { clearPendingPromo, normalizePromoCode, promoErrorKind } from '@/lib/pending-promo';
import posthog from '@/lib/posthog-client';
import type { GuestQuote } from '@/types/models/order';
import type { LandingLang } from '../types';

interface Check {
  key: string;
  quote?: GuestQuote;
  error?: string;
}

/**
 * The promo code of a landing order form. A code from a promoter link (?promo=CODE) fills itself
 * in. The discount shown always comes from the server, for the quantity currently chosen.
 */
export function useLandingPromo(productId: number, units: number, lang: LandingLang) {
  const t = getFixedT(lang, 'landingShared');
  const fromLink = usePendingPromo();

  // null until the shopper types; until then the field follows the code from the link.
  const [draft, setDraft] = useState<string | null>(null);
  const [applied, setApplied] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [check, setCheck] = useState<Check | null>(null);
  const [rejected, setRejected] = useState<string | null>(null);

  const code = draft === null ? fromLink : applied;
  const input = draft ?? fromLink ?? '';
  const key = code ? `${code}:${units}:${attempt}` : '';
  const current = check?.key === key ? check : null;

  useEffect(() => {
    if (!code) return;
    let stale = false;

    ordersService
      .guestQuote({ promoCode: code, items: [{ product_id: productId, quantity: units }] })
      .then((quote) => {
        if (stale) return;
        setCheck({ key, quote });
        posthog.capture('landing_promo_applied', { promo_code: code, product_id: productId });
      })
      .catch((err) => {
        if (stale) return;
        const status = err instanceof ApiException ? err.statusCode : undefined;
        const reason = err instanceof ApiException ? (err.errors?.code?.[0] ?? err.message) : null;
        const kind = promoErrorKind(reason, lang);
        const error =
          status === 422
            ? kind.kind === 'server' ? kind.text : t('orderPromo.invalid')
            : t('orderPromo.couldNotCheck');
        setCheck({ key, error });
      });

    return () => {
      stale = true;
    };
    // `key` covers code, units and retries.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, productId]);

  const edit = (value: string) => {
    setDraft(value);
    setApplied(null);
    setRejected(null);
  };

  const apply = () => {
    setRejected(null);
    const normalized = normalizePromoCode(input);
    if (!normalized) {
      setRejected(input.trim() ? t('orderPromo.invalid') : null);
      return;
    }
    setDraft(normalized);
    setApplied(normalized);
    setAttempt((n) => n + 1);
  };

  return {
    input,
    edit,
    apply,
    remove: () => {
      edit('');
      clearPendingPromo();
    },
    quote: current?.quote ?? null,
    checking: Boolean(code) && !current,
    error: rejected ?? current?.error ?? null,
    /** The server refused the order because of the code. */
    reject: (message: string) => setRejected(message),
    /** What to send with the order. A broken code from a link never blocks an order. */
    codeToSend: draft !== null ? draft.trim() || undefined : current?.error ? undefined : fromLink ?? undefined,
    reset: () => {
      clearPendingPromo();
      setDraft(null);
      setApplied(null);
      setRejected(null);
    },
  };
}

export type LandingPromo = ReturnType<typeof useLandingPromo>;
