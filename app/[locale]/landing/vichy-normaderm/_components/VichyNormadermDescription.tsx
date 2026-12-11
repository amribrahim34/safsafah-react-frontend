import React from 'react';
import type { VichyNormadermProductData } from '../_types';
import VichyNormadermVisualScience from './VichyNormadermVisualScience';
import { pick } from '@/components/landing/pick';
import { VICHY_NORMADERM_DESCRIPTION_COPY } from '../_data/vichyNormadermDescriptionCopy';

interface VichyNormadermDescriptionProps {
  product: VichyNormadermProductData;
  lang: string;
}

export const VichyNormadermDescription: React.FC<VichyNormadermDescriptionProps> = ({
  product,
  lang,
}) => {
  const isAr = lang === 'ar';

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Part 1: Product Overview & Technical Specifications */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold tracking-widest text-teal-700 uppercase">
              {pick(lang, VICHY_NORMADERM_DESCRIPTION_COPY.officialVichyDermatologicalCare)}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 leading-snug">
              {pick(lang, VICHY_NORMADERM_DESCRIPTION_COPY.intensivePurifyingGelForOily)}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              {pick(lang, VICHY_NORMADERM_DESCRIPTION_COPY.formulatedOnAGentleVegetal)}
            </p>
          </div>

          <div className="lg:col-span-5 bg-stone-50/80 rounded-3xl border border-neutral-200/80 p-6 sm:p-7 shadow-xs">
            <h4 className="text-base font-bold text-neutral-900 mb-4 pb-2 border-b border-neutral-200">
              {pick(lang, VICHY_NORMADERM_DESCRIPTION_COPY.productSpecifications)}
            </h4>
            <div className="space-y-3 text-xs sm:text-sm divide-y divide-neutral-100">
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{pick(lang, VICHY_NORMADERM_DESCRIPTION_COPY.brand)}</span>
                <span className="font-semibold text-neutral-800">Vichy Laboratoires</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{pick(lang, VICHY_NORMADERM_DESCRIPTION_COPY.sizeNetVolume)}</span>
                <span className="font-semibold text-neutral-800">{product.size}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{pick(lang, VICHY_NORMADERM_DESCRIPTION_COPY.skinType)}</span>
                <span className="font-semibold text-neutral-800">
                  {pick(lang, VICHY_NORMADERM_DESCRIPTION_COPY.oilySensitiveAcneProne)}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{pick(lang, VICHY_NORMADERM_DESCRIPTION_COPY.texture)}</span>
                <span className="font-semibold text-neutral-800">
                  {pick(lang, VICHY_NORMADERM_DESCRIPTION_COPY.freshPurifyingGelToFoam)}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{pick(lang, VICHY_NORMADERM_DESCRIPTION_COPY.physiologicalPh)}</span>
                <span className="font-bold text-emerald-700" dir="ltr">
                  pH 5.5
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-neutral-500">{pick(lang, VICHY_NORMADERM_DESCRIPTION_COPY.origin)}</span>
                <span className="font-semibold text-neutral-800">
                  {pick(lang, VICHY_NORMADERM_DESCRIPTION_COPY.franceVichyLaboratoires)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Part 2: Visual Skin-Action Map Illustration (replaces text-heavy 4-ingredient grid) */}
        <VichyNormadermVisualScience lang={lang} />

        {/* Part 3: Official Daily Application Routine */}
        <div className="bg-gradient-to-br from-stone-50 via-teal-50/20 to-white p-6 sm:p-10 rounded-3xl border border-neutral-100">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-xs font-bold tracking-widest text-teal-700 uppercase">
              {pick(lang, VICHY_NORMADERM_DESCRIPTION_COPY.officialDailyRitual)}
            </span>
            <h3 className="mt-1 text-2xl font-bold text-neutral-900">
              {pick(lang, VICHY_NORMADERM_DESCRIPTION_COPY.howToApplyMorningEvening)}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                titleAr: 'ضعي الجل على بشرة مبللة',
                titleEn: 'Apply onto Wet Skin',
                descAr:
                  'بللي الوجه بالماء الفاتر، ثم ضعي كمية مناسبة من الجل على اليدين مع تجنب محيط العينين.',
                descEn:
                  'Wet skin with lukewarm water and dispense a small amount into palms, avoiding the eye area.',
              },
              {
                step: '02',
                titleAr: 'دلكي برفق حتى تتكون رغوة',
                titleEn: 'Lather & Massage Gently',
                descAr:
                  'دلكي بحركات دائرية لطيفة على الجبهة والأنف والذقن ومناطق الحبوب حتى تتكون رغوة منقية.',
                descEn:
                  'Massage in gentle circular motions across the T-zone and blemish-prone areas until it lathers.',
              },
              {
                step: '03',
                titleAr: 'اشطفي واتبعيه بالترطيب',
                titleEn: 'Rinse & Follow Care',
                descAr:
                  'اشطفي الوجه جيداً بالماء وجففي بالتربيت، ثم استخدمي مرطب فيتوسوليوشن اليومي لنتائج متكاملة.',
                descEn:
                  'Rinse thoroughly with water, pat dry gently, and follow with your daily Normaderm care.',
              },
            ].map((step) => (
              <div key={step.step} className="text-center flex flex-col items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-teal-700 text-white text-xl font-black flex items-center justify-center shadow-md">
                  {step.step}
                </div>
                <h4 className="font-bold text-neutral-900 text-sm sm:text-base">
                  {isAr ? step.titleAr : step.titleEn}
                </h4>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed max-w-xs">
                  {isAr ? step.descAr : step.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default VichyNormadermDescription;
