import en from '../locales/en/trust.json';
import ar from '../locales/ar/trust.json';

/** Route of the "How we choose our suppliers" page (without the locale prefix). */
export const SOURCING_PATH = '/how-we-choose-suppliers';

/** The reassurances shown by <TrustSignals />. Copy lives in locales/{en,ar}/trust.json. */
export const TRUST_ITEM_IDS = ['distributor', 'cod', 'returns', 'delivery'] as const;
export type TrustItemId = (typeof TRUST_ITEM_IDS)[number];

export type TrustCopy = typeof en;

const COPY: Record<'en' | 'ar', TrustCopy> = { en, ar };

/**
 * Trust copy for a locale. Reads the JSON directly instead of going through i18next, because
 * react-i18next cannot be imported from a server component and these blocks render on both sides.
 */
export function getTrustCopy(lang?: string | null): TrustCopy {
  return COPY[lang === 'en' ? 'en' : 'ar'];
}

/** Fills the {{min}} / {{max}} placeholders of a delivery-days sentence. */
export function fillDays(template: string, min: number, max: number): string {
  return template.replace('{{min}}', String(min)).replace('{{max}}', String(max));
}
