/**
 * Authentication API Types
 *
 * Type definitions for authentication-related API requests and responses.
 */

import type { AddressResponse } from '../models/common';

/**
 * Login request payload
 * Supports login via email or mobile number
 */
export interface LoginRequest {
  email?: string;
  mobile?: string;
  password: string;
}

/**
 * User registration request payload
 */
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  passwordConfirmation: string;
  phone?: string;
}

/**
 * Authentication response from login/register
 * Matches the actual backend API response
 */
export interface AuthResponse {
  user: {
    id: number;
    name: string;
    email: string;
    mobile: string;
    points: number;
    addresses: AddressResponse[];
  };
  token: string;
}

/**
 * Google sign-in request payload: the ID token ("credential") from Google Identity Services
 */
export interface GoogleLoginRequest {
  credential: string;
}

/**
 * Google sign-in response: the login response, plus whether the account was just created.
 * A user created by Google sign-in has no mobile number yet.
 */
export interface GoogleAuthResponse extends Omit<AuthResponse, 'user'> {
  user: Omit<AuthResponse['user'], 'mobile'> & { mobile: string | null };
  is_new_user: boolean;
}

/**
 * Refresh token request payload
 */
export interface RefreshTokenRequest {
  refreshToken: string;
}

/**
 * Forgot password request payload
 */
export interface ForgotPasswordRequest {
  email?: string;
  mobile?: string;
  /** Language of the email and of the link inside it. */
  locale?: 'ar' | 'en';
}

/**
 * Reset password request payload
 */
export interface ResetPasswordRequest {
  token: string;
  email: string;
  password: string;
  password_confirmation: string;
}
