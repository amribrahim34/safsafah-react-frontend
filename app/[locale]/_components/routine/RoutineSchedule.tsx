'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { CalendarDays, Moon, Sun } from 'lucide-react';
import { getFixedT } from '@/lib/i18n-helpers';
import { groupSteps } from '@/lib/routines';
import type { RoutineStep } from '@/types/api/routine.types';
import RoutineStepCard from './RoutineStepCard';

type GroupId = 'morning' | 'evening' | 'extras';

interface RoutineScheduleProps {
  steps: RoutineStep[];
  locale: 'ar' | 'en';
}

const ICONS = { morning: Sun, evening: Moon, extras: CalendarDays } as const;

/**
 * The routine as the shopper lives it: what to do in the morning, in the evening, and the
 * extras that are not daily. Every group is in the page HTML (the others are only hidden), so
 * search engines read the whole routine, not just the first tab.
 */
export default function RoutineSchedule({ steps, locale }: RoutineScheduleProps) {
  const t = getFixedT(locale, 'routines');
  const groups = groupSteps(steps);
  const baseId = useId();
  const tabRefs = useRef<Partial<Record<GroupId, HTMLButtonElement | null>>>({});

  const available = (['morning', 'evening', 'extras'] as const).filter((id) => groups[id].length > 0);
  const [active, setActive] = useState<GroupId | null>(null);
  const current: GroupId = active && available.includes(active) ? active : available[0];

  if (available.length === 0) return null;

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    // In right-to-left pages the arrows point the other way.
    const direction = locale === 'ar' ? -step : step;
    const next = available[(index + direction + available.length) % available.length];
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section aria-labelledby={`${baseId}-title`} className="mt-8">
      <h2 id={`${baseId}-title`} className="text-xl font-extrabold text-[#2C2C2C] sm:text-2xl">
        {t('schedule.title')}
      </h2>

      {available.length > 1 && (
        <div
          role="tablist"
          aria-label={t('schedule.tabs')}
          className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {available.map((id, index) => {
            const Icon = ICONS[id];
            const selected = id === current;
            return (
              <button
                key={id}
                ref={(node) => {
                  tabRefs.current[id] = node;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${id}`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel-${id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(id)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007F75] ${
                  selected
                    ? 'border-[#007F75] bg-[#007F75] text-white'
                    : 'border-[#288880]/30 bg-white text-[#007F75] hover:bg-[#007F75]/5'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {t(`schedule.${id}`)}
                <span className={`text-xs ${selected ? 'text-white/80' : 'text-[#007F75]/70'}`}>
                  {groups[id].length}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {available.map((id) => (
        <div
          key={id}
          role={available.length > 1 ? 'tabpanel' : undefined}
          id={`${baseId}-panel-${id}`}
          aria-labelledby={available.length > 1 ? `${baseId}-tab-${id}` : undefined}
          hidden={id !== current}
          className="mt-5"
        >
          <p className="mb-4 text-sm font-semibold text-[#2C2C2C]/70">{t(`schedule.${id}Hint`)}</p>
          <ol className="list-none">
            {groups[id].map((step, index) => (
              <RoutineStepCard
                key={`${id}-${step.position}-${step.product.id}`}
                step={step}
                number={index + 1}
                locale={locale}
                showSchedule={id === 'extras'}
                isLast={index === groups[id].length - 1}
              />
            ))}
          </ol>
        </div>
      ))}
    </section>
  );
}
