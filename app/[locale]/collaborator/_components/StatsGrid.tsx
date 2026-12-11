import { fill, type CollaboratorPortalCopy } from '@/lib/collaborate';
import type { Locale } from '@/lib/localized-path';
import type { CollaboratorStats } from '@/types/models/collaborator';
import { formatMoney, formatNumber, recentMonths } from '../_lib/format';

export default function StatsGrid({
  stats,
  month,
  onMonthChange,
  t,
  lang,
}: {
  stats: CollaboratorStats;
  month: string;
  onMonthChange: (month: string) => void;
  t: CollaboratorPortalCopy['dashboard'];
  lang: Locale;
}) {
  const money = (n: number) => formatMoney(n, lang, t.currency);
  const items = [
    { label: t.stats.delivered, value: formatNumber(stats.monthDeliveredOrders, lang) },
    { label: t.stats.earned, value: money(stats.monthEarned) },
    { label: t.stats.waiting, value: money(stats.balanceOwed) },
    { label: t.stats.paid, value: money(stats.totalPaid) },
  ];
  const months = recentMonths(lang);

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <label htmlFor="collab-month" className="block text-sm font-bold">
            {t.month.label}
          </label>
          <select
            id="collab-month"
            value={month}
            onChange={(e) => onMonthChange(e.target.value)}
            className="mt-1 min-h-11 rounded-2xl border border-neutral-300 bg-white px-3 py-2"
          >
            {months.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
        <p className="max-w-md text-sm text-neutral-600">{t.month.hint}</p>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="min-w-0 rounded-2xl border border-neutral-200 bg-white p-4">
            <dt className="text-xs font-semibold text-neutral-600 sm:text-sm">{item.label}</dt>
            <dd className="mt-1 break-words text-xl font-extrabold text-[#0F3D39] sm:text-2xl">{item.value}</dd>
          </div>
        ))}
      </dl>

      {stats.pendingOrders > 0 && (
        <p className="mt-3 text-sm text-neutral-700">
          {fill(t.onTheWay, { count: formatNumber(stats.pendingOrders, lang) })}
        </p>
      )}
    </section>
  );
}
