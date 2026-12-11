import { logger } from '@/lib/logger';
import { useState, useEffect, useCallback } from 'react';
import { beautyProfileService } from '@/lib/api';
import type {
  BeautyQuestionnaireOptions,
  CreateBeautyProfileRequest,
} from '@/types/models/beauty-profile';

/**
 * The quiz's questions. When the server already fetched them (`initial`), they are used as is
 * with no spinner. Otherwise they are fetched here, and `retry` fetches again after a failure.
 */
export function useBeautyQuestionnaire(initial: BeautyQuestionnaireOptions | null = null) {
  const [data, setData] = useState<BeautyQuestionnaireOptions | null>(initial);
  const [loading, setLoading] = useState(initial === null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (data) return;
    let cancelled = false;

    beautyProfileService
      .getQuestionnaireOptions()
      .then((options) => {
        if (!cancelled) setData(options);
      })
      .catch((err: unknown) => {
        logger.error('Error fetching questionnaire options:', err);
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load questionnaire options');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // `data` is deliberately left out: a successful fetch sets it, which must not fetch again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const retry = useCallback(() => {
    setError(null);
    setLoading(true);
    setAttempt((n) => n + 1);
  }, []);

  return { data, loading, error, retry };
}

export function useBeautyProfileSubmit() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitProfile = useCallback(async (profileData: CreateBeautyProfileRequest) => {
    try {
      setLoading(true);
      setError(null);
      try {
        return await beautyProfileService.createBeautyProfile(profileData);
      } catch (err) {
        // Someone who already has a profile is retaking the quiz: update it instead.
        const status = (err as { statusCode?: number }).statusCode;
        if (status === 409 || status === 422) {
          return await beautyProfileService.updateBeautyProfile(profileData);
        }
        throw err;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save beauty profile');
      logger.error('Error submitting beauty profile:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => setError(null), []);

  return { submitProfile, loading, error, reset };
}
