'use client';

import React, { useState } from 'react';
import type { DrAlthea345ProductData } from '../_types';
import DrAltheaVisualFormula from './DrAltheaVisualFormula';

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
              {isAr ? 'عناية طبية كورية معتمدة' : 'Official Korean Pro Lab Care'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 leading-snug">
              {isAr
                ? 'مرمم حاجز البشرة وتهدئة ما بعد الحبوب بملمس خفيف'
                : 'Non-Comedogenic Barrier & Post-Blemish Relief Moisturizer'}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              {isAr
                ? 'صُمم كريم دكتور ألثيا 345 ريليف كمرطب يومي خفيف لا يسد المسام للبشرة الحساسة والمعرضة للحبوب التي تعاني من احمرار ما بعد الحبوب أو تفاوت الملمس أو الآثار المتبقية. يهدئ البشرة المجهدة ويعيد ترطيبها بدون أي زيوت مضافة أو ملمس دهني أو لزج.'
                : 'Dr. Althea 345 Relief Cream is a clinically tested, non-comedogenic daily moisturizer tailored for acne-prone and sensitive skin experiencing post-breakout redness, uneven texture, or lingering marks. Formulated without added or essential oils, it calms stressed skin and restores comfortable hydration without a heavy or greasy residue.'}
            </p>
          </div>

          <div className="lg:col-span-5 bg-stone-50/80 rounded-3xl border border-neutral-200/80 p-6 sm:p-7 shadow-xs">
            <h3 className="text-base font-bold text-neutral-900 mb-4 pb-2 border-b border-neutral-200">
              {isAr ? 'المواصفات الفنية للمنتج' : 'Product Specifications'}
            </h3>
            <div className="space-y-3 text-xs sm:text-sm divide-y divide-neutral-100">
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{isAr ? 'الماركة' : 'Brand'}</span>
                <span className="font-semibold text-neutral-800">Dr. Althea (-PRO LAB-)</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{isAr ? 'الحجم الصافي' : 'Net Volume'}</span>
                <span className="font-semibold text-neutral-800">{product.size}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{isAr ? 'نوع البشرة' : 'Skin Type'}</span>
                <span className="font-semibold text-neutral-800">
                  {isAr ? 'جميع الأنواع (الحساسة والمعرضة للحبوب)' : 'All Types (Acne-Prone & Sensitive)'}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{isAr ? 'الملمس والقوام' : 'Texture'}</span>
                <span className="font-semibold text-neutral-800">
                  {isAr ? 'كريم خفيف غير لزج وغير دهني' : 'Lightweight Non-Sticky Cream'}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{isAr ? 'التركيبة' : 'Formula'}</span>
                <span className="font-bold text-teal-800">
                  {isAr ? '3-4-5 خالٍ من الزيوت العطرية' : '3-4-5 Essential-Oil-Free'}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{isAr ? 'بلد المنشأ' : 'Origin'}</span>
                <span className="font-semibold text-neutral-800">
                  {isAr ? 'كوريا الجنوبية (أصلي 100٪)' : 'South Korea (100% Authentic)'}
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
              {isAr ? 'هل يناسب بشرتي؟' : 'Is It Right For My Skin?'}
            </span>
            <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-neutral-900">
              {isAr
                ? 'اختاري احتياج بشرتك لمعرفة النتيجة'
                : 'Select Your Skin Concern or Profile'}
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
