/**
 * Beauty Profile API Types
 *
 * API response types for beauty questionnaire endpoints.
 */

import type {
  BeautyQuestionnaireOptions,
  BeautyProfile,
  CreateBeautyProfileRequest,
  UpdateBeautyProfileRequest,
} from '../models/beauty-profile';

/**
 * Beauty Questionnaire Options API Response.
 * `skinTypes`/`skinConcerns` hold skin values only; `hairTypes`/`hairConcerns` are empty (or
 * missing, on an API from before the hair split) until hair values exist.
 */
export interface BeautyQuestionnaireResponse {
  status: 'success' | 'error';
  data: BeautyQuestionnaireOptions;
  message: string;
}

/**
 * Beauty Profile API Response. The profile carries `hairType`/`hairConcerns` alongside
 * `skinType`/`skinConcerns`.
 */
export interface BeautyProfileResponse {
  status: 'success' | 'error';
  beautyProfile: BeautyProfile;
  message: string;
}

/** What the skin quiz sends: the skin half of the profile, plus ingredients and allergies. */
export type SkinBeautyProfileRequest = Omit<CreateBeautyProfileRequest, 'hairTypeId' | 'hairConcernIds'> & {
  skinTypeId: number;
  skinConcernIds: number[];
};

/** What the hair quiz sends: the hair half of the profile, plus ingredients and allergies. */
export type HairBeautyProfileRequest = Omit<CreateBeautyProfileRequest, 'skinTypeId' | 'skinConcernIds'> & {
  hairTypeId: number;
  hairConcernIds: number[];
};

/**
 * Export request types for convenience
 */
export type { CreateBeautyProfileRequest, UpdateBeautyProfileRequest };
