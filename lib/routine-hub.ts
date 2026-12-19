/**
 * Pure logic of the routines list page: reading its filters from the URL, building the filter
 * links, and narrowing the routines. No framework imports, so plain Node can test it.
 */
import type { RoutineAttribute, RoutineSummary } from '@/types/api/routine.types';

export interface RoutineHubFilters {
  target: 'skin' | 'hair' | null;
  typeId: number | null;
  concernId: number | null;
}

type RawParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

const positiveInt = (value: string | undefined): number | null => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
};

/** `?target=hair&type=3&concern=5`. Anything unrecognized is ignored. */
export function parseHubFilters(params: RawParams): RoutineHubFilters {
  const target = first(params.target);
  return {
    target: target === 'skin' || target === 'hair' ? target : null,
    typeId: positiveInt(first(params.type)),
    concernId: positiveInt(first(params.concern)),
  };
}

export function hasHubFilters(filters: RoutineHubFilters): boolean {
  return filters.target !== null || filters.typeId !== null || filters.concernId !== null;
}

/** The list's URL for a set of filters, with the empty ones left out. */
export function hubHref(locale: string, filters: RoutineHubFilters): string {
  const params = new URLSearchParams();
  if (filters.target) params.set('target', filters.target);
  if (filters.typeId) params.set('type', String(filters.typeId));
  if (filters.concernId) params.set('concern', String(filters.concernId));
  const query = params.toString();
  return `/${locale}/routines${query ? `?${query}` : ''}`;
}

/** Each type or concern once, in the order the routines first mention it. */
export function distinctAttributes(
  routines: RoutineSummary[],
  key: 'skinTypes' | 'skinConcerns',
): RoutineAttribute[] {
  const seen = new Map<number, RoutineAttribute>();
  for (const routine of routines) {
    for (const attribute of routine[key]) {
      if (!seen.has(attribute.id)) seen.set(attribute.id, attribute);
    }
  }
  return [...seen.values()];
}

/**
 * Routines for a type and a concern. A routine linked to no type suits every type; a concern
 * must be one the routine treats.
 */
export function filterRoutines(routines: RoutineSummary[], filters: RoutineHubFilters): RoutineSummary[] {
  return routines.filter((routine) => {
    const typeOk =
      filters.typeId === null ||
      routine.skinTypes.length === 0 ||
      routine.skinTypes.some((type) => type.id === filters.typeId);
    const concernOk =
      filters.concernId === null || routine.skinConcerns.some((concern) => concern.id === filters.concernId);
    return typeOk && concernOk;
  });
}
