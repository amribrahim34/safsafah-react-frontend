import { useCallback, useEffect, useState } from 'react';
import { productsService } from '@/lib/api';
import { logger } from '@/lib/logger';
import type { Product } from '@/types';
import type { QuizFormData } from '../_lib/quizState';

const PREVIEW_COUNT = 4;

export type QuizMatches =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; products: Product[]; total: number; recommended: boolean };

/**
 * A few products that fit the answers, for the results screen.
 * With a saved profile (`useRecommended`) the backend's Recommended ranking comes first, because
 * it also weighs ingredients and allergies. If that comes back empty, fall back to the plain
 * skin type and concern match, so the shopper is never left with an empty screen they did not cause.
 */
export function useQuizMatches(form: QuizFormData, useRecommended: boolean) {
  const [state, setState] = useState<QuizMatches>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const { skinTypeId, skinConcernIds } = form;
  const concernKey = skinConcernIds.join(',');

  useEffect(() => {
    if (skinTypeId === null) return;
    let cancelled = false;
    const base = {
      skinTypeIds: [skinTypeId],
      skinConcernIds: concernKey ? concernKey.split(',').map(Number) : [],
      limit: PREVIEW_COUNT,
    };

    (async () => {
      try {
        let recommended = useRecommended;
        let result = await productsService.getProducts(recommended ? { ...base, recommended: true } : base);
        if (recommended && result.total === 0) {
          recommended = false;
          result = await productsService.getProducts(base);
        }
        if (!cancelled) {
          setState({ status: 'ready', products: result.products, total: result.total, recommended });
        }
      } catch (err) {
        logger.error('Failed to load quiz matches:', err);
        if (!cancelled) setState({ status: 'error' });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [skinTypeId, concernKey, useRecommended, attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  return { matches: state, retry };
}
