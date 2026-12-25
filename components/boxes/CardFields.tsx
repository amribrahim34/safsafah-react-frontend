'use client';

import MessagePicker from './MessagePicker';
import WhatsAppLink from './WhatsAppLink';
import type { useCardForm } from './useCardForm';
import { CARD_NAME_MAX } from '@/lib/boxes';
import { getFixedT } from '@/lib/i18n-helpers';
import type { BoxMeta } from '@/types/api/box.types';

interface Props {
  lang: 'ar' | 'en';
  meta: BoxMeta;
  whatsapp: string | null | undefined;
  form: ReturnType<typeof useCardForm>;
}

const inputClass = (error?: string) =>
  `mt-1 h-12 w-full rounded-xl border bg-white px-3 text-base ${error ? 'border-brand-terracotta' : 'border-neutral-300'}`;

/** Message, names, date and where to deliver. */
export default function CardFields({ lang, meta, whatsapp, form }: Props) {
  const t = getFixedT(lang, 'boxes');
  const { card, errors } = form;

  const field = (name: 'cardTo' | 'cardFrom' | 'neededBy' | 'recipientPhone', label: string, extra: React.InputHTMLAttributes<HTMLInputElement>, help?: React.ReactNode) => (
    <div>
      <label htmlFor={`box-${name}`} className="text-sm font-semibold text-brand-ink">{label}</label>
      <input
        id={`box-${name}`}
        value={card[name] ?? ''}
        onChange={(e) => form.set({ [name]: e.target.value })}
        onBlur={() => form.blur(name)}
        aria-invalid={!!errors[name]}
        aria-describedby={errors[name] ? `box-${name}-error` : undefined}
        className={inputClass(errors[name])}
        {...extra}
      />
      {errors[name] && <p id={`box-${name}-error`} className="mt-1 text-sm text-brand-terracotta">{errors[name]}</p>}
      {help && <p className="mt-1 text-sm text-neutral-600">{help}</p>}
    </div>
  );

  const delivery = (toHer: boolean, label: string, note: string) => (
    <label className={`flex min-h-11 cursor-pointer gap-3 rounded-xl border p-3 ${card.shipsToRecipient === toHer ? 'border-brand bg-brand-mint' : 'border-neutral-300'}`}>
      <input type="radio" name="box-delivery" checked={card.shipsToRecipient === toHer} onChange={() => form.set({ shipsToRecipient: toHer })} className="mt-1 accent-[#237971]" />
      <span>
        <span className="block font-semibold">{label}</span>
        <span className="block text-sm text-neutral-700">{note}</span>
      </span>
    </label>
  );

  return (
    <div className="ph-no-capture space-y-4">
      <MessagePicker lang={lang} value={card.cardMessage} onChange={(cardMessage) => form.set({ cardMessage })} onBlur={() => form.blur('cardMessage')} error={errors.cardMessage} />

      <div className="grid gap-4 sm:grid-cols-2">
        {field('cardTo', t('card.to'), { maxLength: CARD_NAME_MAX, autoComplete: 'off', dir: 'auto' })}
        {field('cardFrom', t('card.from'), { maxLength: CARD_NAME_MAX, autoComplete: 'given-name', dir: 'auto' })}
      </div>

      {field('neededBy', t('card.date'), { type: 'date', min: form.minDate }, (
        <>
          {t('card.dateHelp')}{' '}
          <WhatsAppLink number={whatsapp} message={t('card.dateMessage')} className="font-semibold text-brand underline">
            {t('card.openWhatsapp')}
          </WhatsAppLink>
        </>
      ))}

      {/* Without transfer details there is nowhere to pay in advance, so there is no choice to show. */}
      {meta.prepayDetails && (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-brand-ink">{t('card.delivery')}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {delivery(false, t('card.toMe'), t('card.toMeNote'))}
            {delivery(true, t('card.toHer'), t('card.toHerNote'))}
          </div>
        </fieldset>
      )}

      {meta.prepayDetails && card.shipsToRecipient && (
        <>
          {field('recipientPhone', t('card.recipientPhone'), { type: 'tel', inputMode: 'tel', dir: 'ltr', autoComplete: 'off' }, t('card.phoneNote'))}
          <div className="rounded-xl bg-brand-mint p-3 text-brand-ink">
            <p className="text-sm font-semibold">{t('card.transferTo')}</p>
            <p dir="auto" className="whitespace-pre-line font-bold">{meta.prepayDetails}</p>
          </div>
        </>
      )}
    </div>
  );
}
