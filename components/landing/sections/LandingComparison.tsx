import React from 'react';
import { Check, X } from 'lucide-react';
import { LandingSectionHeader } from './LandingSectionHeader';
import { pick } from '../pick';
import type { Bilingual, LandingLang } from '../types';

export interface LandingComparisonRow {
  featureAr: string;
  featureEn: string;
  detailAr?: string;
  detailEn?: string;
  /** Whether this product has the feature. */
  ours: boolean;
  /** Whether ordinary alternatives have it. */
  others: boolean;
}

export interface LandingComparisonContent {
  eyebrow: Bilingual;
  title: Bilingual;
  featureHeader: Bilingual;
  ourLabel: Bilingual;
  otherLabel: Bilingual;
  rows: LandingComparisonRow[];
}

interface LandingComparisonProps {
  lang: LandingLang;
  content: LandingComparisonContent;
}

function Mark({ yes }: { yes: boolean }) {
  return yes ? (
    <div className="w-7 h-7 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
      <Check className="w-4 h-4 stroke-[3]" />
    </div>
  ) : (
    <div className="w-7 h-7 mx-auto rounded-full bg-red-100 text-red-600 flex items-center justify-center">
      <X className="w-4 h-4 stroke-[2.5]" />
    </div>
  );
}

/** Table comparing this product with ordinary alternatives. */
export function LandingComparison({ lang, content }: LandingComparisonProps) {
  const isAr = lang === 'ar';

  return (
    <section className="py-12 bg-neutral-50/70 border-t border-neutral-100">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <LandingSectionHeader lang={lang} eyebrow={content.eyebrow} title={content.title} />

        <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-neutral-100 bg-stone-50/50">
                  <th className="py-4 px-4 sm:px-6 font-bold text-neutral-700 text-start w-1/2">
                    {pick(lang, content.featureHeader)}
                  </th>
                  <th className="py-4 px-3 sm:px-6 font-extrabold text-teal-800 bg-teal-50/80 text-center w-1/4">
                    {pick(lang, content.ourLabel)}
                  </th>
                  <th className="py-4 px-3 sm:px-6 font-semibold text-neutral-400 text-center w-1/4">
                    {pick(lang, content.otherLabel)}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {content.rows.map((row) => (
                  <tr key={row.featureEn} className="hover:bg-neutral-50/50 transition-colors">
                    <td className="py-4 px-4 sm:px-6 text-neutral-800">
                      <div className="font-bold">{isAr ? row.featureAr : row.featureEn}</div>
                      {row.detailAr && row.detailEn && (
                        <div className="text-[11px] text-neutral-500 mt-0.5">
                          {isAr ? row.detailAr : row.detailEn}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-3 sm:px-6 text-center bg-teal-50/30">
                      <Mark yes={row.ours} />
                    </td>
                    <td className="py-4 px-3 sm:px-6 text-center">
                      <Mark yes={row.others} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LandingComparison;
