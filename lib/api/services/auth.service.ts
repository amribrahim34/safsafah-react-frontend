/**
 * Authentication Service
 *
 * Handles all authentication-related API calls including login, registration,
 * password reset, and token management.
 */

import { logger } from '@/lib/logger';
import { apiClient, post } from '../client';
import { tokenManager } from '../client';
import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  GoogleLoginRequest,
  GoogleAuthResponse,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ApiResponse,
} from '@/types';

export const authService = {
  /**
   * Authenticates a user with email and password
   * @param credentials - User email and password
   * @returns Authentication response with user data and token
   * @note Token storage is handled by Redux slice
   * @note Backend returns AuthResponse directly (not wrapped in ApiResponse)
   */
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', credentials);
    return data;
  },

  /**
   * Registers a new user account
   * @param userData - User registration information
   * @returns Authentication response with user data and token
   * @note Token storage is handled by Redux slice
   * @note Backend returns AuthResponse directly (not wrapped in ApiResponse)
   */
  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/register', userData);
    return data;
  },

  /**
   * Signs in (or signs up) with a Google ID token from Google Identity Services
   * @param payload - The Google credential (ID token)
   * @returns Authentication response, plus is_new_user
   * @note Token storage is handled by Redux slice
   */
  async loginWithGoogle(payload: GoogleLoginRequest): Promise<GoogleAuthResponse> {
    const { data } = await apiClient.post<GoogleAuthResponse>('/auth/google', payload);
    return data;
  },

  /**
   * Logs out the current user
   * Clears tokens and optionally notifies the backend
   */
  async logout(): Promise<void> {
    try {
      // Optionally call logout endpoint to invalidate token on server
      await post('/auth/logout');
    } catch (error) {
      // Continue with logout even if API call fails
      logger.error('Logout API call failed:', error);
    } finally {
      // Always clear local tokens
      tokenManager.clearTokens();
    }
  },


  /**
   * Initiates password reset process
   * @param email - User's email address
   * @returns Success message
   */
  async forgotPassword(data: ForgotPasswordRequest): Promise<ApiResponse<void>> {
    return await post<void, ForgotPasswordRequest>('/auth/forgot-password', data);
  },

  /**
   * Resets user password with reset token
   * @param data - Reset token and new password
   * @returns Success message
   */
  async resetPassword(data: ResetPasswordRequest): Promise<ApiResponse<void>> {
    return await post<void, ResetPasswordRequest>('/auth/reset-password', data);
  },

  /**
   * Verifies if user is authenticated
   * @returns True if user has a valid token
   */
  isAuthenticated(): boolean {
    return !!tokenManager.getToken();
  },

  /**
   * Gets the current authentication token
   * @returns The auth token or null
   */
  getToken(): string | null {
    return tokenManager.getToken();
  },
};
