/**
 * Collaborator Service
 *
 * The collaboration (affiliate) program: applying, the collaborator's own profile and
 * earnings, and the orders their promo code brought in.
 */

import { apiClient } from '../client';
import type {
  Collaborator,
  CollaboratorApplication,
  CollaboratorCommission,
  CollaboratorPayout,
  CollaboratorProfileResponse,
  CollaboratorProfileUpdate,
  CommissionQuery,
  Paginated,
} from '@/types/models/collaborator';

export const collaboratorService = {
  /** `data` is null when the signed-in user has not applied. `month` is "YYYY-MM". */
  async getProfile(month?: string): Promise<CollaboratorProfileResponse> {
    const response = await apiClient.get<CollaboratorProfileResponse>('/collaborator', {
      params: month ? { month } : undefined,
    });
    return response.data;
  },

  async apply(data: CollaboratorApplication): Promise<Collaborator> {
    const response = await apiClient.post<{ data: Collaborator }>('/collaborator/apply', data);
    return response.data.data;
  },

  async updateProfile(data: CollaboratorProfileUpdate): Promise<Collaborator> {
    const response = await apiClient.put<{ data: Collaborator }>('/collaborator', data);
    return response.data.data;
  },

  async getCommissions(query: CommissionQuery = {}): Promise<Paginated<CollaboratorCommission>> {
    const { delivered, ...rest } = query;
    const response = await apiClient.get<Paginated<CollaboratorCommission>>('/collaborator/commissions', {
      params: { ...rest, ...(delivered ? { delivered: 1 } : {}) },
    });
    return response.data;
  },

  async getPayouts(page = 1): Promise<Paginated<CollaboratorPayout>> {
    const response = await apiClient.get<Paginated<CollaboratorPayout>>('/collaborator/payouts', {
      params: { page },
    });
    return response.data;
  },
};
