/**
 * Pure helpers for the homepage sections. No framework imports, so they run in plain Node tests.
 */

type Scalar = string | number | boolean | null | undefined;
export type HomeQueryFilters = Record<string, Scalar | Scalar[]>;

/**
 * Query string for GET /products, matching what the axios client sent from the browser:
 * arrays as `key[]=v`, booleans as 1/0, undefined and null skipped.
 */
export function buildHomeProductQuery(filters: HomeQueryFilters, limit = 4, page = 1): string {
  const params = new URLSearchParams();
  const entries: [string, Scalar | Scalar[]][] = [...Object.entries(filters), ['limit', limit], ['page', page]];

  for (const [key, value] of entries) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      for (const item of value) if (item !== undefined && item !== null) params.append(`${key}[]`, String(item));
    } else if (typeof value === 'boolean') {
      params.append(key, value ? '1' : '0');
    } else {
      params.append(key, String(value));
    }
  }
  return params.toString();
}

interface TreeNode {
  id: number;
  slug?: string | null;
  children?: TreeNode[];
}

/** Slug of the category with this id, searching the whole tree. */
export function findSlugById(tree: TreeNode[] | undefined, id: number): string | null {
  for (const node of tree ?? []) {
    if (node.id === id) return node.slug?.trim() || null;
    const inChild = findSlugById(node.children, id);
    if (inChild) return inChild;
  }
  return null;
}

/**
 * Where a section's "view all" link should go. Prefers the indexable /category or /brand page
 * and falls back to the noindex /catalog filter only when no slug is known.
 */
export function collectionViewAllPath(
  kind: 'category' | 'brand',
  id: number,
  slug: string | null | undefined,
): string {
  const clean = slug?.trim();
  if (clean) return `/${kind}/${encodeURIComponent(clean)}`;
  return kind === 'category' ? `/catalog?categoryIds=${id}` : `/catalog?brandIds=${id}`;
}

export interface HomeCategoryNode {
  id: number;
  nameAr?: string | null;
  nameEn?: string | null;
  slug?: string | null;
  children?: HomeCategoryNode[];
}

export interface HomeBrandNode {
  id: number;
  nameAr?: string | null;
  nameEn?: string | null;
  slug?: string | null;
}

export interface HomeProductSectionDefinition {
  key: string;
  kind: 'category' | 'brand';
  /** Existing database ID for the category or brand. */
  id: number;
  /** Arabic category trail or brand name used as fallback lookup if IDs differ. */
  matchPathAr: readonly string[];
}

export interface ResolvedHomeProductSection {
  key: string;
  titleKey: string;
  viewAllKey: string;
  filters: HomeQueryFilters;
  viewAllPath: string;
}

/**
 * Ordered list of category and brand product sliders for the Home Page (top to bottom).
 */
export const HOME_PRODUCT_SECTIONS: readonly HomeProductSectionDefinition[] = [
  {
    key: 'winterMoisturizers',
    kind: 'category',
    id: 33,
    matchPathAr: ['مستحضرات العناية بالبشرة', 'لوشن ومرطب'],
  },
  {
    key: 'sunscreen',
    kind: 'category',
    id: 19,
    matchPathAr: ['مستحضرات العناية بالبشرة', 'منتجات وقاية من الشمس', 'واقي شمس للوجه'],
  },
  {
    key: 'anua',
    kind: 'brand',
    id: 7,
    matchPathAr: ['أنوا'],
  },
  {
    key: 'facialCleansers',
    kind: 'category',
    id: 2,
    matchPathAr: ['مستحضرات العناية بالبشرة', 'منظفات الوجه'],
  },
  {
    key: 'toners',
    kind: 'category',
    id: 27,
    matchPathAr: ['مستحضرات العناية بالبشرة', 'التونر والمواد القابضة'],
  },
  {
    key: 'serumsAmpoules',
    kind: 'category',
    id: 28,
    matchPathAr: ['مستحضرات العناية بالبشرة', 'سيروم وأمبول'],
  },
  {
    key: 'hairTreatments',
    kind: 'category',
    id: 12,
    matchPathAr: ['العناية بالشعر', 'علاجات'],
  },
  {
    key: 'advancedClinicals',
    kind: 'brand',
    id: 23,
    matchPathAr: ['أدفانسد كلينيكالز'],
  },
  {
    key: 'eyeCare',
    kind: 'category',
    id: 30,
    matchPathAr: ['مستحضرات العناية بالبشرة', 'العناية بالعيون'],
  },
  {
    key: 'acneCare',
    kind: 'category',
    id: 8,
    matchPathAr: ['مستحضرات العناية بالبشرة', 'مكافحة حب الشباب'],
  },
  {
    key: 'skincareSets',
    kind: 'category',
    id: 42,
    matchPathAr: ['مستحضرات العناية بالبشرة', 'أطقم وبوكسات العناية بالبشرة'],
  },
  {
    key: 'bodyMoisturizers',
    kind: 'category',
    id: 16,
    matchPathAr: ['الاستحمام والجسم', 'مرطبات'],
  },
] as const;

function normalizeName(value: string | null | undefined): string {
  return (value ?? '').trim();
}

function findCategoryNodeById(
  tree: readonly HomeCategoryNode[] | undefined,
  id: number,
): HomeCategoryNode | null {
  for (const node of tree ?? []) {
    if (node.id === id) return node;
    const found = findCategoryNodeById(node.children, id);
    if (found) return found;
  }
  return null;
}

function findCategoryNodeByPathAr(
  tree: readonly HomeCategoryNode[] | undefined,
  pathSegments: readonly string[],
): HomeCategoryNode | null {
  if (!tree?.length || pathSegments.length === 0) return null;

  const [head, ...rest] = pathSegments;
  const targetHead = normalizeName(head);

  for (const node of tree) {
    if (normalizeName(node.nameAr) === targetHead) {
      if (rest.length === 0) return node;
      const inChild = findCategoryNodeByPathAr(node.children, rest);
      if (inChild) return inChild;
    }
  }
  return null;
}

function collectNodeSubtreeIds(node: HomeCategoryNode): number[] {
  const ids = [node.id];
  for (const child of node.children ?? []) {
    ids.push(...collectNodeSubtreeIds(child));
  }
  return ids;
}

/**
 * Resolves a homepage section definition against the live database categories and brands,
 * matching by existing ID first and falling back to Arabic path/name when needed.
 */
export function resolveHomeProductSection(
  def: HomeProductSectionDefinition,
  brands: readonly HomeBrandNode[],
  categoryTree: readonly HomeCategoryNode[],
): ResolvedHomeProductSection {
  if (def.kind === 'brand') {
    const targetName = normalizeName(def.matchPathAr[0]);
    const matched =
      brands.find((b) => b.id === def.id) ??
      (targetName ? brands.find((b) => normalizeName(b.nameAr) === targetName) : undefined);

    const resolvedId = matched?.id ?? def.id;
    return {
      key: def.key,
      titleKey: `homeSections.${def.key}.title`,
      viewAllKey: `homeSections.${def.key}.viewAll`,
      filters: { brandIds: [resolvedId] },
      viewAllPath: collectionViewAllPath('brand', resolvedId, matched?.slug),
    };
  }

  const matched =
    findCategoryNodeById(categoryTree, def.id) ??
    findCategoryNodeByPathAr(categoryTree, def.matchPathAr);

  const resolvedId = matched?.id ?? def.id;
  const categoryIds = matched ? collectNodeSubtreeIds(matched) : [resolvedId];

  return {
    key: def.key,
    titleKey: `homeSections.${def.key}.title`,
    viewAllKey: `homeSections.${def.key}.viewAll`,
    filters: { categoryIds },
    viewAllPath: collectionViewAllPath('category', resolvedId, matched?.slug),
  };
}

export function resolveHomeProductSections(
  brands: readonly HomeBrandNode[],
  categoryTree: readonly HomeCategoryNode[],
): Record<string, ResolvedHomeProductSection> {
  const entries = HOME_PRODUCT_SECTIONS.map((def) => [
    def.key,
    resolveHomeProductSection(def, brands, categoryTree),
  ]);
  return Object.fromEntries(entries);
}
