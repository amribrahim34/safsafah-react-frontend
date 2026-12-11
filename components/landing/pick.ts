import type { Bilingual, LandingLang } from './types';

/** Choose the Arabic or English half of a bilingual text. */
export function pick(lang: LandingLang, text: Bilingual): string {
  return lang === 'ar' ? text.ar : text.en;
}
