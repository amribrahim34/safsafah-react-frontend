import { Layers, Sparkles, Tag, Timer } from 'lucide-react';
import Breadcrumbs, { type BreadcrumbItem } from '@/components/ui/Breadcrumbs';
import FloatingCart from '@/components/appchrome/FloatingCart';
import ShareButtons from '@/components/share/ShareButtons';
import { BRAND } from '@/content/brand';
import { stripHtmlAndDecodeEntities } from '@/lib/seo';
import { formatEgp } from '@/lib/format-price';
import { getFixedT } from '@/lib/i18n-helpers';
import { dirFor } from '@/lib/locale-codes';
import { pickText, routineTotal, uniqueProductSteps } from '@/lib/routines';
import type { SiteSettings } from '@/lib/api/services/settings.service';
import type { RoutineDetail } from '@/types/api/routine.types';
import { buildSeoLandingJsonLd } from '@/app/[locale]/_lib/buildSeoLandingJsonLd';
import SeoLandingFaq from '@/app/[locale]/_components/seo-landing/SeoLandingFaq';
import AddRoutineToCartButton from './AddRoutineToCartButton';
import RoutineDosDonts from './RoutineDosDonts';
import RoutineSchedule from './RoutineSchedule';
import { localizedName } from '@/lib/localized-name';

interface RoutinePageViewProps {
  routine: RoutineDetail;
  locale: 'ar' | 'en';
  canonicalSlug: string;
  settings: SiteSettings;
}

/** A routine's page: what it is for, the steps by time of day, how to use each one, and one button to buy it all. */
export default function RoutinePageView({ routine, locale, canonicalSlug, settings }: RoutinePageViewProps) {
  const isAr = locale === 'ar';
  const t = getFixedT(locale, 'routines');
  const name = localizedName(routine, locale);
  const intro =
    stripHtmlAndDecodeEntities(pickText(routine.heroIntroEn, routine.heroIntroAr, locale)) ||
    t('page.fallbackIntro', { name });
  const results = pickText(routine.expectedResultsEn, routine.expectedResultsAr, locale);
  const dos = isAr ? routine.dosAr : routine.dosEn;
  const donts = isAr ? routine.dontsAr : routine.dontsEn;
  const faqs = isAr ? routine.faqsAr : routine.faqsEn;
  const total = routineTotal(routine.steps);

  const breadcrumbs: BreadcrumbItem[] = [
    { label: t('page.home'), href: `/${locale}` },
    { label: t('page.routines'), href: `/${locale}/routines` },
    { label: name },
  ];

  const jsonLd = buildSeoLandingJsonLd({
    name,
    description: intro,
    locale,
    pathWithoutLocale: `/routine/${canonicalSlug}`,
    breadcrumbs,
    products: uniqueProductSteps(routine.steps).map((step) => step.product),
    faqs: faqs,
    settings,
  });

  const stats = [
    { Icon: Layers, label: t('page.steps'), value: String(routine.steps.length) },
    { Icon: Tag, label: t('page.total'), value: formatEgp(total, locale) },
    ...(results ? [{ Icon: Timer, label: t('page.results'), value: results, wide: true }] : []),
  ];

  const typeNames = routine.skinTypes.map((type) => localizedName(type, locale));
  const concernNames = routine.skinConcerns.map((concern) => localizedName(concern, locale));

  return (
    <main className="min-h-screen bg-white text-[#2C2C2C]" dir={dirFor(isAr)}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <Breadcrumbs items={breadcrumbs} locale={locale} ariaLabel={t('page.breadcrumb')} />

      <div className="mx-auto max-w-5xl px-4 pb-14 pt-4 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-[#288880]/15 bg-[#FAF7F2] p-4 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <h1 className="min-w-0 text-2xl font-extrabold leading-snug sm:text-3xl">{name}</h1>
            <ShareButtons
              variant="menu"
              title={name}
              locale={locale}
              url={`/${locale}/routine/${canonicalSlug}`}
              className="flex-shrink-0"
            />
          </div>

          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#2C2C2C]/80 sm:text-base">{intro}</p>

          {(typeNames.length > 0 || concernNames.length > 0) && (
            <dl className="mt-4 space-y-2 text-sm">
              {typeNames.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <dt className="font-bold text-[#2C2C2C]/70">{t('page.madeFor')}</dt>
                  {typeNames.map((typeName) => (
                    <dd key={typeName} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#007F75] shadow-sm">
                      {typeName}
                    </dd>
                  ))}
                </div>
              )}
              {concernNames.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <dt className="font-bold text-[#2C2C2C]/70">{t('page.targets')}</dt>
                  {concernNames.map((concernName) => (
                    <dd key={concernName} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#007F75] shadow-sm">
                      {concernName}
                    </dd>
                  ))}
                </div>
              )}
            </dl>
          )}

          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {stats.map(({ Icon, label, value, wide }) => (
              <li
                key={label}
                className={`flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm ${wide ? 'col-span-2 sm:col-span-1' : ''}`}
              >
                <Icon className="h-5 w-5 shrink-0 text-[#007F75]" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-neutral-500">{label}</p>
                  <p className="text-sm font-extrabold text-[#2C2C2C]">{value}</p>
                </div>
              </li>
            ))}
          </ul>

          <AddRoutineToCartButton steps={routine.steps} locale={locale} className="mt-5" />
        </header>

        {routine.steps.length > 0 ? (
          <RoutineSchedule steps={routine.steps} locale={locale} />
        ) : (
          <p className="mt-8 rounded-2xl border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-600">
            <Sparkles className="mx-auto mb-2 h-5 w-5 text-[#007F75]" aria-hidden="true" />
            {t('page.empty')}
          </p>
        )}

        <RoutineDosDonts dos={dos} donts={donts} locale={locale} />

        {routine.steps.length > 2 && (
          <div className="mt-8">
            <AddRoutineToCartButton steps={routine.steps} locale={locale} />
          </div>
        )}

        <SeoLandingFaq faqs={faqs} locale={locale} />
      </div>

      <FloatingCart brand={BRAND} />
    </main>
  );
}
