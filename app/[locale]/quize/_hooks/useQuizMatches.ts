import { useCallback, useEffect, useState } from 'react';
import { productsService } from '@/lib/api';
import { logger } from '@/lib/logger';
import { ApiException } from '@/lib/api';
import { isTransientFailure } from '@/lib/api/retry';
import type { Product } from '@/types';
import { buildMatchFilters, type QuizFormData } from '../_lib/quizState';

const PREVIEW_COUNT = 4;

export type QuizMatches =
  | { status: 'loading' }
  /** `offline`: the network failed, as opposed to the server answering with an error. */
  | { status: 'error'; offline: boolean }
  | { status: 'ready'; products: Product[]; total: number; recommended: boolean };

/**
 * A few products that fit the answers, for the results screen.
 * With a saved profile (`useRecommended`) the backend's Recommended ranking comes first, because
 * it also weighs ingredients and allergies (and, with productType=hair, ranks by the saved hair
 * type). If that comes back empty, fall back to the plain type and concern match, so the shopper
 * is never left with an empty screen they did not cause.
 *
 * Skin answers look among skin products, hair answers among hair products. Hair type and concern
 * ids travel in the skinTypeIds / skinConcernIds params, since they share tables.
 */
export function useQuizMatches(form: QuizFormData, useRecommended: boolean, withProductType = true) {
  const [state, setState] = useState<QuizMatches>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const { productType, skinTypeIds, skinConcernIds } = buildMatchFilters(form, withProductType);
  const typeId = skinTypeIds[0] ?? null;
  const concernKey = skinConcernIds.join(',');

  useEffect(() => {
    if (typeId === null) return;
    let cancelled = false;
    const base = {
      ...(productType ? { productType } : {}),
      skinTypeIds: [typeId],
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
        if (!cancelled) {
          setState({ status: 'error', offline: err instanceof ApiException && isTransientFailure(err.statusCode) });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [productType, typeId, concernKey, useRecommended, attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  return { matches: state, retry };
}
