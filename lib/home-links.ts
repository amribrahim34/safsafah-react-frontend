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
