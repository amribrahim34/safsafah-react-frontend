import React from 'react';
import { Lock, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { pick } from './pick';
import type { Bilingual, LandingLang } from './types';
import { getFixedT } from '@/lib/i18n-helpers';

interface LandingReassuranceRowProps {
  lang: LandingLang;
  /** Second reassurance, which each product words differently (e.g. discreet vs secure packaging). */
  packaging: Bilingual;
}

/** Four short promises under the hero buttons: delivery, packaging, authenticity, returns. */
export function LandingReassuranceRow({ lang, packaging }: LandingReassuranceRowProps) {
  const t = getFixedT(lang, 'landingShared');
  const items = [
    { Icon: Truck, label: t('landingReassuranceRow.deliveryIn37Days') },
    { Icon: Lock, label: pick(lang, packaging) },
    { Icon: ShieldCheck, label: t('landingReassuranceRow.genuine') },
    { Icon: RotateCcw, label: t('landingReassuranceRow.fourteenDaysReturn') },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-neutral-100">
      {items.map(({ Icon, label }) => (
        <div key={label} className="flex items-center gap-1.5 text-neutral-600">
          <Icon className="w-3.5 h-3.5 text-teal-700 flex-shrink-0" />
          <span className="text-[11px] font-medium leading-tight">{label}</span>
        </div>
      ))}
    </div>
  );
}

export default LandingReassuranceRow;
