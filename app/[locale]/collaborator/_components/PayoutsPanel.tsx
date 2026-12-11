'use client';

import { useEffect, useState } from 'react';
import { collaboratorService } from '@/lib/api/services';
import type { CollaboratorPortalCopy } from '@/lib/collaborate';
import type { Locale } from '@/lib/localized-path';
import type { CollaboratorPayout } from '@/types/models/collaborator';
import { formatDate, formatMoney } from '../_lib/format';

export default function PayoutsPanel({
  t,
  lang,
  refreshKey,
}: {
  t: CollaboratorPortalCopy['dashboard'];
  lang: Locale;
  /** Changes when the data behind the dashboard changes, to reload the list. */
  refreshKey: string;
}) {
  const [payouts, setPayouts] = useState<CollaboratorPayout[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    collaboratorService
      .getPayouts()
      .then((result) => !cancelled && setPayouts(result.data))
      .catch(() => !cancelled && setPayouts([]));
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  return (
    <section>
      <h2 className="text-xl font-extrabold text-[#0F3D39]">{t.payouts.title}</h2>
      {payouts && payouts.length === 0 ? (
        <p className="mt-3 text-sm text-neutral-700">{t.payouts.empty}</p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-2xl border border-neutral-200">
          <table className="w-full min-w-[26rem] text-sm">
            <thead>
              <tr className="bg-neutral-50 text-xs font-semibold text-neutral-600">
                <th scope="col" className="px-3 py-2.5 text-start font-semibold">{t.payouts.columns.date}</th>
                <th scope="col" className="px-3 py-2.5 text-start font-semibold">{t.payouts.columns.amount}</th>
                <th scope="col" className="px-3 py-2.5 text-start font-semibold">{t.payouts.columns.method}</th>
                <th scope="col" className="px-3 py-2.5 text-start font-semibold">{t.payouts.columns.reference}</th>
              </tr>
            </thead>
            <tbody>
              {(payouts ?? []).map((p) => (
                <tr key={p.id} className="border-t border-neutral-100">
                  <td className="px-3 py-3">{formatDate(p.paidAt, lang)}</td>
                  <td className="px-3 py-3 font-bold">{formatMoney(p.amount, lang, t.currency)}</td>
                  <td className="px-3 py-3">{p.method ?? '—'}</td>
                  <td className="px-3 py-3"><span dir="ltr" className="inline-block">{p.reference ?? '—'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
