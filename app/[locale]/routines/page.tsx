import type { Metadata } from 'next';
import { getRoutinesListServer, getSettingsServer } from '@/lib/api/server';
import { buildRoutinesHubMetadata } from '@/app/[locale]/_lib/routineMetadata';
import RoutineHubView from '@/app/[locale]/_components/routine/RoutineHubView';
import { filterRoutines, hasHubFilters, parseHubFilters } from '@/lib/routine-hub';

const HUB_LIMIT = 50;

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const filters = parseHubFilters(await searchParams);

  // Only the plain list is indexed, and only when there is a routine worth indexing.
  const res = await getRoutinesListServer({ limit: HUB_LIMIT });
  const hasIndexable = res.status === 'ok' && res.data.some((routine) => routine.isIndexable);

  return buildRoutinesHubMetadata({ locale, indexable: hasIndexable && !hasHubFilters(filters) });
}

export default async function RoutinesHubPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const lang: 'ar' | 'en' = locale === 'en' ? 'en' : 'ar';
  const filters = parseHubFilters(await searchParams);

  const [listResult, settings] = await Promise.all([
    getRoutinesListServer({ target: filters.target ?? undefined, limit: HUB_LIMIT }),
    getSettingsServer(),
  ]);

  // A failing routines API shows the empty state instead of an error page: the list is linked from
  // the footer, and it must not break while the backend catches up.
  const routines = listResult.status === 'ok' ? listResult.data.filter((r) => r.stepsCount > 0) : [];

  return (
    <RoutineHubView
      routines={routines}
      visible={filterRoutines(routines, filters)}
      filters={filters}
      locale={lang}
      settings={settings}
    />
  );
}
