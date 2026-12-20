/**
 * Users Service
 *
 * Handles all user-related API calls including profile management,
 * address management, and user preferences.
 */

import { get, post, put, patch, del, apiClient } from '../client';
import type { ApiUserProfile } from '@/types/models/user';
import type {
  User,
  AddressResponse,
  ApiResponse,
  UpdateProfileRequest,
  ChangePasswordRequest,
  NotificationPreferences,
} from '@/types';

/** What the address form sends. Only the details are required. */
export interface AddressInput {
  name?: string | null;
  details: string;
  notes?: string | null;
}

export const usersService = {
  /**
   * Fetches the current user's profile
   * @returns User profile data
   */
  async getProfile(): Promise<User> {
    const response = await get<User>('/users/me');
    return response.data;
  },

  /**
   * Fetches the current user's profile from /profile endpoint
   * @returns User profile data
   */
  async getProfileMe(): Promise<ApiUserProfile> {
    const response = await apiClient.get<{ data?: ApiUserProfile } & ApiUserProfile>('/profile');
    // Backend UserResource wraps the user object in { data: ... }
    return response.data?.data ?? response.data;
  },

  /**
   * Updates the current user's profile
   * @param profileData - Profile update data
   * @returns Updated user profile
   */
  async updateProfile(profileData: UpdateProfileRequest): Promise<User> {
    const response = await patch<User, UpdateProfileRequest>('/users/me', profileData);
    return response.data;
  },

  /**
   * Changes user password
   * @param passwordData - Current and new password
   * @returns Success response
   */
  async changePassword(passwordData: ChangePasswordRequest): Promise<ApiResponse<void>> {
    return await post<void, ChangePasswordRequest>('/users/me/change-password', passwordData);
  },

  /**
   * Fetches user's saved addresses
   * @returns List of addresses
   */
  async getAddresses(): Promise<AddressResponse[]> {
    const response = await get<AddressResponse[]>('/profile/addresses');
    // The backend wraps the list as { data: [...] } (an API resource collection).
    return Array.isArray(response) ? response : (response?.data ?? []);
  },

  /**
   * Saves a new address
   * @param address - Address data
   * @returns Created address
   */
  async addAddress(address: AddressInput): Promise<AddressResponse> {
    const response = await post<AddressResponse, AddressInput>('/profile/addresses', address);
    return response.data;
  },

  /**
   * Updates an existing address
   * @param addressId - The address ID
   * @param address - Fields to change
   * @returns Updated address
   */
  async updateAddress(addressId: number, address: Partial<AddressInput>): Promise<AddressResponse> {
    const response = await put<AddressResponse, Partial<AddressInput>>(`/profile/addresses/${addressId}`, address);
    return response.data;
  },

  /**
   * Deletes an address
   * @param addressId - The address ID to delete
   */
  async deleteAddress(addressId: number): Promise<void> {
    await del<void>(`/profile/addresses/${addressId}`);
  },

  /**
   * Uploads user avatar
   * @param file - Avatar image file
   * @returns Updated user with new avatar URL
   */
  async uploadAvatar(file: File): Promise<User> {
    const formData = new FormData();
    formData.append('avatar', file);

    const response = await post<User>('/users/me/avatar', formData);
    return response.data;
  },

  /**
   * Deletes user avatar
   * @returns Updated user without avatar
   */
  async deleteAvatar(): Promise<User> {
    const response = await del<User>('/users/me/avatar');
    return response.data;
  },

  /**
   * Updates user notification preferences
   * @param preferences - Notification preferences
   * @returns Success response
   */
  async updateNotificationPreferences(
    preferences: NotificationPreferences
  ): Promise<ApiResponse<void>> {
    return await patch<void>('/users/me/preferences/notifications', preferences);
  },

  /**
   * Deactivates user account
   * @param reason - Reason for deactivation
   * @returns Success response
   */
  async deactivateAccount(reason?: string): Promise<ApiResponse<void>> {
    return await post<void>('/users/me/deactivate', { reason });
  },
};
