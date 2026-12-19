/**
 * Routines Service
 *
 * Client-side reads of routines, for places that depend on what the shopper just did
 * (the quiz results). Pages render routines on the server instead.
 */

import { get } from '../client';
import { normalizeRoutineSummary } from '@/lib/routine-normalize';
import type { RoutineListFilters, RoutineSummary } from '@/types/api/routine.types';

export const routinesService = {
  /**
   * Fetches active routines that fit the given types and concerns, best match first.
   * @param filters - Skin or hair type and concern ids, an optional target and a limit
   * @returns Routine cards, without their steps
   */
  async getRoutines(filters: RoutineListFilters = {}): Promise<RoutineSummary[]> {
    const response = await get<unknown[]>('/routines', {
      skinTypeIds: filters.skinTypeIds,
      skinConcernIds: filters.skinConcernIds,
      target: filters.target,
      limit: filters.limit,
    });
    const list = Array.isArray(response.data) ? response.data : [];
    return list.map(normalizeRoutineSummary).filter((item): item is RoutineSummary => item !== null);
  },
};
