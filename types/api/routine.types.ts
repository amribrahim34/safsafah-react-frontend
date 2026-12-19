import type { Product } from '../models/product';
import type { NormalizedSeoFaq } from './seo-landing.types';

export type RoutinePeriod = 'am' | 'pm' | 'both';

export type RoutineFrequency =
  | 'daily'
  | 'every_other_day'
  | 'times_per_week'
  | 'weekly'
  | 'as_needed';

/** A skin or hair type or concern a routine is for. */
export interface RoutineAttribute {
  id: number;
  nameEn: string;
  nameAr: string;
  target: 'skin' | 'hair';
}

/** One step: a product and how to use it. */
export interface RoutineStep {
  position: number;
  stepLabelEn: string | null;
  stepLabelAr: string | null;
  period: RoutinePeriod;
  frequency: RoutineFrequency;
  timesPerWeek: number | null;
  amountEn: string | null;
  amountAr: string | null;
  instructionsEn: string | null;
  instructionsAr: string | null;
  waitMinutes: number | null;
  warningEn: string | null;
  warningAr: string | null;
  isOptional: boolean;
  product: Product;
}

/** A routine as a card in a list. */
export interface RoutineSummary {
  id: number;
  nameEn: string;
  nameAr: string;
  slugEn: string | null;
  slugAr: string | null;
  target: 'skin' | 'hair';
  heroIntroEn: string | null;
  heroIntroAr: string | null;
  expectedResultsEn: string | null;
  expectedResultsAr: string | null;
  stepsCount: number;
  totalPrice: number;
  /** Up to three product photos for a card. */
  previewImages: string[];
  skinTypes: RoutineAttribute[];
  skinConcerns: RoutineAttribute[];
  isIndexable: boolean;
  updatedAt: string | null;
}

/** A whole routine with its steps and editorial text. */
export interface RoutineDetail extends RoutineSummary {
  seoTitleEn: string | null;
  seoTitleAr: string | null;
  metaDescriptionEn: string | null;
  metaDescriptionAr: string | null;
  dosEn: string[];
  dosAr: string[];
  dontsEn: string[];
  dontsAr: string[];
  faqsEn: NormalizedSeoFaq[];
  faqsAr: NormalizedSeoFaq[];
  steps: RoutineStep[];
}

/** What the routines list can be narrowed by. */
export interface RoutineListFilters {
  skinTypeIds?: number[];
  skinConcernIds?: number[];
  target?: 'skin' | 'hair';
  limit?: number;
}
