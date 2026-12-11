import React from 'react';
import { AlertCircle } from 'lucide-react';
import type { LandingLang } from '../types';
import { getFixedT } from '@/lib/i18n-helpers';

interface OrderFormAlertsProps {
  lang: LandingLang;
  /** Some field failed validation. */
  hasFieldErrors: boolean;
  /** The server rejected the order, or could not be reached. */
  submitError: string | null;
  alertRef: React.RefObject<HTMLDivElement | null>;
}

/** Messages above the submit button, where the shopper just tapped. */
export function OrderFormAlerts({ lang, hasFieldErrors, submitError, alertRef }: OrderFormAlertsProps) {
  const t = getFixedT(lang, 'landingShared');

  return (
    <>
      {hasFieldErrors && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {t('orderFormAlerts.weCouldNotSendYour')}
          </span>
        </div>
      )}
      {submitError && (
        <div
          ref={alertRef}
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-bold">{t('orderFormAlerts.yourOrderWasNotPlaced')}</p>
            <p className="mt-0.5 whitespace-pre-line">{submitError}</p>
            <p className="mt-1 text-xs text-red-600">
              {t('orderFormAlerts.youHaveNotBeenCharged')}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
