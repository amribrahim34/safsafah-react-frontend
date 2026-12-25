'use client';

import { useId, useRef, useState, type PointerEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CARD_MESSAGE_MAX, RECIPIENTS, type Recipient } from '@/lib/boxes';
import { getFixedT } from '@/lib/i18n-helpers';

type Choice = { person: Recipient; index: number };

interface Props {
  lang: 'ar' | 'en';
  value: string;
  onChange: (message: string) => void;
  onBlur?: () => void;
  error?: string;
}

/**
 * The paper card: choose who it is for, flip through ready messages on the card itself, or write
 * your own. A message the shopper has edited is never replaced without asking.
 */
export default function MessagePicker({ lang, value, onChange, onBlur, error }: Props) {
  const t = getFixedT(lang, 'boxes');
  const id = useId();
  const messages = (person: Recipient) => t(`messages.${person}`, { returnObjects: true }) as unknown as string[];

  // A card opened for editing may already hold one of the ready messages.
  const [choice, setChoice] = useState<Choice | null>(() => {
    for (const person of RECIPIENTS) {
      const index = messages(person).indexOf(value);
      if (index >= 0) return { person, index };
    }
    return null;
  });
  const [edited, setEdited] = useState(() => value !== '' && choice === null);
  const [writing, setWriting] = useState(false);
  const [pending, setPending] = useState<Choice | null>(null);
  const swipeStart = useRef<number | null>(null);

  const apply = (next: Choice) => {
    setChoice(next);
    setEdited(false);
    setWriting(false);
    setPending(null);
    onChange(messages(next.person)[next.index]);
  };
  const choose = (next: Choice) => {
    if (edited && value.trim()) setPending(next);
    else apply(next);
  };
  const step = (by: 1 | -1) => {
    if (!choice) return;
    const count = messages(choice.person).length;
    choose({ person: choice.person, index: (choice.index + by + count) % count });
  };

  // A swipe turns the card the way its language turns a page.
  const onPointerUp = (e: PointerEvent) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (start === null || writing || Math.abs(e.clientX - start) < 40) return;
    const towardsStartOfLine = e.clientX < start;
    step(towardsStartOfLine === (lang === 'en') ? 1 : -1);
  };

  const Previous = lang === 'ar' ? ChevronRight : ChevronLeft;
  const Next = lang === 'ar' ? ChevronLeft : ChevronRight;
  const arrow = 'grid h-11 w-11 place-items-center rounded-full border border-brand/30 text-brand-dark hover:bg-brand-mint';

  return (
    <div className="ph-no-capture">
      <fieldset>
        <legend className="mb-2 font-bold text-brand-ink">{t('card.recipientQuestion')}</legend>
        <div className="flex flex-wrap gap-1.5">
          {RECIPIENTS.map((person) => (
            <button
              key={person}
              type="button"
              aria-pressed={choice?.person === person}
              onClick={() => choose({ person, index: 0 })}
              className={`min-h-11 min-w-11 rounded-full border px-2.5 text-sm font-semibold ${choice?.person === person ? 'border-brand bg-brand-mint text-brand-dark' : 'border-neutral-300 text-neutral-800'}`}
            >
              {t(`card.people.${person}`)}
            </button>
          ))}
        </div>
      </fieldset>

      <p id={`${id}-choose`} className="mt-4 text-sm text-neutral-700">{t('card.choose')}</p>

      <div className="mt-2 rounded-2xl bg-brand-mint p-3 sm:p-5">
        <div
          className={`rounded-lg border bg-brand-cream p-4 text-brand-ink ${error ? 'border-brand-terracotta' : 'border-brand-ink/10'} ${writing ? '' : 'touch-pan-y'}`}
          onPointerDown={(e) => (swipeStart.current = e.clientX)}
          onPointerUp={onPointerUp}
        >
          {writing ? (
            <>
              <label htmlFor="box-cardMessage" className="text-sm font-semibold">{t('card.message')}</label>
              <textarea
                id="box-cardMessage"
                autoFocus
                rows={4}
                maxLength={CARD_MESSAGE_MAX}
                value={value}
                aria-invalid={!!error}
                aria-describedby={`${id}-count`}
                onChange={(e) => {
                  setEdited(true);
                  onChange(e.target.value);
                }}
                onBlur={onBlur}
                className="mt-1 w-full rounded-lg border border-neutral-300 bg-white p-3 text-base leading-relaxed"
              />
              <p id={`${id}-count`} dir="ltr" className="text-end text-sm text-neutral-600">
                {[...value].length}/{CARD_MESSAGE_MAX}
              </p>
            </>
          ) : (
            <p aria-live="polite" dir="auto" className={`grid min-h-24 place-items-center whitespace-pre-line text-center leading-loose ${value ? 'text-lg font-semibold' : 'text-neutral-600'}`}>
              {value || t('card.placeholder')}
            </p>
          )}

          {choice && !writing && (
            <div className="mt-3 flex items-center justify-center gap-4">
              <button type="button" onClick={() => step(-1)} aria-label={t('card.previous')} className={arrow}>
                <Previous size={20} aria-hidden />
              </button>
              <span className="min-w-16 text-center text-sm text-neutral-600">
                {t('card.position', { current: choice.index + 1, total: messages(choice.person).length })}
              </span>
              <button type="button" onClick={() => step(1)} aria-label={t('card.next')} className={arrow}>
                <Next size={20} aria-hidden />
              </button>
            </div>
          )}
        </div>
      </div>

      {pending && (
        <div role="alertdialog" aria-labelledby={`${id}-replace`} className="mt-2 rounded-xl border border-brand/30 p-3">
          <p id={`${id}-replace`} className="font-semibold">{t('card.replaceQuestion')}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" autoFocus onClick={() => setPending(null)} className="min-h-11 rounded-xl bg-brand px-4 font-semibold text-white hover:bg-brand-dark">
              {t('card.replaceNo')}
            </button>
            <button type="button" onClick={() => apply(pending)} className="min-h-11 rounded-xl border border-neutral-300 px-4 font-semibold">
              {t('card.replaceYes')}
            </button>
          </div>
        </div>
      )}

      {!writing && (
        <button
          type="button"
          id={writing ? undefined : 'box-cardMessage'}
          onClick={() => setWriting(true)}
          className="mt-1 inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4"
        >
          {value ? t('card.edit') : t('card.write')}
        </button>
      )}
      {error && <p role="alert" className="text-sm text-brand-terracotta">{error}</p>}
    </div>
  );
}
