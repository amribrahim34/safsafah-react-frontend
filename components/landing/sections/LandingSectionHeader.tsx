import React from 'react';
import { pick } from '../pick';
import type { Bilingual, LandingLang } from '../types';

interface LandingSectionHeaderProps {
  lang: LandingLang;
  eyebrow: Bilingual;
  title: Bilingual;
  subtitle?: Bilingual;
  /** Optional icon shown before the eyebrow. */
  eyebrowIcon?: React.ReactNode;
}

/** Eyebrow, heading and accent bar that open every landing page section. */
export function LandingSectionHeader({
  lang,
  eyebrow,
  title,
  subtitle,
  eyebrowIcon,
}: LandingSectionHeaderProps) {
  return (
    <div className="text-center max-w-2xl mx-auto mb-10">
      <span
        className={`${eyebrowIcon ? 'inline-flex items-center gap-1.5 ' : ''}text-xs font-bold tracking-widest text-teal-700 uppercase`}
      >
        {eyebrowIcon}
        {pick(lang, eyebrow)}
      </span>
      <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-neutral-900">
        {pick(lang, title)}
      </h2>
      {subtitle && (
        <p className="mt-2 text-xs sm:text-sm text-neutral-500">{pick(lang, subtitle)}</p>
      )}
      <div className="mt-3 mx-auto w-12 h-1 bg-teal-600 rounded-full" />
    </div>
  );
}

export default LandingSectionHeader;
