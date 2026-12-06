import type { LaravelPaginatedProducts } from './collection.types';
import type { Product } from '../models/product';

export type SeoLandingKind = 'ingredient' | 'concern';

export interface SeoLandingFaqItem {
  question?: string | null;
  answer?: string | null;
  q?: string | null;
  a?: string | null;
  questionEn?: string | null;
  questionAr?: string | null;
  answerEn?: string | null;
  answerAr?: string | null;
}

export interface NormalizedSeoFaq {
  question: string;
  answer: string;
}

export interface SeoLandingSummary {
  id: number;
  nameAr: string;
  nameEn: string;
  slugAr: string | null;
  slugEn: string | null;
  productsCount: number;
  isIndexable: boolean;
  updatedAt?: string | null;
}

export interface SeoLandingLinkedIngredient {
  id: number;
  slugEn: string | null;
  slugAr: string | null;
  nameEn: string;
  nameAr: string;
  isIndexable: boolean;
}

export interface SeoLandingFeaturedProduct {
  badgeEn: string;
  badgeAr: string;
  product: Product;
}

export interface SeoLandingRoutineStep {
  stepNumber: number;
  stepLabelEn: string;
  stepLabelAr: string;
  product: Product;
}

export interface SeoLandingPairItem {
  ingredientId: number;
  reasonEn: string;
  reasonAr: string;
  ingredient: SeoLandingLinkedIngredient | null;
}

export interface SeoLandingAvoidItem {
  ingredientId: number | null;
  nameEn: string;
  nameAr: string;
  reasonEn: string;
  reasonAr: string;
  ingredient: SeoLandingLinkedIngredient | null;
}

export interface SeoLandingDetail {
  id: number;
  slugEn: string | null;
  slugAr: string | null;
  nameEn: string;
  nameAr: string;
  seoTitleEn: string | null;
  seoTitleAr: string | null;
  metaDescriptionEn: string | null;
  metaDescriptionAr: string | null;
  heroIntroEn: string | null;
  heroIntroAr: string | null;
  howItWorksEn: string | null;
  howItWorksAr: string | null;
  usageTipsEn: string | null;
  usageTipsAr: string | null;
  faqsEn: NormalizedSeoFaq[];
  faqsAr: NormalizedSeoFaq[];
  isActive: boolean;
  productsCount: number;
  isIndexable: boolean;
  featuredProducts: SeoLandingFeaturedProduct[];
  routineSteps: SeoLandingRoutineStep[];
  pairsWellWith: SeoLandingPairItem[];
  avoidMixingWith: SeoLandingAvoidItem[];
  updatedAt: string | null;
}

export interface SeoLandingDetailPayload {
  entity: SeoLandingDetail;
  products: Product[];
  total: number;
  paginated?: LaravelPaginatedProducts;
}
