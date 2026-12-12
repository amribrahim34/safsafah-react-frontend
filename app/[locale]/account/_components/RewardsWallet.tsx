'use client';

import { useEffect, useState } from 'react';
import { Gift } from 'lucide-react';
import { getFixedT } from '@/lib/i18n-helpers';
import { formatEgp } from '@/lib/format-price';
import { pointsService, type PointsSummary } from '@/lib/api';
import type { BrandConfig } from './_types';

interface RewardsWalletProps {
  brand: BrandConfig;
  lang: 'ar' | 'en';
}

function Card({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white border border-neutral-200 p-3">
      <div className="text-xs text-neutral-600">{title}</div>
      <div className="text-lg font-black">{value}</div>
    </div>
  );
}

/** The customer's points balance, what it is worth and the latest movements, from GET /points. */
export default function RewardsWallet({ brand, lang }: RewardsWalletProps) {
  const t = getFixedT(lang, 'account');
  const [summary, setSummary] = useState<PointsSummary | null>(null);

  useEffect(() => {
    pointsService.getSummary().then(setSummary).catch(() => setSummary(null));
  }, []);

  if (!summary) return null;

  const recent = summary.transactions.slice(0, 5);

  return (
    <section id="rewards" className="rounded-3xl border border-neutral-200 p-4 bg-neutral-50">
      <div className="flex items-center gap-2 mb-2">
        <Gift className="w-5 h-5" style={{ color: brand.primary }} />
        <div className="text-lg font-extrabold">{t('rewards.title')}</div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Card title={t('rewards.points')} value={`${summary.balance} ⭐`} />
        <Card title={t('rewards.balance')} value={formatEgp(summary.balanceValue, lang, 2)} />
      </div>

      {summary.pointValue > 0 && (
        <div className="mt-3 text-sm text-neutral-700">
          {t('rewards.rate', { earn: summary.pointsPerEgp, value: summary.pointValue })}{' '}
          {t('rewards.useAtCheckout', { min: summary.minPointsToRedeem })}
        </div>
      )}

      <div className="mt-4">
        <div className="text-sm font-bold mb-2">{t('rewards.history')}</div>
        {recent.length === 0 ? (
          <div className="text-xs text-neutral-600">{t('rewards.empty')}</div>
        ) : (
          <ul className="space-y-1 text-sm">
            {recent.map((tx) => (
              <li key={tx.id} className="flex justify-between gap-2">
                <span className="text-neutral-700">
                  {t(`rewards.types.${tx.type}`, { defaultValue: tx.type })}
                  {tx.orderId ? ` · ${t('rewards.order', { id: tx.orderId })}` : ''}
                </span>
                <span className={`font-semibold ${tx.points < 0 ? 'text-red-600' : 'text-emerald-700'}`} dir="ltr">
                  {tx.points > 0 ? `+${tx.points}` : tx.points}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
