'use client';

import { Gift } from 'lucide-react';
import type { TFunction } from 'i18next';
import type { PointsSummary } from '@/lib/api';

interface PointsRedeemProps {
  summary: PointsSummary;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Points are only taken off orders placed here, not the wallet hand-off. */
  disabled: boolean;
  t: TFunction;
  fmt: (n: number) => string;
  brand: { primary: string };
}

/** "Use my points" switch at checkout. Shows nothing when the customer has no points. */
export default function PointsRedeem({ summary, checked, onChange, disabled, t, fmt, brand }: PointsRedeemProps) {
  if (summary.balance <= 0 || summary.pointValue <= 0) return null;

  const { canRedeem, maxRedeemablePoints, maxDiscount, blockedBy } = summary.cart;

  return (
    <div className="rounded-3xl border border-neutral-200 p-4">
      <div className="flex items-center gap-2 mb-2">
        <Gift className="w-5 h-5" style={{ color: brand.primary }} />
        <div className="font-bold">{t('points.title')}</div>
        <div className="ms-auto text-sm text-neutral-600">{t('points.balance', { points: summary.balance })}</div>
      </div>

      {blockedBy ? (
        <div className="text-sm text-neutral-600">
          {t(blockedBy === 'promo_code' ? 'points.blockedByPromo' : 'points.blockedByDiscount')}
        </div>
      ) : canRedeem ? (
        <label className={`flex items-center gap-3 ${disabled ? 'opacity-60' : 'cursor-pointer'}`}>
          <input
            type="checkbox"
            className="w-5 h-5"
            checked={checked && !disabled}
            disabled={disabled}
            onChange={(e) => onChange(e.target.checked)}
          />
          <span className="text-sm font-semibold">
            {t('points.use', { points: maxRedeemablePoints, amount: fmt(maxDiscount) })}
          </span>
        </label>
      ) : (
        <div className="text-sm text-neutral-600">{t('points.belowMin', { min: summary.minPointsToRedeem })}</div>
      )}

      {canRedeem && disabled && <div className="mt-2 text-xs text-neutral-600">{t('points.walletNote')}</div>}
    </div>
  );
}
