'use client';

import { useState } from 'react';
import Link from 'next/link';
import BoxTray from './BoxTray';
import SkinGuide from './SkinGuide';
import { SKIN_TYPE_ORDER } from '@/lib/boxes';
import { getFixedT } from '@/lib/i18n-helpers';
import { getLocalizedPath } from '@/lib/locale-navigation';
import { intlLocaleFor } from '@/lib/locale-codes';
import type { GiftBox } from '@/types/api/box.types';

/** The skin type buttons, the guide and the boxes. */
export default function BoxList({ boxes, lang, whatsapp }: { boxes: GiftBox[]; lang: 'ar' | 'en'; whatsapp: string | null | undefined }) {
  const t = getFixedT(lang, 'boxes');
  const [skinType, setSkinType] = useState<number | null>(null);
  const money = new Intl.NumberFormat(intlLocaleFor(lang === 'ar'), { style: 'currency', currency: 'EGP', maximumFractionDigits: 0 });

  // Only the types that have a box, in a fixed order.
  const types = SKIN_TYPE_ORDER.flatMap((id) => {
    const found = boxes.find((b) => b.skinType?.id === id)?.skinType;
    return found ? [found] : [];
  });
  const shown = skinType === null ? boxes : boxes.filter((b) => b.skinType?.id === skinType);
  // The store's names read "بشرة دهنية"; the buttons say just "دهنية".
  const short = (name: string) => name.replace(/^بشرة\s+/, '').replace(/\s+skin$/i, '');

  return (
    <>
      {types.length > 0 && (
        <div role="group" aria-label={t('hub.filterLabel')} className="mt-4 flex flex-wrap gap-1.5 md:mt-6 md:justify-center">
          {[{ id: null, label: t('hub.all') }, ...types.map((type) => ({ id: type.id as number | null, label: short(lang === 'ar' ? type.nameAr : type.nameEn) }))].map((type) => (
            <button
              key={type.id ?? 'all'}
              type="button"
              aria-pressed={skinType === type.id}
              onClick={() => setSkinType(type.id)}
              className={`min-h-11 min-w-11 rounded-full border px-3 text-sm font-semibold ${skinType === type.id ? 'border-brand bg-brand-mint text-brand-dark' : 'border-neutral-300'}`}
            >
              {type.label}
            </button>
          ))}
        </div>
      )}

      <div className="mt-2 md:flex md:flex-col md:items-center">
        <SkinGuide lang={lang} whatsapp={whatsapp} />
      </div>

      {shown.length === 0 && <p className="py-10 text-center text-neutral-600">{t('hub.noneForType')}</p>}

      <ul className="mt-4 grid gap-x-6 gap-y-10 md:mt-8 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((box, i) => (
          <li key={box.id}>
            <Link href={getLocalizedPath(`/boxes/${box.slug}`, lang)} className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand">
              <div className={box.available ? '' : 'opacity-60'}>
                <BoxTray box={box} lang={lang} priority={i === 0} />
              </div>
              <div className="mt-3 flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-extrabold text-brand-ink group-hover:underline">{lang === 'ar' ? box.nameAr : box.nameEn}</h2>
                  {box.skinType && <p className="text-sm text-neutral-600">{lang === 'ar' ? box.skinType.nameAr : box.skinType.nameEn}</p>}
                  {!box.available && <p className="text-sm font-semibold text-brand-terracotta">{t('hub.unavailable')}</p>}
                </div>
                <p className="shrink-0 text-lg font-black">{money.format(box.price)}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
