/**
 * Server-Side API Functions
 * 
 * These functions are designed to be used in Server Components,
 * Server Actions, and API Routes only.
 * 
 * They use Next.js fetch with caching and revalidation.
 */

export { getBrandsServer } from './brands';
export { getBeautyQuestionnaireServer } from './beauty';
export { getSettingsServer, DEFAULT_SITE_SETTINGS } from './settings';
export {
  BLOG_PAGE_SIZE,
  getBlogPostBySlugServer,
  getBlogPostsServer,
  getBlogPostsWithFiltersServer,
  getBlogCategoriesServer,
  getRelatedBlogPostsServer,
  getRecommendedBlogProductsServer,
} from './blog';
export {
  COLLECTION_PAGE_SIZE,
  parseCollectionQueryState,
  hasActiveCollectionModifiers,
  getCategoryDetailServer,
  getCollectionPageProductsServer,
  getBrandDetailServer,
  getCategoriesTreeServer,
  getAllBrandsServer,
  getAllBrandsResultServer,
  getCollectionFilterOptionsServer,
  getCollectionProductsServer,
  getRelatedBrandsByConcernServer,
  findCategoryAncestors,
  findCategoryPath,
  resolveProductCategoryTrail,
  collectDescendantIdsFromTree,
  normalizeFaqEntries,
  stripHtmlTags,
  type RawSearchParams,
} from './collections';
export {
  SEO_LANDING_PRODUCT_LIMIT,
  getIngredientDetailServer,
  getConcernDetailServer,
  getActiveIngredientsListServer,
  getSkinConcernsListServer,
  isProductInStock,
  resolveSeoLandingSlug,
  evaluateSeoLandingIndexability,
} from './seo-landings';

export { getRoutinesListServer, getRoutineDetailServer, routinesQuery } from './routines';
