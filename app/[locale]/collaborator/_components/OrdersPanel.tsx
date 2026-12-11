'use client';

import { useEffect, useState } from 'react';
import { collaboratorService } from '@/lib/api/services';
import { fill, type CollaboratorPortalCopy } from '@/lib/collaborate';
import type { Locale } from '@/lib/localized-path';
import type { CollaboratorCommission, CommissionQuery, CommissionStatus } from '@/types/models/collaborator';
import { formatDate, formatMoney, formatNumber } from '../_lib/format';

type Tab = 'delivered' | 'pending' | 'canceled';

const BADGE_STYLE: Record<CommissionStatus, string> = {
  PAID: 'bg-[#007F75]/10 text-[#00544E]',
  APPROVED: 'bg-[#C99A3B]/20 text-[#6B4A0B]',
  PENDING: 'bg-neutral-100 text-neutral-700',
  CANCELLED: 'bg-red-50 text-red-700',
};

const queryFor = (tab: Tab, month: string): CommissionQuery =>
  tab === 'delivered'
    ? { delivered: true, month }
    : { status: tab === 'pending' ? 'PENDING' : 'CANCELLED' };

export default function OrdersPanel({
  month,
  t,
  lang,
}: {
  month: string;
  t: CollaboratorPortalCopy['dashboard'];
  lang: Locale;
}) {
  const [tab, setTab] = useState<Tab>('delivered');
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    rows: CollaboratorCommission[];
    lastPage: number;
    failed: boolean;
  } | null>(null);

  // What is on screen belongs to one request; anything else means we are still waiting.
  const requestKey = `${tab}|${month}|${page}|${attempt}`;
  const loading = result?.key !== requestKey;
  const failed = !loading && result.failed;
  const rows = !loading ? result.rows : [];
  const lastPage = result?.lastPage ?? 1;

  useEffect(() => {
    let cancelled = false;
    collaboratorService
      .getCommissions({ ...queryFor(tab, month), page, size: 10 })
      .then((res) => {
        if (!cancelled) setResult({ key: requestKey, rows: res.data, lastPage: res.meta.last_page, failed: false });
      })
      .catch(() => {
        if (!cancelled) setResult({ key: requestKey, rows: [], lastPage: 1, failed: true });
      });
    return () => {
      cancelled = true;
    };
  }, [tab, month, page, requestKey]);

  const switchTab = (next: Tab) => {
    setTab(next);
    setPage(1);
  };

  const tabs: Tab[] = ['delivered', 'pending', 'canceled'];

  return (
    <section>
      <h2 className="text-xl font-extrabold text-[#0F3D39]">{t.orders.title}</h2>

      <div role="tablist" className="mt-3 flex gap-2 overflow-x-auto">
        {tabs.map((key) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={tab === key}
            onClick={() => switchTab(key)}
            className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007F75] ${
              tab === key ? 'bg-[#0F3D39] text-white' : 'border border-neutral-300 hover:bg-neutral-50'
            }`}
          >
            {t.orders.tabs[key]}
          </button>
        ))}
      </div>

      <div className="mt-4 overflow-x-auto rounded-2xl border border-neutral-200">
        {failed ? (
          <div className="p-5 text-sm">
            <p className="text-red-700">{t.loadError}</p>
            <button type="button" onClick={() => setAttempt((n) => n + 1)} className="mt-2 font-bold text-[#007F75] underline">
              {t.retry}
            </button>
          </div>
        ) : loading ? (
          <p className="p-5 text-sm text-neutral-600" role="status">{t.loading}</p>
        ) : rows.length === 0 ? (
          <p className="p-5 text-sm text-neutral-700">{t.orders.empty[tab]}</p>
        ) : (
          <table className="w-full min-w-[34rem] text-sm">
            <thead>
              <tr className="bg-neutral-50 text-xs font-semibold text-neutral-600">
                <th scope="col" className="px-3 py-2.5 text-start font-semibold">{t.orders.columns.order}</th>
                <th scope="col" className="px-3 py-2.5 text-start font-semibold">{t.orders.columns.date}</th>
                <th scope="col" className="px-3 py-2.5 text-start font-semibold">{t.orders.columns.amount}</th>
                <th scope="col" className="px-3 py-2.5 text-start font-semibold">{t.orders.columns.commission}</th>
                <th scope="col" className="px-3 py-2.5 text-start font-semibold">{t.orders.columns.status}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-neutral-100">
                  <td className="px-3 py-3 font-bold text-[#0F3D39]">
                    <span dir="ltr" className="inline-block">#{row.orderId}</span>
                  </td>
                  <td className="px-3 py-3 text-neutral-700">{formatDate(row.orderDate, lang)}</td>
                  <td className="px-3 py-3">{formatMoney(row.commissionBase, lang, t.currency)}</td>
                  <td className="px-3 py-3 font-bold">{formatMoney(row.amount, lang, t.currency)}</td>
                  <td className="px-3 py-3">
                    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${BADGE_STYLE[row.status]}`}>
                      {t.orders.badge[row.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {lastPage > 1 && (
        <div className="mt-3 flex items-center justify-between gap-3 text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="min-h-11 rounded-full border border-neutral-300 px-4 font-bold disabled:opacity-40"
          >
            {t.orders.previous}
          </button>
          <span className="text-neutral-600">
            {fill(t.orders.page, { page: formatNumber(page, lang), total: formatNumber(lastPage, lang) })}
          </span>
          <button
            type="button"
            disabled={page >= lastPage}
            onClick={() => setPage((p) => p + 1)}
            className="min-h-11 rounded-full border border-neutral-300 px-4 font-bold disabled:opacity-40"
          >
            {t.orders.next}
          </button>
        </div>
      )}
    </section>
  );
}
