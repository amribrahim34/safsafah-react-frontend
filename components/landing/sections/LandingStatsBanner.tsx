import React from 'react';
import { pick } from '../pick';
import type { Bilingual, LandingLang } from '../types';

export interface LandingStat {
  value: string;
  label: Bilingual;
}

interface LandingStatsBannerProps {
  lang: LandingLang;
  stats: LandingStat[];
}

/** Dark teal strip of headline numbers shown under a section. */
export function LandingStatsBanner({ lang, stats }: LandingStatsBannerProps) {
  return (
    <div className="mt-10 p-6 rounded-2xl bg-gradient-to-r from-teal-900 to-teal-800 text-white shadow-lg grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-x divide-white/10 rtl:divide-x-reverse">
      {stats.map((stat) => (
        <div key={stat.value + stat.label.en}>
          <div className="text-2xl sm:text-3xl font-black text-teal-200" dir="ltr">
            {stat.value}
          </div>
          <div className="text-xs text-teal-100/80 mt-1">{pick(lang, stat.label)}</div>
        </div>
      ))}
    </div>
  );
}

export default LandingStatsBanner;
