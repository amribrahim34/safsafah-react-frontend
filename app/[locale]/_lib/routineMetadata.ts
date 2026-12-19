import type { Metadata } from 'next';
import { INDEX_ROBOTS, NOINDEX_ROBOTS, stripHtmlAndDecodeEntities } from '@/lib/seo';
import { getFixedT } from '@/lib/i18n-helpers';
import { ogLocaleFor } from '@/lib/locale-codes';
import { isProductAvailable, pickText, routineSlug } from '@/lib/routines';
import type { RoutineDetail } from '@/types/api/routine.types';

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com';

/** Indexed only when the backend says so and at least one step has a product that can be bought. */
export function isRoutineIndexable(routine: RoutineDetail): boolean {
  return routine.isIndexable && routine.steps.some((step) => isProductAvailable(step.product));
}

export function buildRoutineMetadata({
  routine,
  locale,
  slug,
}: {
  routine: RoutineDetail;
  locale: string;
  slug: string;
}): Metadata {
  const lang: 'ar' | 'en' = locale === 'en' ? 'en' : 'ar';
  const isAr = lang === 'ar';
  const t = getFixedT(lang, 'routines');

  const name = pickText(routine.nameEn, routine.nameAr, lang);
  const customTitle = stripHtmlAndDecodeEntities(
    isAr ? routine.seoTitleAr || routine.seoTitleEn : routine.seoTitleEn || routine.seoTitleAr,
  );
  const rawTitle = customTitle || t('metadata.fallbackTitle', { name });
  const hasBrandSuffix =
    rawTitle.includes('صفصافة') || rawTitle.includes('صفصافه') || rawTitle.toLowerCase().includes('safsafah');
  const title: Metadata['title'] = hasBrandSuffix ? { absolute: rawTitle } : rawTitle;

  const description =
    stripHtmlAndDecodeEntities(
      isAr
        ? routine.metaDescriptionAr || routine.metaDescriptionEn
        : routine.metaDescriptionEn || routine.metaDescriptionAr,
    ) || t('metadata.fallbackDescription', { name });

  const slugEn = routineSlug(routine, 'en') || slug;
  const slugAr = routineSlug(routine, 'ar') || slug;
  const canonicalUrl = `${BASE_URL}/${lang}/routine/${lang === 'en' ? slugEn : slugAr}`;

  const image = routine.previewImages[0] || routine.steps.find((step) => step.product.image)?.product.image;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'en-EG': `${BASE_URL}/en/routine/${slugEn}`,
        'ar-EG': `${BASE_URL}/ar/routine/${slugAr}`,
        'x-default': `${BASE_URL}/en/routine/${slugEn}`,
      },
    },
    robots: isRoutineIndexable(routine) ? INDEX_ROBOTS : NOINDEX_ROBOTS,
    openGraph: {
      type: 'website',
      title: rawTitle,
      description,
      url: canonicalUrl,
      siteName: t('metadata.siteName'),
      locale: ogLocaleFor(isAr),
      images: image ? [{ url: image, alt: name }] : [],
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title: rawTitle,
      description,
      images: image ? [image] : [],
    },
  };
}

/**
 * The routines list. A filtered list (?target=hair…) is a view of the same page, so it points
 * its canonical at the plain list and is not indexed itself.
 */
export function buildRoutinesHubMetadata({
  locale,
  indexable,
}: {
  locale: string;
  indexable: boolean;
}): Metadata {
  const lang: 'ar' | 'en' = locale === 'en' ? 'en' : 'ar';
  const isAr = lang === 'ar';
  const t = getFixedT(lang, 'routines');
  const title = t('metadata.hubTitle');
  const description = t('metadata.hubDescription');

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: `${BASE_URL}/${lang}/routines`,
      languages: {
        'en-EG': `${BASE_URL}/en/routines`,
        'ar-EG': `${BASE_URL}/ar/routines`,
        'x-default': `${BASE_URL}/en/routines`,
      },
    },
    robots: indexable ? INDEX_ROBOTS : NOINDEX_ROBOTS,
    openGraph: {
      type: 'website',
      title,
      description,
      url: `${BASE_URL}/${lang}/routines`,
      siteName: t('metadata.siteName'),
      locale: ogLocaleFor(isAr),
    },
    twitter: { card: 'summary', title, description },
  };
}
