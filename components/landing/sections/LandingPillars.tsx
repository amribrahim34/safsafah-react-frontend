import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { LandingSectionHeader } from './LandingSectionHeader';
import { LandingStatsBanner, type LandingStat } from './LandingStatsBanner';
import type { Bilingual, LandingLang } from '../types';

export interface LandingPillar {
  icon: LucideIcon;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
}

export interface LandingPillarsContent {
  eyebrow: Bilingual;
  title: Bilingual;
  pillars: LandingPillar[];
  stats: LandingStat[];
}

interface LandingPillarsProps {
  lang: LandingLang;
  content: LandingPillarsContent;
}

/** Four key benefits as cards, followed by a strip of headline numbers. */
export function LandingPillars({ lang, content }: LandingPillarsProps) {
  const isAr = lang === 'ar';

  return (
    <section className="py-12 bg-neutral-50/70 border-y border-neutral-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <LandingSectionHeader lang={lang} eyebrow={content.eyebrow} title={content.title} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {content.pillars.map(({ icon: Icon, ...pillar }) => (
            <div
              key={pillar.titleEn}
              className="bg-white rounded-2xl p-6 border border-neutral-100 shadow-xs hover:shadow-md hover:border-teal-100 transition-all duration-300 flex flex-col"
            >
              <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-4">
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-neutral-900 mb-2">
                {isAr ? pillar.titleAr : pillar.titleEn}
              </h3>
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed mt-auto">
                {isAr ? pillar.descAr : pillar.descEn}
              </p>
            </div>
          ))}
        </div>

        <LandingStatsBanner lang={lang} stats={content.stats} />
      </div>
    </section>
  );
}

export default LandingPillars;
