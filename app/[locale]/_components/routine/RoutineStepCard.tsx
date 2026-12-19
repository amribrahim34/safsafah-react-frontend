import { AlertTriangle, CalendarDays, Droplets, Moon, Sun, SunMoon, Timer } from 'lucide-react';
import ProductCard from '@/components/products/ProductCard';
import { toProductCardProps } from '@/components/products/toProductCardProps';
import { BRAND } from '@/content/brand';
import { getFixedT } from '@/lib/i18n-helpers';
import { frequencyLabel, pickText } from '@/lib/routines';
import type { RoutineStep } from '@/types/api/routine.types';

interface RoutineStepCardProps {
  step: RoutineStep;
  /** The number shown on the step: its place in the list it is in. */
  number: number;
  locale: 'ar' | 'en';
  /** Extras are not daily, so they say when and how often; daily steps leave that to their tab. */
  showSchedule: boolean;
  isLast: boolean;
}

const PERIOD_ICON = { am: Sun, pm: Moon, both: SunMoon } as const;

const chipClass =
  'inline-flex items-center gap-1.5 rounded-full bg-[#007F75]/10 px-3 py-1 text-xs font-semibold text-[#007F75]';

/** One step of a routine: what it is, the product to buy, and exactly how to use it. */
export default function RoutineStepCard({ step, number, locale, showSchedule, isLast }: RoutineStepCardProps) {
  const t = getFixedT(locale, 'routines');
  const label = pickText(step.stepLabelEn, step.stepLabelAr, locale);
  const amount = pickText(step.amountEn, step.amountAr, locale);
  const instructions = pickText(step.instructionsEn, step.instructionsAr, locale);
  const warning = pickText(step.warningEn, step.warningAr, locale);
  const PeriodIcon = PERIOD_ICON[step.period];

  return (
    <li className="relative flex gap-3 sm:gap-4">
      {/* Number and the line down to the next step */}
      <div className="flex flex-col items-center">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#007F75] text-sm font-extrabold text-white"
          aria-hidden="true"
        >
          {number}
        </span>
        {!isLast && <span className="mt-1 w-px flex-1 bg-[#8DA78A]/50" aria-hidden="true" />}
      </div>

      <div className={`min-w-0 flex-1 ${isLast ? '' : 'pb-6'}`}>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-extrabold text-[#2C2C2C] sm:text-lg">
            <span className="sr-only">{t('step.number', { number })}: </span>
            {label || t('step.number', { number })}
          </h3>
          {step.isOptional && (
            <span className="rounded-full border border-[#8DA78A] px-2.5 py-0.5 text-[11px] font-bold text-[#4d6b4a]">
              {t('step.optional')}
            </span>
          )}
        </div>

        <div className="mt-3 grid gap-4 rounded-2xl border border-[#288880]/15 bg-white p-3 sm:grid-cols-[13rem_1fr] sm:p-4">
          <div className="mx-auto w-full max-w-[13rem] sm:mx-0">
            <ProductCard {...toProductCardProps(step.product)} brand={BRAND} />
          </div>

          <div className="min-w-0 space-y-3">
            <ul className="flex flex-wrap gap-2">
              {showSchedule && (
                <>
                  <li className={chipClass}>
                    <PeriodIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    {t(`period.${step.period}`)}
                  </li>
                  <li className={chipClass}>
                    <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                    {frequencyLabel(step, t)}
                  </li>
                </>
              )}
              {amount && (
                <li className={chipClass}>
                  <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('step.amount', { amount })}
                </li>
              )}
              {step.waitMinutes && (
                <li className={chipClass}>
                  <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('step.wait', { minutes: step.waitMinutes })}
                </li>
              )}
            </ul>

            {instructions && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[#2C2C2C]/60">{t('step.howTo')}</p>
                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[#2C2C2C]/90">{instructions}</p>
              </div>
            )}

            {warning && (
              <div
                role="note"
                className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm leading-relaxed text-amber-900"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>
                  <span className="font-bold">{t('step.careful')}: </span>
                  {warning}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}
