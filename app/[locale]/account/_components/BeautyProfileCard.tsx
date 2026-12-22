'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchBeautyProfile } from '@/store/slices/beautyProfileSlice';
import { getLocalizedPath } from '@/lib/locale-navigation';
import type { BrandConfig, BeautyProfileTranslations } from './_types';
import { localizedName } from '@/lib/localized-name';

interface BeautyProfileCardProps {
  brand: BrandConfig;
  lang: 'ar' | 'en';
  t: BeautyProfileTranslations;
}

export default function BeautyProfileCard({ brand, lang, t }: BeautyProfileCardProps) {
  const isRTL = lang === 'ar';
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const { profile, isLoading, error } = useAppSelector((state) => state.beautyProfile);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchBeautyProfile());
    }
  }, [dispatch, isAuthenticated]);

  if (isLoading) {
    return (
      <section className="rounded-3xl border border-neutral-200 p-4 bg-white">
        <div className="text-lg font-extrabold mb-4">{t.title}</div>
        <div className="flex items-center justify-center py-8">
          <div
            className="animate-spin rounded-full h-8 w-8 border-b-2"
            style={{ borderColor: brand.primary }}
          />
        </div>
      </section>
    );
  }

  if (error || !profile) {
    return (
      <section className="rounded-3xl border border-neutral-200 p-4 bg-white">
        <div className="text-lg font-extrabold mb-2">{t.title}</div>
        <p className="text-sm text-neutral-500">{t.empty}</p>
      </section>
    );
  }

  const skinTypeLabel = profile.skinType ? localizedName(profile.skinType, isRTL ? 'ar' : 'en') : undefined;
  // The hair half exists once the hair quiz has been saved. A profile can hold either or both.
  const hairType = profile.hairType ?? null;
  const hairConcerns = profile.hairConcerns ?? [];
  const hasHair = hairType !== null || hairConcerns.length > 0;

  return (
    <section className="rounded-3xl border border-neutral-200 p-4 bg-white">
      <div className="text-lg font-extrabold mb-2">{t.title}</div>

      <div className="grid md:grid-cols-2 gap-3">
        {profile.skinType && (
          <div>
            <div className="text-sm font-semibold mb-1">{t.skinType}</div>
            <div className="flex flex-wrap gap-2">
              <span
                className="px-3 py-1.5 rounded-xl border text-sm text-white"
                style={{ background: brand.primary }}
              >
                {skinTypeLabel}
              </span>
            </div>
          </div>
        )}

        {profile.skinConcerns?.length > 0 && (
          <div>
            <div className="text-sm font-semibold mb-1">{t.concerns}</div>
            <div className="flex flex-wrap gap-2">
              {profile.skinConcerns.map((concern) => (
                <span
                  key={concern.id}
                  className="px-3 py-1.5 rounded-xl border text-sm text-white"
                  style={{ background: brand.primary }}
                >
                  {localizedName(concern, isRTL ? 'ar' : 'en')}
                </span>
              ))}
            </div>
          </div>
        )}

        {hairType && (
          <div>
            <div className="text-sm font-semibold mb-1">{t.hairType}</div>
            <div className="flex flex-wrap gap-2">
              <span
                className="px-3 py-1.5 rounded-xl border text-sm text-white"
                style={{ background: brand.primary }}
              >
                {localizedName(hairType, isRTL ? 'ar' : 'en')}
              </span>
            </div>
          </div>
        )}

        {hairConcerns.length > 0 && (
          <div>
            <div className="text-sm font-semibold mb-1">{t.hairConcerns}</div>
            <div className="flex flex-wrap gap-2">
              {hairConcerns.map((concern) => (
                <span
                  key={concern.id}
                  className="px-3 py-1.5 rounded-xl border text-sm text-white"
                  style={{ background: brand.primary }}
                >
                  {localizedName(concern, isRTL ? 'ar' : 'en')}
                </span>
              ))}
            </div>
          </div>
        )}

        {profile.preferredIngredients?.length > 0 && (
          <div>
            <div className="text-sm font-semibold mb-1">{t.preferred}</div>
            <div className="flex flex-wrap gap-2">
              {profile.preferredIngredients.map((ingredient) => (
                <span key={ingredient.id} className="px-3 py-1.5 rounded-xl border text-sm">
                  {localizedName(ingredient, isRTL ? 'ar' : 'en')}
                </span>
              ))}
            </div>
          </div>
        )}

        {profile.avoidedIngredients?.length > 0 && (
          <div>
            <div className="text-sm font-semibold mb-1">{t.avoided}</div>
            <div className="flex flex-wrap gap-2">
              {profile.avoidedIngredients.map((ingredient) => (
                <span
                  key={ingredient.id}
                  className="px-3 py-1.5 rounded-xl border text-sm text-red-500 border-red-200"
                >
                  {localizedName(ingredient, isRTL ? 'ar' : 'en')}
                </span>
              ))}
            </div>
          </div>
        )}

        {profile.allergies && (
          <div>
            <div className="text-sm font-semibold mb-1">{t.allergies}</div>
            <p className="text-sm text-neutral-600">{profile.allergies}</p>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          href={getLocalizedPath('/catalog?personalized=1', lang)}
          className="inline-block px-4 py-2 rounded-2xl text-white font-semibold"
          style={{ background: brand.primary }}
        >
          {t.cta}
        </Link>
        {hasHair && (
          // Recommended + productType=hair ranks hair products by the saved hair type.
          <Link
            href={getLocalizedPath('/catalog?productType=hair&recommended=true', lang)}
            className="inline-block px-4 py-2 rounded-2xl border-2 font-semibold"
            style={{ borderColor: brand.primary, color: brand.primary }}
          >
            {t.ctaHair}
          </Link>
        )}
      </div>
    </section>
  );
}
