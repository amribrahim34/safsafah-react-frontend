'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { dirFor } from '@/lib/locale-codes';

export function LocaleSync() {
  const pathname = usePathname();

  useEffect(() => {
    const localeMatch = pathname?.match(/^\/(ar|en)/);
    const locale = localeMatch ? localeMatch[1] : 'ar';
    const dir = dirFor(locale === 'ar');

    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [pathname]);

  return null;
}
