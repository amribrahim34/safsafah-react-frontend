export interface Named {
  nameAr?: string | null;
  nameEn?: string | null;
  name_ar?: string | null;
  name_en?: string | null;
}

/**
 * The name to show for a brand, category, type and the like. Shoppers search in both
 * languages, so Arabic pages show "Arabic English"; English pages show the English name.
 */
export function localizedName(item: Named, lang: string): string {
  const ar = (item.nameAr || item.name_ar)?.trim() ?? '';
  const en = (item.nameEn || item.name_en)?.trim() ?? '';

  if (lang !== 'ar') return en || ar;
  if (!ar || !en) return ar || en;
  if (ar.toLowerCase().includes(en.toLowerCase())) return ar;

  // A leading number or a trailing bracket/symbol jumps to the wrong side in right-to-left text.
  const needsIsolate = /^\d|[^\p{L}\p{N}]$/u.test(en);
  return `${ar} ${needsIsolate ? `\u2066${en}\u2069` : en}`;
}
