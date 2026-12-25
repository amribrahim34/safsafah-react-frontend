'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import BoxTray from './BoxTray';
import { boxesService } from '@/lib/api/services/boxes.service';
import { giftSearchRest, matchBoxes } from '@/lib/gift-search';
import { getFixedT } from '@/lib/i18n-helpers';
import { getLocalizedPath } from '@/lib/localized-path';
import { formatEgp } from '@/lib/format-price';
import type { GiftBox } from '@/types/api/box.types';

/** Gift boxes that answer a catalog search, shown before the products. */
export default function SearchBoxes({ query, lang }: { query: string; lang: 'ar' | 'en' }) {
  const [boxes, setBoxes] = useState<GiftBox[]>([]);
  const wanted = giftSearchRest(query) !== null;

  useEffect(() => {
    // Without the endpoint (or offline) the search simply has no boxes to show.
    if (wanted) boxesService.list().then(setBoxes).catch(() => {});
  }, [wanted]);

  const found = matchBoxes(boxes, query);
  if (!found.length) return null;

  return (
    <section className="mb-6">
      <h2 className="mb-3 font-extrabold text-brand-ink">{getFixedT(lang, 'boxes')('box.section')}</h2>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {found.map((box) => (
          <li key={box.id}>
            <Link href={getLocalizedPath(`/boxes/${box.slug}`, lang)} className="block rounded-2xl">
              <BoxTray box={box} lang={lang} />
              <p className="mt-2 font-bold text-brand-ink">{lang === 'ar' ? box.nameAr : box.nameEn}</p>
              <p className="font-black">{formatEgp(box.price, lang)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
