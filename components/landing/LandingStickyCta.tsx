'use client';

import React from 'react';
import type { LandingLang } from './types';
import {
  LANDING_ORDER_FORM_ID,
  LANDING_ORDER_SECTION_ID,
  useOrderSectionInView,
} from './useOrderSectionInView';
import { getFixedT } from '@/lib/i18n-helpers';

interface LandingStickyCtaProps {
  lang: LandingLang;
  /** Each landing page styles its own bar, so the button classes are passed in. */
  className: string;
}

/**
 * The call-to-action inside every landing page's sticky bottom bar.
 *
 * Away from the form it scrolls to it. Once the form is on screen, scrolling to it again does
 * nothing, which is exactly when shoppers keep tapping it. So there it becomes the form's
 * submit button instead.
 */
export const LandingStickyCta: React.FC<LandingStickyCtaProps> = ({ lang, className }) => {
  const t = getFixedT(lang, 'landingShared');
  const formInView = useOrderSectionInView();

  if (formInView) {
    return (
      <button type="submit" form={LANDING_ORDER_FORM_ID} className={className}>
        {t('landingStickyCta.confirmOrderCod')}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() =>
        document
          .getElementById(LANDING_ORDER_SECTION_ID)
          ?.scrollIntoView({ behavior: 'smooth' })
      }
      className={className}
    >
      {t('landingStickyCta.orderNowCod')}
    </button>
  );
};

export default LandingStickyCta;
