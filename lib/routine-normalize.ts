/**
 * Turns the routines API payload into typed models. Shared by the server fetchers and the
 * client service, so both read a routine the same way. Anything missing becomes a safe default:
 * a routine from a half-filled admin form must never crash a page.
 */
import { field, isRecord, records, text, textOrNull, type RawRecord } from '@/lib/api/raw';
import type {
  RoutineAttribute,
  RoutineDetail,
  RoutineFrequency,
  RoutinePeriod,
  RoutineStep,
  RoutineSummary,
} from '@/types/api/routine.types';
import type { NormalizedSeoFaq } from '@/types/api/seo-landing.types';
import type { Product } from '@/types/models/product';

const PERIODS: RoutinePeriod[] = ['am', 'pm', 'both'];
const FREQUENCIES: RoutineFrequency[] = ['daily', 'every_other_day', 'times_per_week', 'weekly', 'as_needed'];

function numberOrNull(value: unknown): number | null {
  const n = Number(value);
  return value !== null && value !== undefined && Number.isFinite(n) && n > 0 ? n : null;
}

function strings(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string' && item.trim() !== '').map((s) => s.trim())
    : [];
}

function faqs(value: unknown): NormalizedSeoFaq[] {
  return records(value)
    .map((item) => ({ question: text(item.question).trim(), answer: text(item.answer).trim() }))
    .filter((item) => item.question && item.answer);
}

function attributes(value: unknown): RoutineAttribute[] {
  return records(value).map((item) => ({
    id: Number(item.id),
    nameEn: text(field(item, 'nameEn')),
    nameAr: text(field(item, 'nameAr')),
    target: item.target === 'hair' ? 'hair' : 'skin',
  }));
}

export function normalizeRoutineSummary(raw: unknown): RoutineSummary | null {
  if (!isRecord(raw)) return null;
  const id = Number(raw.id);
  if (!Number.isFinite(id)) return null;

  return {
    id,
    nameEn: text(field(raw, 'nameEn')),
    nameAr: text(field(raw, 'nameAr')),
    slugEn: textOrNull(field(raw, 'slugEn')),
    slugAr: textOrNull(field(raw, 'slugAr')),
    target: raw.target === 'hair' ? 'hair' : 'skin',
    heroIntroEn: textOrNull(field(raw, 'heroIntroEn')),
    heroIntroAr: textOrNull(field(raw, 'heroIntroAr')),
    expectedResultsEn: textOrNull(field(raw, 'expectedResultsEn')),
    expectedResultsAr: textOrNull(field(raw, 'expectedResultsAr')),
    stepsCount: Number(field(raw, 'stepsCount') ?? 0),
    totalPrice: Number(field(raw, 'totalPrice') ?? 0),
    previewImages: strings(field(raw, 'previewImages')),
    skinTypes: attributes(field(raw, 'skinTypes')),
    skinConcerns: attributes(field(raw, 'skinConcerns')),
    isIndexable: field(raw, 'isIndexable') === true,
    updatedAt: textOrNull(field(raw, 'updatedAt')),
  };
}

function normalizeStep(raw: RawRecord): RoutineStep {
  const period = text(raw.period) as RoutinePeriod;
  const frequency = text(raw.frequency) as RoutineFrequency;

  return {
    position: Number(raw.position ?? 0),
    stepLabelEn: textOrNull(field(raw, 'stepLabelEn')),
    stepLabelAr: textOrNull(field(raw, 'stepLabelAr')),
    period: PERIODS.includes(period) ? period : 'both',
    frequency: FREQUENCIES.includes(frequency) ? frequency : 'daily',
    timesPerWeek: numberOrNull(field(raw, 'timesPerWeek')),
    amountEn: textOrNull(field(raw, 'amountEn')),
    amountAr: textOrNull(field(raw, 'amountAr')),
    instructionsEn: textOrNull(field(raw, 'instructionsEn')),
    instructionsAr: textOrNull(field(raw, 'instructionsAr')),
    waitMinutes: numberOrNull(field(raw, 'waitMinutes')),
    warningEn: textOrNull(field(raw, 'warningEn')),
    warningAr: textOrNull(field(raw, 'warningAr')),
    isOptional: field(raw, 'isOptional') === true,
    product: raw.product as Product,
  };
}

export function normalizeRoutineDetail(raw: unknown): RoutineDetail | null {
  const summary = normalizeRoutineSummary(raw);
  if (!summary || !isRecord(raw)) return null;

  return {
    ...summary,
    seoTitleEn: textOrNull(field(raw, 'seoTitleEn')),
    seoTitleAr: textOrNull(field(raw, 'seoTitleAr')),
    metaDescriptionEn: textOrNull(field(raw, 'metaDescriptionEn')),
    metaDescriptionAr: textOrNull(field(raw, 'metaDescriptionAr')),
    dosEn: strings(field(raw, 'dosEn')),
    dosAr: strings(field(raw, 'dosAr')),
    dontsEn: strings(field(raw, 'dontsEn')),
    dontsAr: strings(field(raw, 'dontsAr')),
    faqsEn: faqs(field(raw, 'faqsEn')),
    faqsAr: faqs(field(raw, 'faqsAr')),
    // A step without a product cannot be shown or bought.
    steps: records(raw.steps)
      .filter((step) => isRecord(step.product))
      .map(normalizeStep)
      .sort((a, b) => a.position - b.position),
  };
}
