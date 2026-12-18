/**
 * The locale-dependent codes that used to be written out as `isAr ? 'a' : 'b'` in dozens of
 * files. They take the already-computed "is this Arabic" flag so callers keep their own
 * locale parsing (some default unknown locales to Arabic, some to English).
 */

/** Text direction for the `dir` attribute and layout decisions. */
export const dirFor = (isAr: boolean): 'rtl' | 'ltr' => (isAr ? 'rtl' : 'ltr');

/** Open Graph `og:locale` value. */
export const ogLocaleFor = (isAr: boolean): 'ar_EG' | 'en_US' => (isAr ? 'ar_EG' : 'en_US');

/** `Intl` / `toLocaleString` locale for prices, counts, and dates using Western/Latin digits (0-9). */
export const intlLocaleFor = (isAr: boolean): 'ar-EG-u-nu-latn' | 'en-EG' =>
  isAr ? 'ar-EG-u-nu-latn' : 'en-EG';

/** `inLanguage` value in schema.org JSON-LD. */
export const inLanguageFor = (isAr: boolean): 'ar-EG' | 'en-EG' => (isAr ? 'ar-EG' : 'en-EG');
