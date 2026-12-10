export type Locale = 'ar' | 'en';

/**
 * Prefixes a path with the locale, replacing any locale already there.
 * Plain module (no 'use client') so server components can use it.
 * @param path - e.g. '/catalog', '/product/123'
 * @param locale - defaults to 'ar'
 */
export function getLocalizedPath(path: string, locale?: Locale): string {
  const pathWithoutLocale = path.replace(/^\/(ar|en)/, '');
  const cleanPath = pathWithoutLocale.startsWith('/') ? pathWithoutLocale : `/${pathWithoutLocale}`;
  return `/${locale || 'ar'}${cleanPath}`;
}
