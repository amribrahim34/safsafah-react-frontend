'use client';

import { useState } from 'react';
import { cardFieldError, earliestDate } from '@/lib/boxes';
import { isValidEgyptianMobile, normalizeEgyptianMobile } from '@/lib/phone';
import { getFixedT } from '@/lib/i18n-helpers';
import { ApiException } from '@/lib/api/client';
import type { BoxCard, BoxMeta } from '@/types/api/box.types';

const FIELDS: (keyof BoxCard)[] = ['cardMessage', 'cardTo', 'cardFrom', 'neededBy', 'recipientPhone'];

export const EMPTY_CARD: BoxCard = { cardFrom: '', cardTo: '', cardMessage: '', neededBy: '', shipsToRecipient: false, recipientPhone: '' };

/** The values and errors of one gift card: the box page and the cart editor share it. */
export function useCardForm(lang: 'ar' | 'en', meta: BoxMeta, initial: BoxCard = EMPTY_CARD) {
  const t = getFixedT(lang, 'boxes');
  const [card, setCard] = useState<BoxCard>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof BoxCard, string>>>({});
  const minDate = earliestDate(meta.minLeadDays);

  const check = (field: keyof BoxCard, values: BoxCard): string => {
    const key = cardFieldError(field, values, minDate, isValidEgyptianMobile);
    if (!key) return '';
    if (field === 'cardMessage' && key === 'required') return t('errors.message');
    return t(`errors.${key}`, { date: minDate });
  };

  return {
    card,
    errors,
    minDate,
    set(patch: Partial<BoxCard>) {
      setCard((current) => ({ ...current, ...patch }));
      setErrors((current) => ({ ...current, ...Object.fromEntries(Object.keys(patch).map((key) => [key, ''])) }));
    },
    blur(field: keyof BoxCard) {
      setErrors((current) => ({ ...current, [field]: check(field, card) }));
    },
    /** Checks every field, shows each problem by its field and focuses the first one. */
    validate(): boolean {
      const found = Object.fromEntries(FIELDS.map((field) => [field, check(field, card)]));
      setErrors(found);
      const first = FIELDS.find((field) => found[field]);
      if (first) document.getElementById(`box-${first}`)?.focus();
      return !first;
    },
    /** Puts the server's messages under their fields; false when none of them belongs to a field. */
    showServerErrors(error: unknown): boolean {
      if (!(error instanceof ApiException) || !error.errors) return false;
      const found = Object.fromEntries(FIELDS.flatMap((field) => (error.errors?.[field] ? [[field, error.errors[field][0]]] : [])));
      setErrors(found);
      return Object.keys(found).length > 0;
    },
    /** The card as it is sent. */
    payload(): BoxCard {
      return {
        ...card,
        cardFrom: card.cardFrom.trim(),
        cardTo: card.cardTo.trim(),
        cardMessage: card.cardMessage.trim(),
        recipientPhone: card.shipsToRecipient ? normalizeEgyptianMobile(card.recipientPhone ?? '') : null,
      };
    },
  };
}
