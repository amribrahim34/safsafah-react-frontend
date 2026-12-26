'use client';

import Link from 'next/link';
import { CheckCircle2, UserRound } from 'lucide-react';
import ProductGrid from '@/components/products/ProductGrid';
import { BRAND } from '@/content/brand';
import { useAuthModal } from '@/hooks/useAuthModal';
import type { BeautyQuestionnaireOptions } from '@/types/models/beauty-profile';
import {
  activeBranch,
  buildResultsQuery,
  hasHairBranch,
  selectedConcernIds,
  selectedTypeId,
  type QuizFormData,
} from '../_lib/quizState';
import { useQuizMatches } from '../_hooks/useQuizMatches';
import { useQuizRoutines } from '../_hooks/useQuizRoutines';
import LoadFailed from './LoadFailed';
import { useQuizText } from '../_hooks/useQuizText';
import RoutineMatches from './RoutineMatches';
import StickyBar from './StickyBar';
import { localizedName } from '@/lib/localized-name';

interface QuizResultsProps {
  form: QuizFormData;
  options: BeautyQuestionnaireOptions;
  /** True once the profile is stored on the shopper's account. */
  saved: boolean;
  onRetake: () => void;
}

const primaryLink =
  'inline-flex h-12 w-full items-center justify-center rounded-xl bg-brand px-6 font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

/** The payoff: the answers as a skin or hair profile, and the products that fit it. */
export default function QuizResults({ form, options, saved, onRetake }: QuizResultsProps) {
  const { lang, t } = useQuizText();
  const openAuth = useAuthModal();
  // productType goes out only once the backend offers hair answers, i.e. knows product types.
  const withProductType = hasHairBranch(options);
  const { matches, retry } = useQuizMatches(form, saved, withProductType);
  const { routines, retry: retryRoutines } = useQuizRoutines(form);
  const isHair = activeBranch(form) === 'hair';

  // One card for whatever is missing; its button asks again only for what failed.
  const retryFailed = () => {
    if (matches.status === 'error') retry();
    if (routines.status === 'error') retryRoutines();
  };

  const name = (item: { nameAr: string; nameEn: string }) => localizedName(item, lang);
  const typeId = selectedTypeId(form);
  const concernIds = selectedConcernIds(form);
  const type = (isHair ? options.hairTypes : options.skinTypes).find((s) => s.id === typeId);
  const concerns = (isHair ? options.hairConcerns : options.skinConcerns).filter((c) =>
    concernIds.includes(c.id),
  );
  const title = isHair ? t('results.titleHair') : t('results.title');
  const preferred = options.activeIngredients.filter((i) => form.preferredIngredientIds.includes(i.id));
  const avoided = options.activeIngredients.filter((i) => form.avoidedIngredientIds.includes(i.id));

  const catalogHref = (recommended: boolean) =>
    `/${lang}/catalog?${buildResultsQuery(form, recommended, withProductType)}`;
  const recommendedUsed = matches.status === 'ready' && matches.recommended;
  const total = matches.status === 'ready' ? matches.total : null;

  return (
    <div className="quiz-step-in">
      <h2 tabIndex={-1} className="sr-only">
        {title}
      </h2>

      <section aria-label={title} className="rounded-3xl bg-brand-ink p-5 text-white md:p-6">
        <p className="text-sm text-white/75">{isHair ? t('results.hairType') : t('results.skinType')}</p>
        <p className="mt-0.5 text-3xl font-extrabold leading-tight">{type ? name(type) : ''}</p>

        <p className="mt-5 text-sm text-white/75">{t('results.concerns')}</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {concerns.map((concern) => (
            <li key={concern.id} className="rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold">
              {name(concern)}
            </li>
          ))}
        </ul>

        {preferred.length > 0 && (
          <p className="mt-5 text-sm leading-relaxed">
            <span className="text-white/75">{t('results.preferred')}: </span>
            {preferred.map(name).join(lang === 'ar' ? '، ' : ', ')}
          </p>
        )}
        {avoided.length > 0 && (
          <p className="mt-2 text-sm leading-relaxed">
            <span className="text-white/75">{t('results.avoided')}: </span>
            {avoided.map(name).join(lang === 'ar' ? '، ' : ', ')}
          </p>
        )}
        {form.allergies.trim() && (
          <p className="mt-2 text-sm leading-relaxed">
            <span className="text-white/75">{t('results.allergies')}: </span>
            {form.allergies.trim()}
          </p>
        )}

        {saved && (
          <p className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-mint">
            <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
            {t('results.savedToProfile')}
          </p>
        )}
      </section>

      <section className="mt-6" aria-live="polite">
        <h3 className="mb-3 text-xl font-bold text-brand-ink">
          {isHair ? t('results.productsTitleHair') : t('results.productsTitle')}
        </h3>

        {matches.status === 'loading' && (
          <div role="status" aria-busy="true" className="animate-pulse">
            <span className="sr-only">{t('results.loadingProducts')}</span>
            <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i}>
                  <div className="aspect-square rounded-xl bg-neutral-100" />
                  <div className="mt-2 h-4 w-3/4 rounded bg-neutral-100" />
                  <div className="mt-1.5 h-4 w-1/3 rounded bg-neutral-100" />
                </div>
              ))}
            </div>
          </div>
        )}

        {matches.status === 'error' && <LoadFailed offline={matches.offline} onRetry={retryFailed} />}

        {matches.status === 'ready' && matches.products.length > 0 && (
          <ProductGrid
            products={matches.products}
            brand={BRAND}
            columnsClassName="grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3"
          />
        )}

        {matches.status === 'ready' && matches.products.length === 0 && (
          <div className="rounded-2xl border border-neutral-200 p-5 text-center">
            <p className="font-bold text-brand-ink">{t('results.emptyTitle')}</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-neutral-700">
              {isHair ? t('results.emptyDescriptionHair') : t('results.emptyDescription')}
            </p>
            <Link href={catalogHref(false)} className={`${primaryLink} mx-auto mt-4 max-w-xs`}>
              {t('results.emptyCta')}
            </Link>
          </div>
        )}
      </section>

      {routines.status === 'ready' && (
        <RoutineMatches routines={routines.routines} target={activeBranch(form)} />
      )}
      {routines.status === 'loading' && routines.retrying && (
        <div aria-hidden="true" className="mt-8 h-32 animate-pulse rounded-2xl bg-neutral-100 motion-reduce:animate-none" />
      )}
      {/* When the products failed too, their card above already covers both. */}
      {routines.status === 'error' && matches.status !== 'error' && (
        <div className="mt-8">
          <LoadFailed offline={routines.offline} onRetry={retryFailed} />
        </div>
      )}

      {!saved && (
        <section className="mt-8 flex items-start gap-3 rounded-2xl border border-neutral-200 p-4">
          <UserRound aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <div className="min-w-0 flex-1">
            <h3 className="font-bold text-brand-ink">{t('results.guestTitle')}</h3>
            <p className="mt-1 text-sm leading-relaxed text-neutral-700">{t('results.guestDescription')}</p>
            <button
              type="button"
              onClick={() => openAuth({ view: 'login', reason: t('results.guestDescription') })}
              className="mt-3 inline-flex h-11 items-center rounded-xl border-2 border-brand px-5 text-sm font-semibold text-brand transition-colors hover:bg-brand-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {t('results.signIn')}
            </button>
          </div>
        </section>
      )}

      <StickyBar>
        <Link href={catalogHref(recommendedUsed)} className={primaryLink}>
          {total !== null && total > 0
            ? t('results.seeAll', { count: total })
            : t('results.browseMatches')}
        </Link>
        <button
          type="button"
          onClick={onRetake}
          className="mt-2 inline-flex h-11 w-full items-center justify-center text-sm font-semibold text-neutral-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {t('results.retake')}
        </button>
      </StickyBar>
    </div>
  );
}
