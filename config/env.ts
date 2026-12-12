/**
 * Environment Configuration
 *
 * Lightweight typed environment variable validation without bundling Zod into client chunks.
 */

type AppEnv = 'development' | 'production' | 'staging';

const VALID_APP_ENVS: readonly AppEnv[] = ['development', 'production', 'staging'];

function parseApiBaseUrl(raw: string | undefined): string {
  const value = raw?.trim();
  if (!value) {
    throw new Error('Missing required environment variable: NEXT_PUBLIC_API_BASE_URL');
  }
  try {
    new URL(value);
  } catch {
    throw new Error(`Invalid URL in NEXT_PUBLIC_API_BASE_URL: "${value}"`);
  }
  return value;
}

function parsePositiveNumber(raw: string | undefined, fallback: number): number {
  if (raw === undefined || raw.trim() === '') return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`Invalid positive number in NEXT_PUBLIC_API_TIMEOUT: "${raw}"`);
  }
  return parsed;
}

function parseAppEnv(raw: string | undefined): AppEnv {
  if (!raw || raw.trim() === '') return 'development';
  if ((VALID_APP_ENVS as readonly string[]).includes(raw)) {
    return raw as AppEnv;
  }
  throw new Error(`Invalid NEXT_PUBLIC_APP_ENV "${raw}". Expected development | production | staging`);
}

export const env = {
  NEXT_PUBLIC_API_BASE_URL: parseApiBaseUrl(process.env.NEXT_PUBLIC_API_BASE_URL),
  NEXT_PUBLIC_API_TIMEOUT: parsePositiveNumber(process.env.NEXT_PUBLIC_API_TIMEOUT, 30000),
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME?.trim() || 'Safsafah',
  NEXT_PUBLIC_APP_ENV: parseAppEnv(process.env.NEXT_PUBLIC_APP_ENV),
  /** Google sign-in OAuth Web client ID. Optional: the Google button is hidden when it is empty. */
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() || '',
} as const;

/**
 * Utility to check if app is in development mode
 */
export const isDevelopment = env.NEXT_PUBLIC_APP_ENV === 'development';

/**
 * Utility to check if app is in production mode
 */
export const isProduction = env.NEXT_PUBLIC_APP_ENV === 'production';

/**
 * Utility to check if app is in staging mode
 */
export const isStaging = env.NEXT_PUBLIC_APP_ENV === 'staging';
