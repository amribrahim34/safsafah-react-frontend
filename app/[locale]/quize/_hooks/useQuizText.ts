'use client';

import { useMemo } from 'react';
import { useLocale } from '@/lib/locale-navigation';
import { getFixedT } from '@/lib/i18n-helpers';

/** The quiz's translator plus the current language, resolved the same way on server and client. */
export function useQuizText() {
  const lang = useLocale();
  const t = useMemo(() => getFixedT(lang, 'quize'), [lang]);
  return { lang, t };
}
