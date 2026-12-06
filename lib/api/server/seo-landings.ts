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
import type { Product } from '@/types/models/product';

export const SEO_LANDING_PRODUCT_LIMIT = 100;

type FetchApiOptions = {
  revalidate?: number;
  tags?: string[];
  cache?: RequestCache;
};

async function fetchSeoApiJson<T>(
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

function asStringOrNull(val: unknown): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : null;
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

function normalizeLinkedIngredient(raw: any): SeoLandingLinkedIngredient | null {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: Number(raw.id),
    slugEn: asStringOrNull(raw.slugEn ?? raw.slug_en),
    slugAr: asStringOrNull(raw.slugAr ?? raw.slug_ar),
    nameEn: String(raw.nameEn ?? raw.name_en ?? ''),
    nameAr: String(raw.nameAr ?? raw.name_ar ?? ''),
    isIndexable: Boolean(raw.isIndexable ?? raw.is_indexable),
  };
}

function normalizeSummaryItem(raw: any): SeoLandingSummary | null {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: Number(raw.id),
    nameAr: String(raw.nameAr ?? raw.name_ar ?? ''),
    nameEn: String(raw.nameEn ?? raw.name_en ?? ''),
    slugAr: asStringOrNull(raw.slugAr ?? raw.slug_ar),
    slugEn: asStringOrNull(raw.slugEn ?? raw.slug_en),
    productsCount: Number(raw.productsCount ?? raw.products_count ?? 0),
    isIndexable: Boolean(raw.isIndexable ?? raw.is_indexable),
    updatedAt: asStringOrNull(raw.updatedAt ?? raw.updated_at),
  };
}

function normalizeSeoLandingDetail(raw: any): SeoLandingDetail {
  const featuredRaw = Array.isArray(raw?.featuredProducts ?? raw?.featured_products)
    ? (raw.featuredProducts ?? raw.featured_products)
    : [];
  const routineRaw = Array.isArray(raw?.routineSteps ?? raw?.routine_steps)
    ? (raw.routineSteps ?? raw.routine_steps)
    : [];
  const pairsRaw = Array.isArray(raw?.pairsWellWith ?? raw?.pairs_well_with)
    ? (raw.pairsWellWith ?? raw.pairs_well_with)
    : [];
  const avoidRaw = Array.isArray(raw?.avoidMixingWith ?? raw?.avoid_mixing_with)
    ? (raw.avoidMixingWith ?? raw.avoid_mixing_with)
    : [];

  const featuredProducts: SeoLandingFeaturedProduct[] = featuredRaw
    .filter((item: any) => Boolean(item?.product))
    .map((item: any) => ({
      badgeEn: String(item.badgeEn ?? item.badge_en ?? ''),
      badgeAr: String(item.badgeAr ?? item.badge_ar ?? ''),
      product: item.product as Product,
    }));

  const routineSteps: SeoLandingRoutineStep[] = routineRaw
    .filter((item: any) => Boolean(item?.product))
    .map((item: any) => ({
      stepNumber: Number(item.stepNumber ?? item.step_number ?? 1),
      stepLabelEn: String(item.stepLabelEn ?? item.step_label_en ?? ''),
      stepLabelAr: String(item.stepLabelAr ?? item.step_label_ar ?? ''),
      product: item.product as Product,
    }))
    .sort((a: SeoLandingRoutineStep, b: SeoLandingRoutineStep) => a.stepNumber - b.stepNumber);

  const pairsWellWith: SeoLandingPairItem[] = pairsRaw.map((item: any) => ({
    ingredientId: Number(item.ingredientId ?? item.ingredient_id ?? item.ingredient?.id ?? 0),
    reasonEn: String(item.reasonEn ?? item.reason_en ?? ''),
    reasonAr: String(item.reasonAr ?? item.reason_ar ?? ''),
    ingredient: normalizeLinkedIngredient(item.ingredient),
  }));

  const avoidMixingWith: SeoLandingAvoidItem[] = avoidRaw.map((item: any) => ({
    ingredientId:
      item.ingredientId != null || item.ingredient_id != null
        ? Number(item.ingredientId ?? item.ingredient_id)
        : null,
    nameEn: String(item.nameEn ?? item.name_en ?? item.ingredient?.nameEn ?? item.ingredient?.name_en ?? ''),
    nameAr: String(item.nameAr ?? item.name_ar ?? item.ingredient?.nameAr ?? item.ingredient?.name_ar ?? ''),
    reasonEn: String(item.reasonEn ?? item.reason_en ?? ''),
    reasonAr: String(item.reasonAr ?? item.reason_ar ?? ''),
    ingredient: normalizeLinkedIngredient(item.ingredient),
  }));

  const isActiveRaw = raw?.isActive ?? raw?.is_active;

  return {
    id: Number(raw?.id ?? 0),
    slugEn: asStringOrNull(raw?.slugEn ?? raw?.slug_en),
    slugAr: asStringOrNull(raw?.slugAr ?? raw?.slug_ar),
    nameEn: String(raw?.nameEn ?? raw?.name_en ?? ''),
    nameAr: String(raw?.nameAr ?? raw?.name_ar ?? ''),
    seoTitleEn: asStringOrNull(raw?.seoTitleEn ?? raw?.seo_title_en),
    seoTitleAr: asStringOrNull(raw?.seoTitleAr ?? raw?.seo_title_ar),
    metaDescriptionEn: asStringOrNull(raw?.metaDescriptionEn ?? raw?.meta_description_en),
    metaDescriptionAr: asStringOrNull(raw?.metaDescriptionAr ?? raw?.meta_description_ar),
    heroIntroEn: asStringOrNull(raw?.heroIntroEn ?? raw?.hero_intro_en),
    heroIntroAr: asStringOrNull(raw?.heroIntroAr ?? raw?.hero_intro_ar),
    howItWorksEn: asStringOrNull(raw?.howItWorksEn ?? raw?.how_it_works_en),
    howItWorksAr: asStringOrNull(raw?.howItWorksAr ?? raw?.how_it_works_ar),
    usageTipsEn: asStringOrNull(raw?.usageTipsEn ?? raw?.usage_tips_en),
    usageTipsAr: asStringOrNull(raw?.usageTipsAr ?? raw?.usage_tips_ar),
    faqsEn: normalizeFaqs(raw?.faqsEn ?? raw?.faqs_en),
    faqsAr: normalizeFaqs(raw?.faqsAr ?? raw?.faqs_ar),
    isActive: isActiveRaw === undefined || isActiveRaw === null ? true : Boolean(isActiveRaw),
    productsCount: Number(raw?.productsCount ?? raw?.products_count ?? 0),
    isIndexable: Boolean(raw?.isIndexable ?? raw?.is_indexable),
    featuredProducts,
    routineSteps,
    pairsWellWith,
    avoidMixingWith,
    updatedAt: asStringOrNull(raw?.updatedAt ?? raw?.updated_at),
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

  const res = await fetchSeoApiJson<any>(endpoint, { cache: 'no-store' });
  if (res.status !== 'ok') return res;

  const rawEntity =
    kind === 'ingredient'
      ? (res.data?.activeIngredient ?? res.data?.active_ingredient ?? res.data?.ingredient ?? res.data)
      : (res.data?.skinConcern ?? res.data?.skin_concern ?? res.data?.concern ?? res.data);

  if (!rawEntity || typeof rawEntity !== 'object') {
    return { status: 'not_found' };
  }

  const entity = normalizeSeoLandingDetail(rawEntity);
  if (entity.isActive === false) {
    return { status: 'not_found' };
  }

  const paginated = res.data?.products;
  const products: Product[] = Array.isArray(paginated?.data)
    ? paginated.data
    : Array.isArray(paginated)
      ? paginated
      : [];
  const total = Number(res.data?.total ?? paginated?.meta?.total ?? products.length);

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
    const res = await fetchSeoApiJson<any[]>('/active-ingredients', options);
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
    const res = await fetchSeoApiJson<any[]>('/skin-concerns', options);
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
