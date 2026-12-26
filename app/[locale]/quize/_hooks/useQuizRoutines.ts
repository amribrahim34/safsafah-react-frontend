import { useCallback, useEffect, useState } from 'react';
import { ApiException, routinesService } from '@/lib/api';
import { isTransientFailure } from '@/lib/api/retry';
import { logger } from '@/lib/logger';
import type { RoutineSummary } from '@/types/api/routine.types';
import { activeBranch, selectedConcernIds, selectedTypeId, type QuizFormData } from '../_lib/quizState';

const MATCH_COUNT = 3;

export type QuizRoutines =
  | { status: 'loading'; retrying: boolean }
  | { status: 'error'; offline: boolean }
  | { status: 'ready'; routines: RoutineSummary[] };

/** Routines that fit the quiz answers. Fetched apart from the products, so each can fail and be retried alone. */
export function useQuizRoutines(form: QuizFormData) {
  const [state, setState] = useState<QuizRoutines>({ status: 'loading', retrying: false });
  const [attempt, setAttempt] = useState(0);
  const typeId = selectedTypeId(form);
  const target = activeBranch(form);
  const concernKey = selectedConcernIds(form).join(',');

  useEffect(() => {
    if (typeId === null) return;
    let cancelled = false;

    routinesService
      .getRoutines({
        skinTypeIds: [typeId],
        skinConcernIds: concernKey ? concernKey.split(',').map(Number) : [],
        target,
        limit: MATCH_COUNT,
      })
      .then((list) => {
        if (!cancelled) setState({ status: 'ready', routines: list.filter((routine) => routine.stepsCount > 0) });
      })
      .catch((err) => {
        logger.error('Failed to load quiz routines:', err);
        if (!cancelled) {
          setState({ status: 'error', offline: err instanceof ApiException && isTransientFailure(err.statusCode) });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [typeId, concernKey, target, attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading', retrying: true });
    setAttempt((n) => n + 1);
  }, []);

  return { routines: state, retry };
}
