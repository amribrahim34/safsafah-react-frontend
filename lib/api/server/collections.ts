import { cache } from 'react';
import { env } from '@/config';
import { encodeSlugSegment, stripHtmlAndDecodeEntities } from '@/lib/seo';
import { field, isRecord, text } from '@/lib/api/raw';
import type {
  BrandSeoItem,
  CategoryDetailApiData,
  BrandDetailApiData,
  CategorySeoItem,
  CollectionFilterOptions,
  CollectionQueryState,
  FilterOptionItem,
  NormalizedFaqEntry,
  SeoFaqEntry,
} from '@/types/api/collection.types';
import type { Product, ProductCategory } from '@/types/models/product';

export const COLLECTION_PAGE_SIZE = 24;

export type RawSearchParams = Record<string, string | string[] | undefined>;

export type FetchDetailResult<T> =
  | { status: 'ok'; data: T }
  | { status: 'not_found' }
  | { status: 'error' };

function firstValue(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

function parsePositiveIdList(raw: string | undefined): number[] {
  if (!raw) return [];
  return Array.from(
    new Set(
      raw
        .split(',')
        .map((s) => s.trim())
        .filter((s) => /^[1-9]\d*$/.test(s))
        .map(Number),
    ),
  );
}

function parseNonNegativeNumber(raw: string | undefined): number | undefined {
  if (raw === undefined || raw.trim() === '') return undefined;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

/**
 * Parses URL searchParams into normalized collection filter state.
 */
export function parseCollectionQueryState(
  searchParams: RawSearchParams,
): CollectionQueryState {
  const brandIds = parsePositiveIdList(firstValue(searchParams.brandIds));
  const categoryIds = parsePositiveIdList(firstValue(searchParams.categoryIds));
  const skinTypeIds = parsePositiveIdList(firstValue(searchParams.skinTypeIds));
  const skinConcernIds = parsePositiveIdList(firstValue(searchParams.skinConcernIds));

  const minPrice = parseNonNegativeNumber(firstValue(searchParams.minPrice));
  const maxPrice = parseNonNegativeNumber(firstValue(searchParams.maxPrice));
  const rawSale = firstValue(searchParams.sale);
  const sale = rawSale === 'true' || rawSale === '1';

  return {
    brandIds,
    categoryIds,
    skinTypeIds,
    skinConcernIds,
    minPrice,
    maxPrice:
      minPrice !== undefined && maxPrice !== undefined && maxPrice < minPrice
        ? undefined
        : maxPrice,
    sale,
  };
}

export function hasActiveCollectionModifiers(query: CollectionQueryState): boolean {
  return (
    query.brandIds.length > 0 ||
    query.categoryIds.length > 0 ||
    query.skinTypeIds.length > 0 ||
    query.skinConcernIds.length > 0 ||
    query.minPrice !== undefined ||
    query.maxPrice !== undefined ||
    query.sale
  );
}

type FetchApiJsonOptions = {
  revalidate?: number;
  tags?: string[];
  cache?: RequestCache;
};

export async function fetchApiJson<T>(
  path: string,
  { revalidate = 3600, tags, cache: fetchCache }: FetchApiJsonOptions = {},
): Promise<FetchDetailResult<T>> {
  try {
    const init: RequestInit & { next?: { revalidate?: number; tags?: string[] } } = {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(env.NEXT_PUBLIC_API_TIMEOUT),
    };

    // Never mix `cache: 'no-store'` with `next.revalidate` in Next.js 16.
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

export const getCategoryDetailServer = cache(
  async (
    slug: string,
    page = 1,
    limit = COLLECTION_PAGE_SIZE,
  ): Promise<FetchDetailResult<CategoryDetailApiData>> => {
    const safeSlug = encodeSlugSegment(slug);
    // Cached for 5 minutes, per slug and page: the response is ~0.6 MB (under Next's 2 MB limit)
    // and costs the API ~0.8 s, which was paid again on every category and brand view.
    return fetchApiJson<CategoryDetailApiData>(
      `/categories/${safeSlug}?page=${page}&limit=${limit}`,
      { revalidate: 300, tags: ['categories'] },
    );
  },
);

export const getBrandDetailServer = cache(
  async (
    slug: string,
    page = 1,
    limit = COLLECTION_PAGE_SIZE,
  ): Promise<FetchDetailResult<BrandDetailApiData>> => {
    const safeSlug = encodeSlugSegment(slug);
    // Cached for 5 minutes, per slug and page: the response is ~0.6 MB (under Next's 2 MB limit)
    // and costs the API ~0.8 s, which was paid again on every category and brand view.
    return fetchApiJson<BrandDetailApiData>(
      `/brands/${safeSlug}?page=${page}&limit=${limit}`,
      { revalidate: 300, tags: ['brands'] },
    );
  },
);

/**
 * Products of one numbered page (?page=n) of an unfiltered category or brand.
 * Returns null when the API call failed, so the caller can tell that from an empty page.
 */
export async function getCollectionPageProductsServer(
  scope: 'category' | 'brand',
  slug: string,
  page: number,
): Promise<Product[] | null> {
  const result =
    scope === 'category'
      ? await getCategoryDetailServer(slug, page, COLLECTION_PAGE_SIZE)
      : await getBrandDetailServer(slug, page, COLLECTION_PAGE_SIZE);
  if (result.status !== 'ok') return null;
  return result.data.products?.data ?? [];
}

export const getCategoriesTreeServer = cache(async (): Promise<CategorySeoItem[]> => {
  const res = await fetchApiJson<CategorySeoItem[]>('/categories', {
    revalidate: 3600,
    tags: ['categories'],
  });
  if (res.status !== 'ok') return [];
  return Array.isArray(res.data) ? res.data : [];
});

export const getAllBrandsResultServer = cache(
  async (
    options: FetchApiJsonOptions = { revalidate: 3600, tags: ['brands'] },
  ): Promise<FetchDetailResult<BrandSeoItem[]>> => {
    const res = await fetchApiJson<BrandSeoItem[]>('/brands', options);
    if (res.status !== 'ok') return res;
    return {
      status: 'ok',
      data: Array.isArray(res.data) ? res.data : [],
    };
  },
);

export const getAllBrandsServer = cache(async (): Promise<BrandSeoItem[]> => {
  const res = await getAllBrandsResultServer();
  if (res.status !== 'ok') return [];
  return res.data;
});

function normalizeFilterOption(raw: unknown): FilterOptionItem {
  const r = isRecord(raw) ? raw : {};
  return {
    id: Number(r.id),
    nameAr: text(field(r, 'nameAr')),
    nameEn: text(field(r, 'nameEn')),
    slug: (r.slug as string | null | undefined) ?? null,
    productsCount: typeof r.productsCount === 'number' ? r.productsCount : undefined,
    children: Array.isArray(r.children) ? r.children.map(normalizeFilterOption) : undefined,
  };
}

function dedupeFilterOptionsById(items: FilterOptionItem[]): FilterOptionItem[] {
  const seen = new Set<number>();
  const result: FilterOptionItem[] = [];
  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    result.push(item);
  }
  return result;
}

function dedupeCategoryFilterTree(items: FilterOptionItem[]): FilterOptionItem[] {
  // `/filters/categories` returns subcategories both nested inside `children`
  // and repeated flat at the top level; keep top-level parents plus standalone nodes once.
  const nestedChildIds = new Set<number>();
  for (const item of items) {
    for (const child of item.children ?? []) {
      nestedChildIds.add(child.id);
    }
  }

  const seen = new Set<number>();
  const result: FilterOptionItem[] = [];
  for (const item of items) {
    if (nestedChildIds.has(item.id) || seen.has(item.id)) continue;
    seen.add(item.id);

    const uniqueChildren: FilterOptionItem[] = [];
    for (const child of item.children ?? []) {
      if (seen.has(child.id)) continue;
      seen.add(child.id);
      uniqueChildren.push(child);
    }

    result.push({
      ...item,
      children: uniqueChildren.length > 0 ? uniqueChildren : undefined,
    });
  }
  return result;
}

export const getCollectionFilterOptionsServer = cache(
  async (): Promise<CollectionFilterOptions> => {
    const [
      brandsRes,
      categoriesRes,
      skinTypesRes,
      skinConcernsRes,
      hairTypesRes,
      hairConcernsRes,
    ] = await Promise.all([
      fetchApiJson<unknown[]>('/filters/brands', { revalidate: 3600, tags: ['brands'] }),
      fetchApiJson<unknown[]>('/filters/categories', { revalidate: 3600, tags: ['categories'] }),
      fetchApiJson<unknown[]>('/filters/skin-types?target=skin', { revalidate: 3600 }),
      fetchApiJson<unknown[]>('/filters/skin-concerns?target=skin', { revalidate: 3600 }),
      // Not there on an API from before the hair split: the hair groups then stay empty.
      fetchApiJson<unknown[]>('/filters/hair-types', { revalidate: 3600 }),
      fetchApiJson<unknown[]>('/filters/hair-concerns', { revalidate: 3600 }),
    ]);

    const optionList = (res: typeof hairTypesRes) =>
      res.status === 'ok' && Array.isArray(res.data)
        ? dedupeFilterOptionsById(res.data.map(normalizeFilterOption))
        : [];

    return {
      brands:
        brandsRes.status === 'ok' && Array.isArray(brandsRes.data)
          ? dedupeFilterOptionsById(brandsRes.data.map(normalizeFilterOption))
          : [],
      categories:
        categoriesRes.status === 'ok' && Array.isArray(categoriesRes.data)
          ? dedupeCategoryFilterTree(categoriesRes.data.map(normalizeFilterOption))
          : [],
      skinTypes:
        skinTypesRes.status === 'ok' && Array.isArray(skinTypesRes.data)
          ? dedupeFilterOptionsById(skinTypesRes.data.map(normalizeFilterOption))
          : [],
      skinConcerns:
        skinConcernsRes.status === 'ok' && Array.isArray(skinConcernsRes.data)
          ? dedupeFilterOptionsById(skinConcernsRes.data.map(normalizeFilterOption))
          : [],
      hairTypes: optionList(hairTypesRes),
      hairConcerns: optionList(hairConcernsRes),
    };
  },
);

function matchesCategoryNode(
  node: CategorySeoItem,
  targetSlug?: string | null,
  targetId?: number | null,
): boolean {
  if (targetId != null && node.id === targetId) return true;
  if (targetSlug && node.slug === targetSlug) return true;
  return false;
}

function findCategoryPathRecursive(
  tree: CategorySeoItem[],
  targetSlug: string | null | undefined,
  targetId: number | null | undefined,
  trail: CategorySeoItem[],
  visited: Set<number>,
): CategorySeoItem[] | null {
  for (const node of tree) {
    if (visited.has(node.id)) continue;
    visited.add(node.id);
    const nextTrail = [...trail, node];
    if (matchesCategoryNode(node, targetSlug, targetId)) {
      return nextTrail;
    }
    if (node.children?.length) {
      const found = findCategoryPathRecursive(
        node.children,
        targetSlug,
        targetId,
        nextTrail,
        visited,
      );
      if (found !== null) {
        return found;
      }
    }
  }
  return null;
}

function indexCategoryNodesById(
  nodes: CategorySeoItem[],
  byId = new Map<number, CategorySeoItem>(),
  visited = new Set<number>(),
): Map<number, CategorySeoItem> {
  for (const node of nodes) {
    if (visited.has(node.id)) continue;
    visited.add(node.id);
    byId.set(node.id, node);
    if (node.children?.length) {
      indexCategoryNodesById(node.children, byId, visited);
    }
  }
  return byId;
}

function findCategoryPathByParentId(
  tree: CategorySeoItem[],
  targetSlug?: string | null,
  targetId?: number | null,
): CategorySeoItem[] {
  const byId = indexCategoryNodesById(tree);
  let target: CategorySeoItem | undefined;
  if (targetId != null) {
    target = byId.get(targetId);
  }
  if (!target && targetSlug) {
    for (const node of byId.values()) {
      if (node.slug === targetSlug) {
        target = node;
        break;
      }
    }
  }
  if (!target) return [];

  const path: CategorySeoItem[] = [];
  const seen = new Set<number>();
  let current: CategorySeoItem | undefined = target;
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    path.unshift(current);
    const parentId: number | null | undefined = current.parentId ?? current.parent_id;
    current = parentId != null ? byId.get(parentId) : undefined;
  }
  return path;
}

/**
 * Finds the full category path (from root down to the target category) with no depth limit.
 */
export function findCategoryPath(
  tree: CategorySeoItem[],
  targetSlug?: string | null,
  targetId?: number | null,
): CategorySeoItem[] {
  if (!tree.length || (!targetSlug && targetId == null)) return [];

  const nestedPath = findCategoryPathRecursive(
    tree,
    targetSlug,
    targetId,
    [],
    new Set<number>(),
  );
  if (nestedPath && nestedPath.length > 1) {
    return nestedPath;
  }

  const parentIdPath = findCategoryPathByParentId(tree, targetSlug, targetId);
  if (parentIdPath.length > (nestedPath?.length ?? 0)) {
    return parentIdPath;
  }

  return nestedPath ?? [];
}

/**
 * Finds the ancestor chain (from root down to direct parent) for a category slug or ID.
 */
export function findCategoryAncestors(
  tree: CategorySeoItem[],
  targetSlug: string,
  targetId?: number | null,
): CategorySeoItem[] {
  const fullPath = findCategoryPath(tree, targetSlug, targetId);
  return fullPath.length > 0 ? fullPath.slice(0, -1) : [];
}

function toProductCategory(node: CategorySeoItem): ProductCategory {
  return {
    id: node.id,
    nameAr: node.nameAr,
    nameEn: node.nameEn,
    slug: node.slug,
    image: node.image ?? null,
    parentId: node.parentId ?? node.parent_id ?? null,
  };
}

function resolveInlineProductCategoryPath(
  category: ProductCategory,
  byId: Map<number, ProductCategory>,
): ProductCategory[] {
  if (Array.isArray(category.ancestors) && category.ancestors.length > 0) {
    const seen = new Set<number>();
    const chain: ProductCategory[] = [];
    for (const node of [...category.ancestors, category]) {
      if (!node || typeof node.id !== 'number' || seen.has(node.id)) continue;
      seen.add(node.id);
      chain.push(node);
    }
    return chain;
  }

  const chain: ProductCategory[] = [];
  const seen = new Set<number>();
  let current: ProductCategory | null | undefined = category;
  while (current && typeof current.id === 'number' && !seen.has(current.id)) {
    seen.add(current.id);
    chain.unshift(current);
    if (current.parent) {
      current = current.parent;
    } else {
      const parentId: number | null | undefined = current.parentId ?? current.parent_id;
      current = parentId != null ? byId.get(parentId) : null;
    }
  }
  return chain;
}

/**
 * Resolves the full root-to-leaf category path for a product with no depth limit.
 */
export function resolveProductCategoryTrail(
  product: Product,
  tree: CategorySeoItem[],
): ProductCategory[] {
  const candidates: ProductCategory[] = [];
  if (Array.isArray(product.categories) && product.categories.length > 0) {
    candidates.push(...product.categories.filter(Boolean));
  } else if (product.category) {
    candidates.push(product.category);
  }

  if (candidates.length === 0) return [];

  const candidateById = new Map<number, ProductCategory>();
  for (const cat of candidates) {
    if (typeof cat.id === 'number') candidateById.set(cat.id, cat);
  }

  let bestTrail: ProductCategory[] = [];
  for (const candidate of candidates) {
    const treePath = findCategoryPath(tree, candidate.slug, candidate.id).map(
      toProductCategory,
    );
    const resolved =
      treePath.length > 0
        ? treePath
        : resolveInlineProductCategoryPath(candidate, candidateById);

    if (resolved.length > bestTrail.length) {
      bestTrail = resolved;
    }
  }

  return bestTrail;
}

function collectNodeSubtreeIds(node: CategorySeoItem): number[] {
  const ids = [node.id];
  if (node.children?.length) {
    for (const child of node.children) {
      ids.push(...collectNodeSubtreeIds(child));
    }
  }
  return ids;
}

/**
 * Collects a category ID together with all descendant category IDs from the tree.
 */
export function collectDescendantIdsFromTree(
  tree: CategorySeoItem[],
  categoryId: number,
): number[] {
  for (const node of tree) {
    if (node.id === categoryId) {
      return collectNodeSubtreeIds(node);
    }
    if (node.children?.length) {
      const found = collectDescendantIdsFromTree(node.children, categoryId);
      if (found.length > 0) return found;
    }
  }
  return [categoryId];
}

function buildProductsQueryParams(
  scope: 'category' | 'brand',
  scopeId: number,
  descendantCategoryIds: number[],
  query: CollectionQueryState,
  page: number,
  limit: number,
): URLSearchParams {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));

  if (scope === 'category') {
    const catIds = descendantCategoryIds.length > 0 ? descendantCategoryIds : [scopeId];
    for (const id of catIds) params.append('categoryIds[]', String(id));
    for (const id of query.brandIds) params.append('brandIds[]', String(id));
  } else {
    params.append('brandIds[]', String(scopeId));
    for (const id of query.categoryIds) params.append('categoryIds[]', String(id));
  }

  for (const id of query.skinTypeIds) params.append('skinTypeIds[]', String(id));
  for (const id of query.skinConcernIds) params.append('skinConcernIds[]', String(id));
  if (query.minPrice !== undefined) params.set('minPrice', String(query.minPrice));
  if (query.maxPrice !== undefined) params.set('maxPrice', String(query.maxPrice));
  if (query.sale) params.set('sale', '1');

  return params;
}

async function fetchProductsPage(
  params: URLSearchParams,
  { throwOnError = false }: { throwOnError?: boolean } = {},
): Promise<{
  products: Product[];
  total: number;
  lastPage: number;
}> {
  try {
    const res = await fetch(
      `${env.NEXT_PUBLIC_API_BASE_URL}/products?${params.toString()}`,
      {
        next: { revalidate: 300 },
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(env.NEXT_PUBLIC_API_TIMEOUT),
      },
    );
    if (!res.ok) {
      if (throwOnError) {
        throw new Error(`Products API responded with ${res.status}`);
      }
      return { products: [], total: 0, lastPage: 1 };
    }
    const json = await res.json();
    return {
      products: Array.isArray(json?.data) ? json.data : [],
      total: Number(json?.meta?.total ?? json?.data?.length ?? 0),
      lastPage: Math.max(1, Number(json?.meta?.last_page ?? 1)),
    };
  } catch (err) {
    if (throwOnError) {
      throw err instanceof Error ? err : new Error('Failed to fetch collection products');
    }
    return { products: [], total: 0, lastPage: 1 };
  }
}

export async function getCollectionProductsServer({
  scope,
  scopeId,
  descendantCategoryIds = [],
  query,
  baseProducts,
  baseTotal,
}: {
  scope: 'category' | 'brand';
  scopeId: number;
  descendantCategoryIds?: number[];
  query: CollectionQueryState;
  baseProducts: Product[];
  baseTotal: number;
}): Promise<{ products: Product[]; total: number }> {
  if (!hasActiveCollectionModifiers(query)) {
    return {
      products: baseProducts,
      total: baseTotal,
    };
  }

  const params = buildProductsQueryParams(
    scope,
    scopeId,
    descendantCategoryIds,
    query,
    1,
    COLLECTION_PAGE_SIZE,
  );
  const result = await fetchProductsPage(params, { throwOnError: true });
  return {
    products: result.products,
    total: result.total,
  };
}

/**
 * Finds other brands sharing the current brand's primary skin concern.
 */
export const getRelatedBrandsByConcernServer = cache(
  async (brandId: number, brandProducts: Product[]): Promise<BrandSeoItem[]> => {
    const concernCounts = new Map<number, number>();
    for (const product of brandProducts) {
      for (const concern of product.skinConcerns ?? []) {
        if (typeof concern === 'object' && concern && typeof concern.id === 'number') {
          concernCounts.set(concern.id, (concernCounts.get(concern.id) ?? 0) + 1);
        }
      }
    }

    if (concernCounts.size === 0) return [];

    const topConcernId = Array.from(concernCounts.entries()).sort(
      (a, b) => b[1] - a[1] || a[0] - b[0],
    )[0]?.[0];

    if (!topConcernId) return [];

    const [concernProducts, allBrands] = await Promise.all([
      fetchProductsPage(
        new URLSearchParams({
          'skinConcernIds[]': String(topConcernId),
          // 100 products is ~3.2 MB, over Next's 2 MB fetch-cache limit, so it was re-downloaded
          // on every brand page view. 50 stays cacheable and ranks the same brands in practice.
          limit: '50',
          page: '1',
        }),
      ),
      getAllBrandsServer(),
    ]);

    const brandById = new Map<number, BrandSeoItem>();
    for (const b of allBrands) {
      brandById.set(b.id, b);
    }

    const frequency = new Map<number, number>();
    for (const p of concernProducts.products) {
      const bId = p.brand?.id ?? (p as { brandId?: unknown }).brandId;
      if (typeof bId === 'number' && bId !== brandId) {
        frequency.set(bId, (frequency.get(bId) ?? 0) + 1);
      }
    }

    return Array.from(frequency.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => brandById.get(id))
      .filter((b): b is BrandSeoItem => Boolean(b && b.slug))
      .slice(0, 8);
  },
);

/**
 * Normalizes optional FAQ entries from category/brand API payloads.
 */
export function normalizeFaqEntries(
  item: Pick<CategorySeoItem | BrandSeoItem, 'faq' | 'faqAr' | 'faqEn'>,
  locale: string,
): NormalizedFaqEntry[] {
  const isAr = locale === 'ar';
  const rawList: SeoFaqEntry[] =
    (isAr ? item.faqAr : item.faqEn) ?? item.faq ?? [];

  if (!Array.isArray(rawList)) return [];

  return rawList
    .map((entry) => {
      const question = (
        (isAr ? entry.questionAr : entry.questionEn) ??
        entry.question ??
        entry.q ??
        ''
      ).trim();
      const answer = (
        (isAr ? entry.answerAr : entry.answerEn) ??
        entry.answer ??
        entry.a ??
        ''
      ).trim();
      return { question, answer };
    })
    .filter((entry) => entry.question.length > 0 && entry.answer.length > 0);
}

/**
 * Extracts plain text from optional HTML strings.
 */
export function stripHtmlTags(raw?: string | null): string {
  return stripHtmlAndDecodeEntities(raw);
}
