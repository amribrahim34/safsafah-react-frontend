import type { Locale } from '@/lib/localized-path';

const intlLocale = (lang: Locale) => (lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US');

export const formatNumber = (value: number, lang: Locale) =>
  new Intl.NumberFormat(intlLocale(lang), { maximumFractionDigits: 2 }).format(value);

export const formatMoney = (value: number, lang: Locale, currency: string) =>
  `${formatNumber(value, lang)} ${currency}`;

export const formatDate = (iso: string | null, lang: Locale) =>
  iso
    ? new Intl.DateTimeFormat(intlLocale(lang), { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso))
    : '';

/** "YYYY-MM" for the current month. */
export const currentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

/** The last `count` months, newest first, as selectable options. */
export function recentMonths(lang: Locale, count = 12): { value: string; label: string }[] {
  const formatter = new Intl.DateTimeFormat(intlLocale(lang), { month: 'long', year: 'numeric' });
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    return {
      value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: formatter.format(d),
    };
  });
}
