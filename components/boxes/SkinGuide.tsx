'use client';

import { useId, useState } from 'react';
import WhatsAppLink from './WhatsAppLink';
import { getFixedT } from '@/lib/i18n-helpers';

/** "Not sure of her skin type?" opens a short guide in place. */
export default function SkinGuide({ lang, whatsapp }: { lang: 'ar' | 'en'; whatsapp: string | null | undefined }) {
  const t = getFixedT(lang, 'boxes');
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4"
      >
        {t('guide.toggle')}
      </button>
      <div id={id} hidden={!open} className="rounded-xl bg-brand-mint p-4 text-brand-ink">
        <ul className="space-y-2">
          <li>{t('guide.oily')}</li>
          <li>{t('guide.dry')}</li>
          <li>{t('guide.combination')}</li>
        </ul>
        <WhatsAppLink number={whatsapp} message={t('guide.message')} className="mt-2 inline-flex min-h-11 items-center font-semibold text-brand-dark underline underline-offset-4">
          {t('guide.help')}
        </WhatsAppLink>
      </div>
    </div>
  );
}
