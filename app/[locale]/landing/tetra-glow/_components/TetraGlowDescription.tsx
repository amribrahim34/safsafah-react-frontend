'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  ShieldAlert,
  CheckCircle,
  HelpCircle,
  Calendar,
  Layers,
  Heart,
  Droplets,
  Sun,
  ShieldCheck,
  RefreshCw,
  Leaf,
} from 'lucide-react';
import type { TetraGlowProductData } from '../_types';
import { pick } from '@/components/landing/pick';
import { TETRA_GLOW_DESCRIPTION_COPY } from '../_data/tetraGlowDescriptionCopy';

interface TetraGlowDescriptionProps {
  product: TetraGlowProductData;
  lang: string;
}

export const TetraGlowDescription: React.FC<TetraGlowDescriptionProps> = ({ product, lang }) => {
  const [selectedAreaId, setSelectedAreaId] = useState(product.targetedAreas[0]?.id || 'bikini');
  const isAr = lang === 'ar';

  const iconMap: Record<string, React.ElementType> = {
    sparkles: Sparkles,
    'shield-check': ShieldCheck,
    'refresh-cw': RefreshCw,
    sun: Sun,
    leaf: Leaf,
    droplets: Droplets,
  };

  const selectedArea =
    product.targetedAreas.find((a) => a.id === selectedAreaId) || product.targetedAreas[0];

  return (
    <section className="py-14 bg-white" id="product-description-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs font-bold tracking-widest text-teal-700 uppercase">
            {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.completeProductGuide)}
          </span>
          <h2 className="mt-1 text-2xl sm:text-4xl font-extrabold text-neutral-900 leading-tight">
            {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.tetraGlowDetailedDescriptionDermatological)}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-neutral-600 leading-relaxed">
            {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.formulatedToTargetTheUnderlying)}
          </p>
          <div className="mt-4 mx-auto w-16 h-1 bg-teal-600 rounded-full" />
        </div>

        {/* Part 1: Comprehensive Narrative */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-stone-50/60 p-6 sm:p-10 rounded-3xl border border-neutral-100">
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-xl sm:text-2xl font-bold text-neutral-900">
              {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.howDoesTetraGlowResolve)}
            </h3>
            <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
              {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.delicateAreasLikeTheBikini)}
            </p>
            <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
              {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.whileConventionalBleachingCreamsCause)}
            </p>
            <div className="pt-2 flex flex-wrap gap-2">
              {(isAr ? product.safetyBadgesAr : product.safetyBadgesEn).map((badge, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white border border-teal-200 text-teal-800 shadow-2xs"
                >
                  <CheckCircle className="w-3.5 h-3.5 text-teal-600" />
                  {badge}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm space-y-4">
            <h4 className="text-base font-bold text-neutral-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-teal-600" />
              {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.productSpecifications)}
            </h4>
            <div className="space-y-3 text-xs sm:text-sm divide-y divide-neutral-100">
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{pick(lang, TETRA_GLOW_DESCRIPTION_COPY.productName)}</span>
                <span className="font-semibold text-neutral-800">Tetra Glow</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{pick(lang, TETRA_GLOW_DESCRIPTION_COPY.netWeight)}</span>
                <span className="font-semibold text-neutral-800">{product.size}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{pick(lang, TETRA_GLOW_DESCRIPTION_COPY.skinType)}</span>
                <span className="font-semibold text-neutral-800">
                  {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.allSkinTypesSensitiveSafe)}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{pick(lang, TETRA_GLOW_DESCRIPTION_COPY.texture)}</span>
                <span className="font-semibold text-neutral-800">
                  {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.lightweightVelvetyCream)}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{pick(lang, TETRA_GLOW_DESCRIPTION_COPY.originFormulation)}</span>
                <span className="font-semibold text-neutral-800">
                  {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.clinicallyApprovedFormulation)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Part 2: Active Ingredients Grid */}
        <div>
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-xs font-bold tracking-widest text-teal-700 uppercase">
              {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.targetedActiveIngredients)}
            </span>
            <h3 className="mt-1 text-2xl font-bold text-neutral-900">
              {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.keyBioActivesBehindTetra)}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {product.ingredients.map((ing, idx) => {
              const Icon = iconMap[ing.icon] || Sparkles;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-neutral-50/50 border border-neutral-100 hover:border-teal-200 transition-all duration-200 flex flex-col"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-100/60 text-teal-700 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm sm:text-base font-bold text-neutral-900 leading-tight">
                        {isAr ? ing.nameAr : ing.nameEn}
                      </h4>
                      <span className="text-xs font-medium text-teal-700">
                        {isAr ? ing.roleAr : ing.roleEn}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed mt-2">
                    {isAr ? ing.descriptionAr : ing.descriptionEn}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Part 3: Interactive Targeted Application Areas */}
        <div className="bg-gradient-to-br from-stone-50 via-teal-50/20 to-white p-6 sm:p-10 rounded-3xl border border-neutral-100">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-xs font-bold tracking-widest text-teal-700 uppercase">
              {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.targetedApplicationAreas)}
            </span>
            <h3 className="mt-1 text-2xl font-bold text-neutral-900">
              {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.whereCanYouApplyTetra)}
            </h3>
          </div>

          {/* Area Selector Tabs */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-8">
            {product.targetedAreas.map((area) => {
              const isActive = area.id === selectedAreaId;
              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => setSelectedAreaId(area.id)}
                  className={`px-4 sm:px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all ${
                    isActive
                      ? 'bg-teal-700 text-white shadow-sm'
                      : 'bg-white text-neutral-700 hover:bg-neutral-100 border border-neutral-200'
                  }`}
                >
                  {isAr ? area.titleAr : area.titleEn}
                </button>
              );
            })}
          </div>

          {/* Selected Area Content */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-teal-100/60 shadow-xs max-w-3xl mx-auto text-center space-y-3">
            <h4 className="text-lg sm:text-xl font-bold text-neutral-900">
              {isAr ? selectedArea.titleAr : selectedArea.titleEn}
            </h4>
            <p className="text-sm font-semibold text-teal-700">
              {isAr ? selectedArea.subtitleAr : selectedArea.subtitleEn}
            </p>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed pt-2">
              {isAr ? selectedArea.tipsAr : selectedArea.tipsEn}
            </p>
          </div>
        </div>

        {/* Part 4: Step-by-Step Routine & Results Timeline */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* How to use */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-neutral-100 shadow-xs space-y-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <HelpCircle className="w-5 h-5 text-teal-600" />
                <h3 className="text-lg sm:text-xl font-bold text-neutral-900">
                  {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.howToApplyDailyRoutine)}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-neutral-500 mb-6">
                {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.followTheseStraightforwardStepsTo)}
              </p>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-teal-100 text-teal-800 font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    1
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-neutral-800">
                      {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.cleanseDry)}
                    </h4>
                    <p className="text-xs text-neutral-600 mt-0.5 leading-relaxed">
                      {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.cleanseTheAreaWithA)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-teal-100 text-teal-800 font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    2
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-neutral-800">
                      {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.applyPeaSizedAmount)}
                    </h4>
                    <p className="text-xs text-neutral-600 mt-0.5 leading-relaxed">
                      {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.takeAPeaSizedDrop)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-teal-100 text-teal-800 font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    3
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-neutral-800">
                      {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.gentleCircularMassage)}
                    </h4>
                    <p className="text-xs text-neutral-600 mt-0.5 leading-relaxed">
                      {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.massageSmoothlyInCircularMotions)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-teal-100 text-teal-800 font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    4
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-neutral-800">
                      {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.twiceDailyConsistency)}
                    </h4>
                    <p className="text-xs text-neutral-600 mt-0.5 leading-relaxed">
                      {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.useConsistentlyMorningAndNight)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/80 text-xs text-amber-800 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span>
                {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.proTipWearBreathableCotton)}
              </span>
            </div>
          </div>

          {/* Results Timeline */}
          <div className="bg-gradient-to-br from-teal-900 to-teal-950 p-6 sm:p-8 rounded-3xl text-white shadow-md flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-5 h-5 text-teal-300" />
                <h3 className="text-lg sm:text-xl font-bold text-white">
                  {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.whatToExpectOverTime)}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-teal-200/80 mb-6">
                {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.aNaturalProgressiveBrighteningJourney)}
              </p>

              <div className="space-y-6 border-s border-teal-700/60 ms-3 ps-5">
                <div className="relative">
                  <div className="absolute -start-[27px] top-1 w-3.5 h-3.5 rounded-full bg-teal-400 border-2 border-teal-900" />
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                    {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.week1)}
                  </span>
                  <h4 className="text-sm font-bold text-white mt-0.5">
                    {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.instantHydrationSoftness)}
                  </h4>
                  <p className="text-xs text-teal-100/70 mt-1 leading-relaxed">
                    {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.eliminationOfRoughnessAndDry)}
                  </p>
                </div>

                <div className="relative">
                  <div className="absolute -start-[27px] top-1 w-3.5 h-3.5 rounded-full bg-teal-400 border-2 border-teal-900" />
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                    {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.weeks23)}
                  </span>
                  <h4 className="text-sm font-bold text-white mt-0.5">
                    {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.hyperpigmentationFading)}
                  </h4>
                  <p className="text-xs text-teal-100/70 mt-1 leading-relaxed">
                    {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.melaninOutputDecreasesDarkStubborn)}
                  </p>
                </div>

                <div className="relative">
                  <div className="absolute -start-[27px] top-1 w-3.5 h-3.5 rounded-full bg-teal-300 border-2 border-teal-900" />
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                    {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.week4Onward)}
                  </span>
                  <h4 className="text-sm font-bold text-white mt-0.5">
                    {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.unifiedGlowLastingConfidence)}
                  </h4>
                  <p className="text-xs text-teal-100/70 mt-1 leading-relaxed">
                    {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.uniformRadiantSkinToneWith)}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-3 bg-teal-800/60 rounded-xl text-xs text-teal-100 border border-teal-700/60 flex items-center gap-2">
              <Heart className="w-4 h-4 text-pink-300 flex-shrink-0" />
              <span>
                {pick(lang, TETRA_GLOW_DESCRIPTION_COPY.zeroCortisoneZeroToxicBleaches)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TetraGlowDescription;
