/** Formats an amount in Egyptian pounds for the given language, e.g. "EGP 418" or "٤١٨ ج.م.‏". */
export function formatEgp(value: number, lang: 'ar' | 'en', maximumFractionDigits = 0): string {
  return new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-EG', {
    style: 'currency',
    currency: 'EGP',
    maximumFractionDigits,
  }).format(value);
}
