import arHome from '@/locales/ar/home.json';
import enHome from '@/locales/en/home.json';

/**
 * Server-safe translator for the "home" namespace. The shared i18next instance imports
 * react-i18next, which cannot load in a server component, so this reads the JSON directly.
 * Keys are dotted paths ("homeSections.onSale.title"); a missing key returns the key itself.
 */
export function makeHomeT(lang: 'ar' | 'en'): (key: string) => string {
  const dict: unknown = lang === 'en' ? enHome : arHome;
  return (key) => {
    let node: unknown = dict;
    for (const part of key.split('.')) {
      if (typeof node !== 'object' || node === null) return key;
      node = (node as Record<string, unknown>)[part];
    }
    return typeof node === 'string' ? node : key;
  };
}
