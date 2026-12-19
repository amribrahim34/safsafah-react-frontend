/**
 * Pure routine helpers: no framework imports, so plain Node can test them
 * (see tests/routines.test.mjs).
 */
import type { RoutineStep } from '@/types/api/routine.types';

type Locale = 'ar' | 'en';

/** The text in the page language, or the other language when that one is empty. */
export function pickText(
  en: string | null | undefined,
  ar: string | null | undefined,
  locale: Locale,
): string {
  const primary = (locale === 'ar' ? ar : en)?.trim();
  const secondary = (locale === 'ar' ? en : ar)?.trim();
  return primary || secondary || '';
}

/** The slug in the page language, or the other language, or an empty string. */
export function routineSlug(
  routine: { slugEn: string | null; slugAr: string | null },
  locale: Locale,
): string {
  return pickText(routine.slugEn, routine.slugAr, locale === 'ar' ? 'ar' : 'en');
}

export interface RoutineSchedule {
  /** Daily steps for the morning ("am" and "both"). */
  morning: RoutineStep[];
  /** Daily steps for the evening ("pm" and "both"). */
  evening: RoutineStep[];
  /** Everything that is not daily: weekly, a few times a week, every other day, as needed. */
  extras: RoutineStep[];
}

/**
 * Splits the steps into what to do every morning, every evening, and the occasional extras.
 * A step used morning and evening appears in both lists. Order inside a list is the order the
 * editor set.
 */
export function groupSteps(steps: RoutineStep[]): RoutineSchedule {
  const sorted = [...steps].sort((a, b) => a.position - b.position);

  return {
    morning: sorted.filter((s) => s.frequency === 'daily' && s.period !== 'pm'),
    evening: sorted.filter((s) => s.frequency === 'daily' && s.period !== 'am'),
    extras: sorted.filter((s) => s.frequency !== 'daily'),
  };
}

/** Each product once, in step order, even when a step repeats it for morning and evening. */
export function uniqueProductIds(steps: RoutineStep[]): number[] {
  const seen = new Set<number>();
  for (const step of steps) seen.add(step.product.id);
  return [...seen];
}

/** The same step list reduced to one step per distinct product, first use wins. */
export function uniqueProductSteps(steps: RoutineStep[]): RoutineStep[] {
  const seen = new Set<number>();
  return steps.filter((step) => {
    if (seen.has(step.product.id)) return false;
    seen.add(step.product.id);
    return true;
  });
}

/** What the routine costs today: each product once, at its sale price when it has one. */
export function routineTotal(steps: RoutineStep[]): number {
  return uniqueProductSteps(steps).reduce(
    (sum, step) => sum + Number(step.product.finalPrice ?? step.product.price ?? 0),
    0,
  );
}

type Translate = (key: string, options?: Record<string, unknown>) => string;

/**
 * "Every day", "3 times a week"... The translator gets `frequency.<kind>`, with `times` for the
 * number of times a week (not `count`, which would switch i18next to plural keys).
 */
export function frequencyLabel(
  step: Pick<RoutineStep, 'frequency' | 'timesPerWeek'>,
  t: Translate,
): string {
  if (step.frequency === 'times_per_week' && step.timesPerWeek) {
    return t('frequency.times_per_week', { times: step.timesPerWeek });
  }
  // A "times a week" step with no number is shown as a plain weekly step.
  const kind = step.frequency === 'times_per_week' ? 'weekly' : step.frequency;
  return t(`frequency.${kind}`);
}

/** True unless the product is flagged out of stock or has a stock count of zero or less. */
export function isProductAvailable(product: RoutineStep['product']): boolean {
  if (product.inStock === false) return false;
  if (typeof product.stock === 'number' && product.stock <= 0) return false;
  return true;
}

/**
 * What "add the whole routine" puts in the cart: one of each distinct product that can be
 * bought, and the ids of the ones left out because they are out of stock.
 */
export function purchasableProducts(steps: RoutineStep[]): {
  buy: RoutineStep['product'][];
  skipped: RoutineStep['product'][];
} {
  const buy: RoutineStep['product'][] = [];
  const skipped: RoutineStep['product'][] = [];
  for (const step of uniqueProductSteps(steps)) {
    (isProductAvailable(step.product) ? buy : skipped).push(step.product);
  }
  return { buy, skipped };
}
