/**
 * Beauty Profile Service
 *
 * Handles all beauty profile and questionnaire-related API calls.
 */

import { get, post, put } from '../client';
import type {
  BeautyQuestionnaireResponse,
  BeautyProfileResponse,
  CreateBeautyProfileRequest,
  UpdateBeautyProfileRequest,
} from '@/types/api/beauty-profile.types';
import type {
  BeautyQuestionnaireOptions,
  BeautyProfile,
} from '@/types/models/beauty-profile';

function unwrapBeautyProfile(response: unknown): BeautyProfile | null {
  if (!response || typeof response !== 'object') {
    return null;
  }

  const record = response as Record<string, unknown>;
  if ('beautyProfile' in record) {
    return (record.beautyProfile as BeautyProfile | null) ?? null;
  }

  if ('data' in record) {
    return (record.data as BeautyProfile | null) ?? null;
  }

  return response as BeautyProfile;
}

export const beautyProfileService = {
  /**
   * Fetches beauty questionnaire options
   * Returns all available skin types and concerns, hair types and concerns, and ingredients
   * @returns Beauty questionnaire options
   */
  async getQuestionnaireOptions(): Promise<BeautyQuestionnaireOptions> {
    const response = await get<BeautyQuestionnaireResponse>('/beauty-questionnaire');

    // Handle different response structures: wrapped in `data`, or returned directly
    const options = (
      'data' in response && response.data
        ? (response as unknown as { data: Partial<BeautyQuestionnaireOptions> }).data
        : (response as unknown as Partial<BeautyQuestionnaireOptions>)
    ) ?? {};

    // Hair lists are missing on an API from before the hair split: the quiz then offers skin only.
    return {
      skinTypes: Array.isArray(options.skinTypes) ? options.skinTypes : [],
      skinConcerns: Array.isArray(options.skinConcerns) ? options.skinConcerns : [],
      hairTypes: Array.isArray(options.hairTypes) ? options.hairTypes : [],
      hairConcerns: Array.isArray(options.hairConcerns) ? options.hairConcerns : [],
      activeIngredients: Array.isArray(options.activeIngredients) ? options.activeIngredients : [],
    };
  },

  /**
   * Creates a new beauty profile
   * @param profileData - Beauty profile data
   * @returns Created beauty profile
   */
  async createBeautyProfile(
    profileData: CreateBeautyProfileRequest
  ): Promise<BeautyProfile> {
    const response = await post<BeautyProfileResponse>('/beauty-profile', profileData);
    return unwrapBeautyProfile(response) as BeautyProfile;
  },

  /**
   * Fetches the user's current beauty profile
   * @returns User's beauty profile, or null if not yet created
   */
  async getBeautyProfile(): Promise<BeautyProfile | null> {
    const response = await get<BeautyProfileResponse | null>('/beauty-profile');
    return unwrapBeautyProfile(response);
  },

  /**
   * Updates the user's beauty profile
   * @param profileData - Updated profile data
   * @returns Updated beauty profile
   */
  async updateBeautyProfile(
    profileData: UpdateBeautyProfileRequest
  ): Promise<BeautyProfile> {
    const response = await put<BeautyProfileResponse>('/beauty-profile', profileData);
    return unwrapBeautyProfile(response) as BeautyProfile;
  },
};
