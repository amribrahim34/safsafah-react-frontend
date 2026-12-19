import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import Breadcrumbs, { type BreadcrumbItem } from '@/components/ui/Breadcrumbs';
import FloatingCart from '@/components/appchrome/FloatingCart';
import { BRAND } from '@/content/brand';
import { getFixedT } from '@/lib/i18n-helpers';
import { dirFor } from '@/lib/locale-codes';
import { distinctAttributes, hasHubFilters, hubHref, type RoutineHubFilters } from '@/lib/routine-hub';
import { pickText, routineSlug } from '@/lib/routines';
import type { SiteSettings } from '@/lib/api/services/settings.service';
import type { RoutineSummary } from '@/types/api/routine.types';
import { buildSeoLandingHubJsonLd } from '@/app/[locale]/_lib/buildSeoLandingJsonLd';
import RoutineCard from './RoutineCard';

interface RoutineHubViewProps {
  /** Every routine for the chosen skin or hair target, before the type and concern filters. */
  routines: RoutineSummary[];
  /** The routines left after the type and concern filters. */
  visible: RoutineSummary[];
  filters: RoutineHubFilters;
  locale: 'ar' | 'en';
  settings: SiteSettings;
}

const chipBase =
  'inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007F75]';
const chipOn = 'border-[#007F75] bg-[#007F75] text-white';
const chipOff = 'border-[#288880]/30 bg-white text-[#007F75] hover:bg-[#007F75]/5';

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} aria-current={active ? 'true' : undefined} className={`${chipBase} ${active ? chipOn : chipOff}`}>
      {children}
    </Link>
  );
}

/** The routines list: a filter by skin or hair, type and concern, then a card for each routine. */
export default function RoutineHubView({ routines, visible, filters, locale, settings }: RoutineHubViewProps) {
  const isAr = locale === 'ar';
  const t = getFixedT(locale, 'routines');
  const types = distinctAttributes(routines, 'skinTypes');
  const concerns = distinctAttributes(routines, 'skinConcerns');
  const filtered = hasHubFilters(filters);

  const breadcrumbs: BreadcrumbItem[] = [
    { label: t('hub.home'), href: `/${locale}` },
    { label: t('hub.heading') },
  ];

  const jsonLd = buildSeoLandingHubJsonLd({
    name: t('hub.heading'),
    description: t('hub.intro'),
    locale,
    routePath: '/routines',
    breadcrumbs,
    items: visible
      .filter((routine) => routineSlug(routine, locale))
      .map((routine) => ({
        name: pickText(routine.nameEn, routine.nameAr, locale),
        href: `/${locale}/routine/${routineSlug(routine, locale)}`,
      })),
    settings,
  });

  return (
    <main className="min-h-screen bg-white text-[#2C2C2C]" dir={dirFor(isAr)}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <Breadcrumbs items={breadcrumbs} locale={locale} ariaLabel={t('hub.breadcrumb')} />

      <div className="mx-auto max-w-7xl px-4 pb-14 pt-4 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-[#288880]/15 bg-[#FAF7F2] px-4 py-5 sm:px-6">
          <h1 className="text-2xl font-extrabold leading-snug sm:text-3xl">{t('hub.heading')}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#2C2C2C]/80 sm:text-base">{t('hub.intro')}</p>
        </header>

        <nav className="mt-6 space-y-4" aria-label={t('hub.filterTarget')}>
          <div className="flex flex-wrap gap-2">
            <Chip href={hubHref(locale, { target: null, typeId: null, concernId: null })} active={filters.target === null}>
              {t('hub.all')}
            </Chip>
            <Chip href={hubHref(locale, { target: 'skin', typeId: null, concernId: null })} active={filters.target === 'skin'}>
              {t('hub.skin')}
            </Chip>
            <Chip href={hubHref(locale, { target: 'hair', typeId: null, concernId: null })} active={filters.target === 'hair'}>
              {t('hub.hair')}
            </Chip>
          </div>

          {types.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-bold text-[#2C2C2C]/60">{t('hub.filterType')}</p>
              <div className="flex flex-wrap gap-2">
                <Chip href={hubHref(locale, { ...filters, typeId: null })} active={filters.typeId === null}>
                  {t('hub.anyType')}
                </Chip>
                {types.map((type) => (
                  <Chip key={type.id} href={hubHref(locale, { ...filters, typeId: type.id })} active={filters.typeId === type.id}>
                    {pickText(type.nameEn, type.nameAr, locale)}
                  </Chip>
                ))}
              </div>
            </div>
          )}

          {concerns.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-bold text-[#2C2C2C]/60">{t('hub.filterConcern')}</p>
              <div className="flex flex-wrap gap-2">
                <Chip href={hubHref(locale, { ...filters, concernId: null })} active={filters.concernId === null}>
                  {t('hub.anyConcern')}
                </Chip>
                {concerns.map((concern) => (
                  <Chip key={concern.id} href={hubHref(locale, { ...filters, concernId: concern.id })} active={filters.concernId === concern.id}>
                    {pickText(concern.nameEn, concern.nameAr, locale)}
                  </Chip>
                ))}
              </div>
            </div>
          )}
        </nav>

        {visible.length > 0 ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((routine) => (
              <RoutineCard key={routine.id} routine={routine} locale={locale} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-neutral-300 p-8 text-center">
            <p className="font-bold">{filtered ? t('hub.noResults') : t('hub.noResultsEmpty')}</p>
            {filtered && (
              <Link
                href={hubHref(locale, { target: null, typeId: null, concernId: null })}
                className="mt-3 inline-flex min-h-11 items-center rounded-xl border-2 border-[#007F75] px-5 text-sm font-bold text-[#007F75] hover:bg-[#007F75]/5"
              >
                {t('hub.clearFilters')}
              </Link>
            )}
          </div>
        )}

        <aside className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#288880]/20 bg-[#FAF7F2] p-5">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#007F75]" aria-hidden="true" />
            <div>
              <p className="font-extrabold">{t('hub.quizTitle')}</p>
              <p className="mt-0.5 text-sm text-[#2C2C2C]/75">{t('hub.quizDescription')}</p>
            </div>
          </div>
          <Link
            href={`/${locale}/skin-quiz`}
            className="inline-flex min-h-11 items-center rounded-xl bg-[#007F75] px-5 text-sm font-bold text-white hover:bg-[#288880]"
          >
            {t('hub.quizCta')}
          </Link>
        </aside>
      </div>

      <FloatingCart brand={BRAND} />
    </main>
  );
}
