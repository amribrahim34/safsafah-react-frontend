import { env } from '@/config';
import type { BeautyQuestionnaireOptions } from '@/types/models/beauty-profile';

/**
 * The quiz's questions (skin types and concerns, hair types and concerns, active ingredients) on
 * the server, cached for an hour. They are the same for everyone, so the page can ship with them instead of showing a
 * spinner and fetching in the browser. Returns null when the API is down: the quiz then falls
 * back to fetching in the browser, where it can show a retry button.
 */
export async function getBeautyQuestionnaireServer(): Promise<BeautyQuestionnaireOptions | null> {
  try {
    const response = await fetch(`${env.NEXT_PUBLIC_API_BASE_URL}/beauty-questionnaire`, {
      next: { revalidate: 3600, tags: ['beauty-questionnaire'] },
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(env.NEXT_PUBLIC_API_TIMEOUT),
    });
    if (!response.ok) return null;

    const json = await response.json();
    const data = (json?.data ?? json) as Partial<BeautyQuestionnaireOptions> | null;
    if (!data || !Array.isArray(data.skinTypes) || !Array.isArray(data.skinConcerns)) return null;

    return {
      skinTypes: data.skinTypes,
      skinConcerns: data.skinConcerns,
      // Missing on an API from before the hair split: the quiz then offers skin only.
      hairTypes: Array.isArray(data.hairTypes) ? data.hairTypes : [],
      hairConcerns: Array.isArray(data.hairConcerns) ? data.hairConcerns : [],
      activeIngredients: Array.isArray(data.activeIngredients) ? data.activeIngredients : [],
    };
  } catch {
    return null;
  }
}
