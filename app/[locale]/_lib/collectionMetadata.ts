import type { Metadata } from 'next';
import { buildAlternates, NOINDEX_ROBOTS } from '@/lib/seo';
import { descriptionWithPage, pagePath, titleWithPage } from '@/lib/pagination';
import type { SiteSettings } from '@/lib/api/services/settings.service';
import type { BrandSeoItem, CategorySeoItem } from '@/types/api/collection.types';
import type { Product } from '@/types/models/product';
import { stripHtmlTags } from '@/lib/api/server/collections';
import { intlLocaleFor, ogLocaleFor } from '@/lib/locale-codes';
import { getFixedT } from '@/lib/i18n-helpers';

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com';

const MAX_TITLE_LEN = 60;
const DESC_MIN_LEN = 140;
const DESC_MAX_LEN = 160;

const AR_STOP_WORDS = new Set([
  'من',
  'في',
  'على',
  'إلى',
  'عن',
  'مع',
  'أو',
  'و',
  'للبشرة',
  'البشرة',
  'مل',
  'جم',
  'مللي',
  'جرام',
  'كجم',
  'لمدة',
  'يوم',
  'أيام',
  'يومًا',
  'بتركيبة',
  'لتقشير',
  'وتنقية',
]);

const EN_STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'skin',
  'care',
  'ml',
  'g',
  'oz',
  'in',
  'of',
  'to',
  'by',
]);

function truncateAtWord(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > maxLen * 0.5 ? sliced.slice(0, lastSpace) : sliced).trim();
}

function shortenProductName(
  raw: string,
  maxLen = 28,
  stripPrefix?: string,
): string {
  let clean = stripHtmlTags(raw)
    .replace(/\b\d+\s*(مل|مللي|جم|جرام|ml|g|oz|spf\s*\d+)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (stripPrefix) {
    const prefixLower = stripPrefix.trim().toLowerCase();
    if (prefixLower && clean.toLowerCase().startsWith(prefixLower)) {
      const rest = clean.slice(stripPrefix.trim().length).replace(/^[\s\-–:]+/, '').trim();
      if (rest.length >= 4) clean = rest;
    }
  }

  return truncateAtWord(clean, maxLen);
}

function extractCategoryKeywords(
  products: Product[],
  categoryName: string,
  locale: string,
): string[] {
  const isAr = locale === 'ar';
  const catLower = categoryName.toLowerCase();
  const candidates: string[] = [];
  const seen = new Set<string>();

  const pushCandidate = (raw: string | null | undefined) => {
    const clean = raw?.replace(/[^\p{L}\p{N}\s-]/gu, '').trim() ?? '';
    if (!clean || clean.length < 3 || clean.length > 16) return;
    const lower = clean.toLowerCase();
    if (catLower.includes(lower) || lower.includes(catLower)) return;
    if ((isAr ? AR_STOP_WORDS : EN_STOP_WORDS).has(lower)) return;
    if (/^\d+$/.test(clean)) return;
    if (seen.has(lower)) return;
    seen.add(lower);
    candidates.push(clean);
  };

  for (const product of products) {
    const productTitle = isAr ? product.nameAr : product.nameEn;
    const words = (productTitle ?? '').split(/\s+/);
    for (const w of words) {
      pushCandidate(w);
      if (candidates.length >= 6) break;
    }
    if (candidates.length >= 6) break;
  }

  // Supplement with real product brand names or concerns if product title words are scarce.
  if (candidates.length < 3) {
    for (const product of products) {
      const bName = isAr ? product.brand?.nameAr : product.brand?.nameEn;
      pushCandidate(bName);
      if (candidates.length >= 4) break;
    }
  }

  return candidates.slice(0, 3);
}

function fitTitleUnder60(candidates: string[]): string {
  for (const candidate of candidates) {
    const normalized = candidate.replace(/\s+/g, ' ').trim();
    if (normalized.length <= MAX_TITLE_LEN) {
      return normalized;
    }
  }
  return truncateAtWord(candidates[candidates.length - 1] ?? '', MAX_TITLE_LEN);
}

/** The brand name with a final ه (escaped so the spelling test only flags visible text). */
const OLD_BRAND_SPELLING = /\u0635\u0641\u0635\u0627\u0641\u0647/g;

/**
 * Resolves a language-matching SEO text field from a category or brand payload,
 * supporting both camelCase and snake_case keys and treating empty/HTML-only values as missing.
 */
function getLocalizedSeoText(
  item: CategorySeoItem | BrandSeoItem,
  locale: string,
  field: 'metaTitle' | 'metaDescription' | 'description',
): string {
  const isAr = locale === 'ar';
  const raw =
    field === 'metaTitle'
      ? isAr
        ? (item.metaTitleAr ?? item.meta_title_ar)
        : (item.metaTitleEn ?? item.meta_title_en)
      : field === 'metaDescription'
        ? isAr
          ? (item.metaDescriptionAr ?? item.meta_description_ar)
          : (item.metaDescriptionEn ?? item.meta_description_en)
        : isAr
          ? (item.descriptionAr ?? item.description_ar)
          : (item.descriptionEn ?? item.description_en);
  // Admin-entered SEO text sometimes ends the brand name with ه instead of ة; show ة everywhere.
  return stripHtmlTags(raw).replace(OLD_BRAND_SPELLING, 'صفصافة');
}

function buildCategoryTitle(
  category: CategorySeoItem,
  products: Product[],
  locale: string,
): { title: string; isCustom: boolean } {
  const isAr = locale === 'ar';
  const t = getFixedT(locale, 'catalog');
  const customMeta = getLocalizedSeoText(category, locale, 'metaTitle');
  if (customMeta) {
    return { title: customMeta, isCustom: true };
  }

  const name = (isAr ? category.nameAr : category.nameEn)?.trim() || category.nameEn || category.nameAr;
  const keywords = extractCategoryKeywords(products, name, locale);
  const sep = t('collectionMetadata.listSeparator');
  const suffix = t('collectionMetadata.safsafah');

  const candidates: string[] = [];
  for (let count = Math.min(3, keywords.length); count >= 1; count--) {
    const kwStr = keywords.slice(0, count).join(sep);
    candidates.push(t('collectionMetadata.nameInEgyptWithKeywords', { name, keywords: kwStr, suffix }));
  }
  candidates.push(t('collectionMetadata.nameInEgypt', { name, suffix }));
  candidates.push(`${name} ${suffix}`);

  return { title: fitTitleUnder60(candidates), isCustom: false };
}

function buildBrandTitle(
  brand: BrandSeoItem,
  locale: string,
): { title: string; isCustom: boolean } {
  const isAr = locale === 'ar';
  const customMeta = getLocalizedSeoText(brand, locale, 'metaTitle');
  if (customMeta) {
    return { title: customMeta, isCustom: true };
  }

  const arName = brand.nameAr?.trim() || brand.nameEn?.trim() || '';
  const enName = brand.nameEn?.trim() || brand.nameAr?.trim() || '';
  const latinUpper = enName.toUpperCase();

  if (isAr) {
    return {
      title: fitTitleUnder60([
        `${arName} في مصر – منتجات ${latinUpper} الأصلية | صفصافة`,
        `${arName} في مصر – ${latinUpper} الأصلية | صفصافة`,
        `${arName} في مصر – ${latinUpper} | صفصافة`,
        `${arName} – ${latinUpper} | صفصافة`,
        `${arName} | صفصافة`,
      ]),
      isCustom: false,
    };
  }

  return {
    title: fitTitleUnder60([
      `${enName} in Egypt – Original Products | Safsafah`,
      `${enName} Egypt – Original | Safsafah`,
      `${enName} in Egypt | Safsafah`,
      `${enName} | Safsafah`,
    ]),
    isCustom: false,
  };
}

function getDistinctHighlightNames(
  mode: 'category' | 'brand',
  products: Product[],
  locale: string,
  maxNameLen = 22,
  stripBrandPrefix?: string,
): string[] {
  const isAr = locale === 'ar';
  const names: string[] = [];
  const seen = new Set<string>();

  if (mode === 'category') {
    for (const product of products) {
      const bName = (isAr ? product.brand?.nameAr : product.brand?.nameEn)?.trim();
      if (bName && !seen.has(bName.toLowerCase())) {
        seen.add(bName.toLowerCase());
        names.push(bName);
        if (names.length >= 3) break;
      }
    }
  }

  if (names.length < 2) {
    for (const product of products) {
      const pName = shortenProductName(
        (isAr ? product.nameAr : product.nameEn) || product.nameEn || product.nameAr || '',
        maxNameLen,
        stripBrandPrefix,
      );
      if (pName && !seen.has(pName.toLowerCase())) {
        seen.add(pName.toLowerCase());
        names.push(pName);
        if (names.length >= 3) break;
      }
    }
  }

  return names;
}

function pickDescriptionInRange(candidates: string[]): string {
  for (const raw of candidates) {
    const clean = raw.replace(/\s+/g, ' ').trim();
    if (clean.length >= DESC_MIN_LEN && clean.length <= DESC_MAX_LEN) {
      return clean;
    }
  }

  const underMax = candidates
    .map((c) => c.replace(/\s+/g, ' ').trim())
    .filter((c) => c.length <= DESC_MAX_LEN)
    .sort((a, b) => b.length - a.length)[0];

  if (underMax) return underMax;
  return truncateAtWord(candidates[candidates.length - 1] ?? '', DESC_MAX_LEN);
}

export function buildCollectionDescription({
  mode,
  item,
  products,
  locale,
  settings,
}: {
  mode: 'category' | 'brand';
  item: CategorySeoItem | BrandSeoItem;
  products: Product[];
  locale: string;
  settings: SiteSettings;
}): string {
  const isAr = locale === 'ar';
  const customMeta = getLocalizedSeoText(item, locale, 'metaDescription');
  if (customMeta) {
    return customMeta;
  }

  const name = (isAr ? item.nameAr : item.nameEn)?.trim() || item.nameEn || item.nameAr;
  const highlights = getDistinctHighlightNames(
    mode,
    products,
    locale,
    22,
    mode === 'brand' ? name : undefined,
  );
  const compactHighlights = getDistinctHighlightNames(
    mode,
    products,
    locale,
    14,
    mode === 'brand' ? name : undefined,
  );
  const deliveryWindow = isAr
    ? settings.deliveryWindowAr?.trim() || '3-7 أيام'
    : settings.deliveryWindowEn?.trim() || '3-7 days';
  const returnDays = settings.returnWindowDays ?? 14;
  const codSupported = settings.codAvailable !== false;

  if (isAr) {
    const codPhrase = codSupported ? 'الدفع عند الاستلام' : 'دفع إلكتروني آمن';
    const deliveryPhrase = `وتوصيل سريع خلال ${deliveryWindow}`;
    const deliveryShort = `وتوصيل ${deliveryWindow}`;
    const returnPhrase = `وإرجاع خلال ${returnDays} يومًا`;
    const returnShort = `وإرجاع ${returnDays} يوم`;

    const list3 = highlights.slice(0, 3).join(' و');
    const list2 = highlights.slice(0, 2).join(' و');
    const compact2 = compactHighlights.slice(0, 2).join(' و');
    const compact3 = compactHighlights.slice(0, 3).join(' و');

    const formatGroup = (list: string) =>
      list
        ? mode === 'category'
          ? `من ${list}`
          : `مثل ${list}`
        : 'من أرقى الماركات العالمية';

    const lead =
      mode === 'category'
        ? `تسوقي ${name} الأصلية في مصر`
        : `تسوقي منتجات ${name} الأصلية في مصر`;

    return pickDescriptionInRange([
      `${lead} ${formatGroup(list3)} في صفصافة مع ${codPhrase} ${deliveryPhrase} ${returnPhrase} على كل الطلبات.`,
      `${lead} ${formatGroup(list3)} عبر صفصافة مع ${codPhrase} ${deliveryPhrase} ${returnPhrase}.`,
      `${lead} ${formatGroup(list2)} عبر متجر صفصافة في جميع المحافظات مع ${codPhrase} ${deliveryPhrase} ${returnPhrase}.`,
      `${lead} ${formatGroup(list2)} من صفصافة مع ${codPhrase} ${deliveryPhrase} ${returnPhrase} بضمان الأصالة.`,
      `${lead} ${formatGroup(compact3)} في صفصافة مع ${codPhrase} ${deliveryShort} ${returnShort} بضمان الأصالة.`,
      `${lead} ${formatGroup(compact2)} من صفصافة في مصر مع ${codPhrase} ${deliveryPhrase} ${returnPhrase}.`,
      `${lead} عبر متجر صفصافة بضمان الأصالة في جميع المحافظات مع ${codPhrase} ${deliveryPhrase} ${returnPhrase}.`,
    ]);
  }

  const codPhrase = codSupported ? 'cash on delivery' : 'secure checkout';
  const list3 = highlights.slice(0, 3).join(', ');
  const list2 = highlights.slice(0, 2).join(', ');
  const pickPhrase3 = list3
    ? mode === 'category'
      ? `featuring ${list3}`
      : `like ${list3}`
    : 'from trusted global skincare brands';
  const pickPhrase2 = list2
    ? mode === 'category'
      ? `from ${list2}`
      : `like ${list2}`
    : 'from trusted brands';

  return pickDescriptionInRange([
    `Shop authentic ${name} in Egypt ${pickPhrase3} at Safsafah with ${codPhrase}, fast ${deliveryWindow} delivery, and ${returnDays}-day returns.`,
    `Shop ${name} in Egypt ${pickPhrase2} at Safsafah with ${codPhrase}, ${deliveryWindow} shipping across Egypt, and ${returnDays}-day returns.`,
    `Shop authentic ${name} in Egypt at Safsafah with ${codPhrase}, fast ${deliveryWindow} nationwide delivery, and ${returnDays}-day easy returns.`,
  ]);
}

export function buildCollectionIntro({
  mode,
  item,
  products,
  totalCount,
  locale,
  settings,
}: {
  mode: 'category' | 'brand';
  item: CategorySeoItem | BrandSeoItem;
  products: Product[];
  totalCount: number;
  locale: string;
  settings: SiteSettings;
}): string {
  const isAr = locale === 'ar';
  const rawDesc = getLocalizedSeoText(item, locale, 'description');
  if (rawDesc) {
    return rawDesc;
  }

  const name = (isAr ? item.nameAr : item.nameEn)?.trim() || item.nameEn || item.nameAr;
  const highlights = getDistinctHighlightNames(mode, products, locale);
  const deliveryWindow = isAr
    ? settings.deliveryWindowAr?.trim() || '3-7 أيام'
    : settings.deliveryWindowEn?.trim() || '3-7 days';
  const returnDays = settings.returnWindowDays ?? 14;
  const formattedCount = totalCount.toLocaleString(intlLocaleFor(isAr));

  if (isAr) {
    const namesText = highlights.join(' و');
    if (mode === 'category') {
      const firstSentence = namesText
        ? `تضم فئة ${name} في صفصافة ${formattedCount} منتجًا أصليًا من أبرز العلامات التجارية مثل ${namesText}.`
        : `تضم فئة ${name} في صفصافة ${formattedCount} منتجًا أصليًا مختارًا بعناية للعناية اليومية.`;
      const secondSentence = `اختاري التركيبة المناسبة لنوع بشرتك واحتياجاتك مع تفاصيل واضحة للمكونات وطريقة الاستخدام.`;
      const thirdSentence = `نوفر خدمة الدفع عند الاستلام وتوصيل سريع خلال ${deliveryWindow} مع إرجاع خلال ${returnDays} يومًا.`;
      return `${firstSentence} ${secondSentence} ${thirdSentence}`;
    }

    const firstSentence = namesText
      ? `اكتشفي منتجات ${name} الأصلية في مصر عبر صفصافة، وتشمل ${formattedCount} منتجًا من بينها ${namesText}.`
      : `اكتشفي تشكيلة ${name} الأصلية في مصر عبر صفصافة مع ${formattedCount} منتجًا مختارًا بعناية.`;
    const secondSentence = `تجمع منتجات ${name} بين الفعالية الموثوقة والمكونات المدروسة لتلبية احتياجات العناية اليومية.`;
    const thirdSentence = `اطلبي الآن مع الدفع عند الاستلام وتوصيل خلال ${deliveryWindow} وضمان إرجاع خلال ${returnDays} يومًا.`;
    return `${firstSentence} ${secondSentence} ${thirdSentence}`;
  }

  const namesText = highlights.join(', ');
  if (mode === 'category') {
    const firstSentence = namesText
      ? `Explore ${formattedCount} authentic ${name} products at Safsafah Egypt, featuring trusted picks from ${namesText}.`
      : `Explore ${formattedCount} authentic ${name} products curated at Safsafah Egypt for your daily routine.`;
    const secondSentence = `Every formula is sourced from authorized suppliers with clear ingredient and usage details.`;
    const thirdSentence = `Enjoy cash on delivery, ${deliveryWindow} delivery across Egypt, and ${returnDays}-day returns.`;
    return `${firstSentence} ${secondSentence} ${thirdSentence}`;
  }

  const firstSentence = namesText
    ? `Discover ${formattedCount} authentic ${name} products in Egypt at Safsafah, including ${namesText}.`
    : `Discover ${formattedCount} authentic ${name} skincare and beauty essentials at Safsafah Egypt.`;
  const secondSentence = `${name} formulas combine targeted active ingredients with reliable daily care results.`;
  const thirdSentence = `Order with cash on delivery, ${deliveryWindow} shipping nationwide, and ${returnDays}-day returns.`;
  return `${firstSentence} ${secondSentence} ${thirdSentence}`;
}

export function buildCollectionMetadata({
  mode,
  item,
  products,
  locale,
  slug,
  settings,
  page = 1,
}: {
  mode: 'category' | 'brand';
  item: CategorySeoItem | BrandSeoItem;
  products: Product[];
  locale: string;
  slug: string;
  settings: SiteSettings;
  /** Page 2+ of an unfiltered collection: self-referencing canonical, own title. */
  page?: number;
}): Metadata {
  const lang = locale === 'en' ? 'en' : 'ar';
  const isAr = lang === 'ar';
  const t = getFixedT(locale, 'catalog');
  const routePath = pagePath(mode === 'category' ? `/category/${slug}` : `/brand/${slug}`, page);
  const canonicalUrl = `${BASE_URL}/${lang}${routePath}`;

  const { title: firstPageTitle, isCustom: isCustomTitle } =
    mode === 'category'
      ? buildCategoryTitle(item as CategorySeoItem, products, lang)
      : buildBrandTitle(item as BrandSeoItem, lang);
  const rawTitle = titleWithPage(firstPageTitle, page, lang);

  const hasBrandSuffix =
    rawTitle.includes('صفصافه') ||
    rawTitle.includes('صفصافة') ||
    rawTitle.toLowerCase().includes('safsafah');

  const title: Metadata['title'] =
    isCustomTitle || hasBrandSuffix ? { absolute: rawTitle } : rawTitle;
  const description = descriptionWithPage(
    buildCollectionDescription({
      mode,
      item,
      products,
      locale: lang,
      settings,
    }),
    page,
    lang,
  );

  const isIndexable = (item.isIndexable ?? item.is_indexable) !== false;
  const imageUrl =
    mode === 'category'
      ? (item as CategorySeoItem).image
      : (item as BrandSeoItem).logo;

  const displayName = (isAr ? item.nameAr : item.nameEn) || item.nameEn || item.nameAr;

  return {
    title,
    description,
    alternates: buildAlternates(lang, routePath),
    robots: isIndexable
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-snippet': -1,
            'max-image-preview': 'large',
            'max-video-preview': -1,
          },
        }
      : NOINDEX_ROBOTS,
    openGraph: {
      type: 'website',
      title: rawTitle,
      description,
      url: canonicalUrl,
      siteName: t('collectionMetadata.siteName'),
      locale: ogLocaleFor(isAr),
      images: imageUrl ? [{ url: imageUrl, alt: displayName }] : [],
    },
    twitter: {
      card: imageUrl ? 'summary_large_image' : 'summary',
      title: rawTitle,
      description,
      images: imageUrl ? [imageUrl] : [],
    },
  };
}
