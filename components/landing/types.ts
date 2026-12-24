import {
  EGYPT_FREE_SHIPPING_THRESHOLD,
  EGYPT_STANDARD_SHIPPING_FEE,
  egyptShippingFee,
} from '@/lib/offer-shipping';
import type { LandingOffer } from '@/lib/landing-offer';

/**
 * Shared types for reusable landing-page order components.
 * Any landing page that uses <LandingExpressOrder> imports from here.
 */

/**
 * Standard shipping rules across Safsafah:
 * Matches OrderCalculationService.php in the backend:
 * - Default shipping cost: 50 EGP
 * - Free shipping threshold: 2000 EGP
 */
export const STANDARD_SHIPPING_COST = EGYPT_STANDARD_SHIPPING_FEE;
export const FREE_SHIPPING_THRESHOLD = EGYPT_FREE_SHIPPING_THRESHOLD;
export const calculateShipping = egyptShippingFee;

export interface LandingBundle {
  units: number;
  price: number;
  originalPrice: number;
  /** Shipping fee in EGP — 0 means free shipping */
  shipping: number;
  badgeAr: string;
  badgeEn: string;
  /** What the choice is called, e.g. "2 jars". */
  labelAr: string;
  labelEn: string;
}

export interface LandingProductMeta {
  /** Backend product id — MUST match a valid product in the API */
  id: number;
  brand?: string;
  nameAr: string;
  nameEn: string;
  price: number;
  originalPrice: number;
  /** Used for the order confirmation copy */
  unitLabelAr: string;
  unitLabelEn: string;
  /** See `LandingOffer.catalog`. */
  catalog?: LandingOffer['catalog'];
}

export type LandingLang = 'ar' | 'en';

// ─── Product content shared by every landing page ─────────────────────────────
// Each landing page keeps its own typed data file; these are the pieces they all have in common.

export interface Bilingual {
  ar: string;
  en: string;
}

export interface LandingGalleryImage {
  id: string;
  src: string;
  altAr: string;
  altEn: string;
  captionAr?: string;
  captionEn?: string;
  badgeAr?: string;
  badgeEn?: string;
  /** A designed image with its own text: the gallery draws no badges over it. */
  bare?: boolean;
}

export interface IngredientHighlight {
  nameAr: string;
  nameEn: string;
  roleAr: string;
  roleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  icon: string;
}

export interface LandingReview {
  id: string;
  author: string;
  authorAr?: string;
  cityAr: string;
  cityEn: string;
  rating: number;
  date: string;
  dateEn?: string;
  titleAr: string;
  titleEn: string;
  commentAr: string;
  commentEn: string;
  verified: boolean;
  highlightAr?: string;
  highlightEn?: string;
  /** Where the review was written, when it differs from the section's main source. */
  source?: Bilingual;
}

export interface LandingFaqItem {
  id: string;
  questionAr: string;
  questionEn: string;
  answerAr: string;
  answerEn: string;
  category: 'usage' | 'safety' | 'results' | 'shipping';
}

/**
 * The written content every landing page's product data must provide. Price and availability are
 * deliberately not here: they come from the backend (lib/landing-offer.ts).
 */
export interface LandingProductContent {
  id: number;
  slug: string;
  nameAr: string;
  nameEn: string;
  taglineAr: string;
  taglineEn: string;
  size: string;
  rating: number;
  ratingCount: number;
  images: LandingGalleryImage[];
  ingredients: IngredientHighlight[];
  reviews: LandingReview[];
  faqs: LandingFaqItem[];
  highlightsAr: string[];
  highlightsEn: string[];
  safetyBadgesAr: string[];
  safetyBadgesEn: string[];
}

/** A landing page's content together with what the backend currently sells it for. */
export type LandingProductBase = LandingProductContent & LandingOffer;

/** Copy and settings for the sections that close every landing page: FAQ, order form, related products, sticky bar. */
export interface LandingClosingContent {
  faq: { eyebrow: Bilingual; title: Bilingual; openFirst: boolean };
  order: { unitLabel: Bilingual; subtitle: Bilingual };
  similar: { categoryId?: number; badge: Bilingual; title: Bilingual; subtitle: Bilingual };
  sticky: {
    shortName: Bilingual;
    fallbackImage: string;
    imageFit: 'cover' | 'contain';
    maximumFractionDigits: number;
    alwaysVisible?: boolean;
    highlightCta?: boolean;
  };
}
