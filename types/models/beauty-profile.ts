/**
 * Beauty Profile Types
 *
 * Type definitions for beauty questionnaire and profile data.
 */

/**
 * Who a type or concern is for. Hair types and concerns live in the same tables as the skin
 * ones and are told apart by this field. Rows from before the split have no target: read as skin.
 */
export type CareTarget = 'skin' | 'hair';

/**
 * Skin Type Model. Hair types use the same shape (with `target: 'hair'`).
 */
export interface SkinType {
  id: number;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  target?: CareTarget;
  createdAt: string;
  updatedAt: string;
}

/**
 * Skin Concern Model. Hair concerns use the same shape (with `target: 'hair'`).
 */
export interface SkinConcern {
  id: number;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  target?: CareTarget;
}

/** A hair type: a skin_types row with `target: 'hair'`. */
export type HairType = SkinType;

/** A hair concern: a skin_concerns row with `target: 'hair'`. */
export type HairConcern = SkinConcern;

/**
 * Active Ingredient Model
 */
export interface ActiveIngredient {
  id: number;
  nameAr: string;
  nameEn: string;
}

/**
 * Beauty Questionnaire Options Response
 */
export interface BeautyQuestionnaireOptions {
  /** Skin-target types only. */
  skinTypes: SkinType[];
  /** Skin-target concerns only. */
  skinConcerns: SkinConcern[];
  /** Empty until the backend's hair split has run: the quiz then offers skin only. */
  hairTypes: HairType[];
  hairConcerns: HairConcern[];
  activeIngredients: ActiveIngredient[];
}

/**
 * Beauty Profile Model
 */
export interface BeautyProfile {
  id: number;
  userId: number;
  /** Null when only the hair quiz has been saved. */
  skinType: SkinType | null;
  skinConcerns: SkinConcern[];
  /** Null until the hair quiz has been saved. Older APIs leave it out. */
  hairType?: HairType | null;
  hairConcerns?: HairConcern[];
  allergies: string;
  preferredIngredients: ActiveIngredient[];
  avoidedIngredients: ActiveIngredient[];
  createdAt: string;
  updatedAt: string;
}

/**
 * Beauty Profile Create Request.
 * A skin quiz sends the skin fields, a hair quiz the hair fields; at least one of skinTypeId and
 * hairTypeId is required. Only the groups sent are replaced, so a hair quiz keeps the saved skin
 * answers (and the other way round). Ingredients and allergies are replaced on every save.
 */
export interface CreateBeautyProfileRequest {
  skinTypeId?: number;
  skinConcernIds?: number[];
  hairTypeId?: number;
  hairConcernIds?: number[];
  allergies?: string;
  preferredIngredientIds?: number[];
  avoidedIngredientIds?: number[];
}

/**
 * Beauty Profile Update Request
 */
export type UpdateBeautyProfileRequest = Partial<CreateBeautyProfileRequest>;
