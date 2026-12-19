import { cache } from 'react';
import { env } from '@/config';
import { encodeSlugSegment } from '@/lib/seo';
import type { FetchDetailResult } from './collections';
import type {
  NormalizedSeoFaq,
  SeoLandingAvoidItem,
  SeoLandingDetail,
  SeoLandingDetailPayload,
  SeoLandingFaqItem,
  SeoLandingFeaturedProduct,
  SeoLandingKind,
  SeoLandingLinkedIngredient,
  SeoLandingPairItem,
  SeoLandingRoutineStep,
  SeoLandingSummary,
} from '@/types/api/seo-landing.types';
import type { LaravelPaginatedProducts } from '@/types/api/collection.types';
import type { Product } from '@/types/models/product';
import { field, isRecord, records, text, textOrNull, type RawRecord } from '@/lib/api/raw';

export const SEO_LANDING_PRODUCT_LIMIT = 100;

export type FetchApiOptions = {
  revalidate?: number;
  tags?: string[];
  cache?: RequestCache;
};

export async function fetchSeoApiJson<T>(
  path: string,
  { revalidate = 900, tags, cache: fetchCache }: FetchApiOptions = {},
): Promise<FetchDetailResult<T>> {
  try {
    const init: RequestInit & { next?: { revalidate?: number; tags?: string[] } } = {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(env.NEXT_PUBLIC_API_TIMEOUT),
    };

    if (fetchCache) {
      init.cache = fetchCache;
    } else {
      init.next = { revalidate, ...(tags ? { tags } : {}) };
    }

    const res = await fetch(`${env.NEXT_PUBLIC_API_BASE_URL}${path}`, init);

    if (res.status === 404) {
      return { status: 'not_found' };
    }
    if (!res.ok) {
      return { status: 'error' };
    }

    const json = await res.json();
    const data = (json?.data ?? json) as T;
    return { status: 'ok', data };
  } catch {
    return { status: 'error' };
  }
}

function normalizeFaqs(rawList: unknown): NormalizedSeoFaq[] {
  if (!Array.isArray(rawList)) return [];
  return rawList
    .map((entry: SeoLandingFaqItem) => {
      const question = (
        entry?.question ??
        entry?.q ??
        entry?.questionEn ??
        entry?.questionAr ??
        ''
      ).trim();
      const answer = (
        entry?.answer ??
        entry?.a ??
        entry?.answerEn ??
        entry?.answerAr ??
        ''
      ).trim();
      return { question, answer };
    })
    .filter((item) => item.question.length > 0 && item.answer.length > 0);
}

function normalizeLinkedIngredient(raw: unknown): SeoLandingLinkedIngredient | null {
  if (!isRecord(raw)) return null;
  return {
    id: Number(raw.id),
    slugEn: textOrNull(field(raw, 'slugEn')),
    slugAr: textOrNull(field(raw, 'slugAr')),
    nameEn: text(field(raw, 'nameEn')),
    nameAr: text(field(raw, 'nameAr')),
    isIndexable: Boolean(field(raw, 'isIndexable')),
  };
}

function normalizeSummaryItem(raw: unknown): SeoLandingSummary | null {
  if (!isRecord(raw)) return null;
  return {
    id: Number(raw.id),
    nameAr: text(field(raw, 'nameAr')),
    nameEn: text(field(raw, 'nameEn')),
    slugAr: textOrNull(field(raw, 'slugAr')),
    slugEn: textOrNull(field(raw, 'slugEn')),
    productsCount: Number(field(raw, 'productsCount') ?? 0),
    isIndexable: Boolean(field(raw, 'isIndexable')),
    updatedAt: textOrNull(field(raw, 'updatedAt')),
  };
}

/** Only entries that carry a product are meaningful for the featured and routine lists. */
function recordsWithProduct(value: unknown): RawRecord[] {
  return records(value).filter((item) => Boolean(item.product));
}

function normalizeSeoLandingDetail(raw: unknown): SeoLandingDetail {
  const featuredProducts: SeoLandingFeaturedProduct[] = recordsWithProduct(
    field(raw, 'featuredProducts'),
  ).map((item) => ({
    badgeEn: text(field(item, 'badgeEn')),
    badgeAr: text(field(item, 'badgeAr')),
    product: item.product as Product,
  }));

  const routineSteps: SeoLandingRoutineStep[] = recordsWithProduct(field(raw, 'routineSteps'))
    .map((item) => ({
      stepNumber: Number(field(item, 'stepNumber') ?? 1),
      stepLabelEn: text(field(item, 'stepLabelEn')),
      stepLabelAr: text(field(item, 'stepLabelAr')),
      product: item.product as Product,
    }))
    .sort((a, b) => a.stepNumber - b.stepNumber);

  const pairsWellWith: SeoLandingPairItem[] = records(field(raw, 'pairsWellWith')).map((item) => ({
    ingredientId: Number(
      field(item, 'ingredientId') ?? (isRecord(item.ingredient) ? item.ingredient.id : undefined) ?? 0,
    ),
    reasonEn: text(field(item, 'reasonEn')),
    reasonAr: text(field(item, 'reasonAr')),
    ingredient: normalizeLinkedIngredient(item.ingredient),
  }));

  const avoidMixingWith: SeoLandingAvoidItem[] = records(field(raw, 'avoidMixingWith')).map((item) => {
    const ingredientId = field(item, 'ingredientId');
    return {
      ingredientId: ingredientId != null ? Number(ingredientId) : null,
      nameEn: text(field(item, 'nameEn') ?? field(item.ingredient, 'nameEn')),
      nameAr: text(field(item, 'nameAr') ?? field(item.ingredient, 'nameAr')),
      reasonEn: text(field(item, 'reasonEn')),
      reasonAr: text(field(item, 'reasonAr')),
      ingredient: normalizeLinkedIngredient(item.ingredient),
    };
  });

  const isActiveRaw = field(raw, 'isActive');

  return {
    id: Number(field(raw, 'id') ?? 0),
    slugEn: textOrNull(field(raw, 'slugEn')),
    slugAr: textOrNull(field(raw, 'slugAr')),
    nameEn: text(field(raw, 'nameEn')),
    nameAr: text(field(raw, 'nameAr')),
    seoTitleEn: textOrNull(field(raw, 'seoTitleEn')),
    seoTitleAr: textOrNull(field(raw, 'seoTitleAr')),
    metaDescriptionEn: textOrNull(field(raw, 'metaDescriptionEn')),
    metaDescriptionAr: textOrNull(field(raw, 'metaDescriptionAr')),
    heroIntroEn: textOrNull(field(raw, 'heroIntroEn')),
    heroIntroAr: textOrNull(field(raw, 'heroIntroAr')),
    howItWorksEn: textOrNull(field(raw, 'howItWorksEn')),
    howItWorksAr: textOrNull(field(raw, 'howItWorksAr')),
    usageTipsEn: textOrNull(field(raw, 'usageTipsEn')),
    usageTipsAr: textOrNull(field(raw, 'usageTipsAr')),
    faqsEn: normalizeFaqs(field(raw, 'faqsEn')),
    faqsAr: normalizeFaqs(field(raw, 'faqsAr')),
    isActive: isActiveRaw === undefined || isActiveRaw === null ? true : Boolean(isActiveRaw),
    productsCount: Number(field(raw, 'productsCount') ?? 0),
    isIndexable: Boolean(field(raw, 'isIndexable')),
    featuredProducts,
    routineSteps,
    pairsWellWith,
    avoidMixingWith,
    updatedAt: textOrNull(field(raw, 'updatedAt')),
  };
}

async function fetchSeoLandingDetail(
  kind: SeoLandingKind,
  slug: string,
  limit = SEO_LANDING_PRODUCT_LIMIT,
): Promise<FetchDetailResult<SeoLandingDetailPayload>> {
  const safeSlug = encodeSlugSegment(slug);
  const endpoint =
    kind === 'ingredient'
      ? `/active-ingredients/${safeSlug}?limit=${limit}`
      : `/skin-concerns/${safeSlug}?limit=${limit}`;

  const res = await fetchSeoApiJson<RawRecord>(endpoint, { cache: 'no-store' });
  if (res.status !== 'ok') return res;

  const rawEntity =
    kind === 'ingredient'
      ? (field(res.data, 'activeIngredient') ?? res.data?.ingredient ?? res.data)
      : (field(res.data, 'skinConcern') ?? res.data?.concern ?? res.data);

  if (!rawEntity || typeof rawEntity !== 'object') {
    return { status: 'not_found' };
  }

  const entity = normalizeSeoLandingDetail(rawEntity);
  if (entity.isActive === false) {
    return { status: 'not_found' };
  }

  const paginated = res.data?.products as Product[] | LaravelPaginatedProducts | undefined;
  const products: Product[] = Array.isArray(paginated)
    ? paginated
    : Array.isArray(paginated?.data)
      ? paginated.data
      : [];
  const total = Number(
    res.data?.total ?? (Array.isArray(paginated) ? undefined : paginated?.meta?.total) ?? products.length,
  );

  return {
    status: 'ok',
    data: {
      entity,
      products,
      total,
      paginated: paginated && !Array.isArray(paginated) ? paginated : undefined,
    },
  };
}

export const getIngredientDetailServer = cache(
  async (slug: string, limit = SEO_LANDING_PRODUCT_LIMIT) =>
    fetchSeoLandingDetail('ingredient', slug, limit),
);

export const getConcernDetailServer = cache(
  async (slug: string, limit = SEO_LANDING_PRODUCT_LIMIT) =>
    fetchSeoLandingDetail('concern', slug, limit),
);

export const getActiveIngredientsListServer = cache(
  async (options: FetchApiOptions = { revalidate: 900, tags: ['active-ingredients'] }): Promise<
    FetchDetailResult<SeoLandingSummary[]>
  > => {
    const res = await fetchSeoApiJson<unknown[]>('/active-ingredients', options);
    if (res.status !== 'ok') return res;
    const list = Array.isArray(res.data) ? res.data : [];
    return {
      status: 'ok',
      data: list.map(normalizeSummaryItem).filter((item): item is SeoLandingSummary => item !== null),
    };
  },
);

export const getSkinConcernsListServer = cache(
  async (options: FetchApiOptions = { revalidate: 900, tags: ['skin-concerns'] }): Promise<
    FetchDetailResult<SeoLandingSummary[]>
  > => {
    const res = await fetchSeoApiJson<unknown[]>('/skin-concerns', options);
    if (res.status !== 'ok') return res;
    const list = Array.isArray(res.data) ? res.data : [];
    return {
      status: 'ok',
      data: list.map(normalizeSummaryItem).filter((item): item is SeoLandingSummary => item !== null),
    };
  },
);

/**
 * Checks whether a product should be treated as in-stock.
 */
export function isProductInStock(product: Product): boolean {
  if (product.inStock === false) return false;
  if (typeof product.stock === 'number' && product.stock <= 0) return false;
  return true;
}

/**
 * Resolves the canonical slug for an entity in the given locale, falling back
 * to the alternate locale slug or provided fallback slug if needed.
 */
export function resolveSeoLandingSlug(
  item: Pick<SeoLandingSummary | SeoLandingDetail | SeoLandingLinkedIngredient, 'slugEn' | 'slugAr'>,
  locale: 'ar' | 'en',
  fallbackSlug = '',
): string {
  const primary = locale === 'en' ? item.slugEn : item.slugAr;
  const secondary = locale === 'en' ? item.slugAr : item.slugEn;
  return primary?.trim() || secondary?.trim() || fallbackSlug;
}

/**
 * Evaluates the indexation quality gate:
 * requires active status, backend `isIndexable === true`, at least 3 in-stock products,
 * and non-empty editorial hero intro.
 */
export function evaluateSeoLandingIndexability(
  entity: SeoLandingDetail,
  products: Product[],
): boolean {
  if (!entity.isActive || !entity.isIndexable) {
    return false;
  }

  const hasEditorialIntro = Boolean(entity.heroIntroEn?.trim() || entity.heroIntroAr?.trim());
  if (!hasEditorialIntro) {
    return false;
  }

  if (products.length > 0) {
    const inStockCount = products.filter(isProductInStock).length;
    if (inStockCount < 3) {
      return false;
    }
  } else if (entity.productsCount < 3) {
    return false;
  }

  return true;
}
