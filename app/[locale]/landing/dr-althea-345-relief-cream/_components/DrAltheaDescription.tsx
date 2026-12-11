'use client';

import React, { useState } from 'react';
import type { DrAlthea345ProductData } from '../_types';
import DrAltheaVisualFormula from './DrAltheaVisualFormula';
import { pick } from '@/components/landing/pick';
import { DR_ALTHEA_DESCRIPTION_COPY } from '../_data/drAltheaDescriptionCopy';

interface DrAltheaDescriptionProps {
  product: DrAlthea345ProductData;
  lang: string;
}

export const DrAltheaDescription: React.FC<DrAltheaDescriptionProps> = ({ product, lang }) => {
  const isAr = lang === 'ar';
  const [selectedUseCaseId, setSelectedUseCaseId] = useState(product.useCases[0]?.id || 'post-acne');

  const activeUseCase =
    product.useCases.find((u) => u.id === selectedUseCaseId) || product.useCases[0];

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Part 1: Product Overview & Technical Specifications */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold tracking-widest text-teal-700 uppercase">
              {pick(lang, DR_ALTHEA_DESCRIPTION_COPY.officialKoreanProLabCare)}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 leading-snug">
              {pick(lang, DR_ALTHEA_DESCRIPTION_COPY.nonComedogenicBarrierPostBlemish)}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              {pick(lang, DR_ALTHEA_DESCRIPTION_COPY.drAlthea345ReliefCream)}
            </p>
          </div>

          <div className="lg:col-span-5 bg-stone-50/80 rounded-3xl border border-neutral-200/80 p-6 sm:p-7 shadow-xs">
            <h3 className="text-base font-bold text-neutral-900 mb-4 pb-2 border-b border-neutral-200">
              {pick(lang, DR_ALTHEA_DESCRIPTION_COPY.productSpecifications)}
            </h3>
            <div className="space-y-3 text-xs sm:text-sm divide-y divide-neutral-100">
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{pick(lang, DR_ALTHEA_DESCRIPTION_COPY.brand)}</span>
                <span className="font-semibold text-neutral-800">Dr. Althea (-PRO LAB-)</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{pick(lang, DR_ALTHEA_DESCRIPTION_COPY.netVolume)}</span>
                <span className="font-semibold text-neutral-800">{product.size}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{pick(lang, DR_ALTHEA_DESCRIPTION_COPY.skinType)}</span>
                <span className="font-semibold text-neutral-800">
                  {pick(lang, DR_ALTHEA_DESCRIPTION_COPY.allTypesAcneProneSensitive)}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{pick(lang, DR_ALTHEA_DESCRIPTION_COPY.texture)}</span>
                <span className="font-semibold text-neutral-800">
                  {pick(lang, DR_ALTHEA_DESCRIPTION_COPY.lightweightNonStickyCream)}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{pick(lang, DR_ALTHEA_DESCRIPTION_COPY.formula)}</span>
                <span className="font-bold text-teal-800">
                  {pick(lang, DR_ALTHEA_DESCRIPTION_COPY.n345EssentialOil)}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{pick(lang, DR_ALTHEA_DESCRIPTION_COPY.origin)}</span>
                <span className="font-semibold text-neutral-800">
                  {pick(lang, DR_ALTHEA_DESCRIPTION_COPY.southKorea100Authentic)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Part 2: Visual 3-4-5 Skin-Action Diagram (replaces text-heavy 4-card breakdown) */}
        <DrAltheaVisualFormula lang={lang} />

        {/* Part 3: Interactive Skin Profile Selector */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-teal-50/60 via-white to-stone-50 border border-teal-100">
          <div className="text-center max-w-xl mx-auto mb-6">
            <span className="text-xs font-bold tracking-widest text-teal-700 uppercase">
              {pick(lang, DR_ALTHEA_DESCRIPTION_COPY.isItRightForMy)}
            </span>
            <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-neutral-900">
              {pick(lang, DR_ALTHEA_DESCRIPTION_COPY.selectYourSkinConcernOr)}
            </h2>
          </div>

          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {product.useCases.map((item) => {
              const isSelected = item.id === activeUseCase.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedUseCaseId(item.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${
                    isSelected
                      ? 'bg-teal-700 text-white shadow-sm'
                      : 'bg-white text-neutral-700 border border-neutral-200 hover:border-teal-300'
                  }`}
                >
                  {isAr ? item.badgeAr : item.badgeEn}
                </button>
              );
            })}
          </div>

          {activeUseCase && (
            <div className="max-w-2xl mx-auto bg-white p-6 rounded-2xl border border-teal-100 shadow-xs text-center">
              <h3 className="text-lg font-extrabold text-neutral-900">
                {isAr ? activeUseCase.titleAr : activeUseCase.titleEn}
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-neutral-600 leading-relaxed">
                {isAr ? activeUseCase.descAr : activeUseCase.descEn}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default DrAltheaDescription;
