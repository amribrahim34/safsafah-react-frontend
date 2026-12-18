import type { CollaborateCopy } from '@/lib/collaborate';

type OrderStatus = keyof CollaborateCopy['dashboard']['orderStatus'];
type PaymentState = keyof CollaborateCopy['dashboard']['payment'];

// Illustrative figures only, labelled "Example" on the page. Nothing here comes from real data.
const SAMPLE = {
  stats: { orders: 12, earned: 1840, paid: 1200, waiting: 640 },
  rows: [
    { id: 1042, status: 'completed', payment: 'paid', commission: 180 },
    { id: 1047, status: 'completed', payment: 'waiting', commission: 150 },
    { id: 1051, status: 'shipped', payment: 'pending', commission: 210 },
    { id: 1053, status: 'canceled', payment: 'none', commission: 0 },
  ] as { id: number; status: OrderStatus; payment: PaymentState; commission: number }[],
};

const PAYMENT_STYLE: Record<PaymentState, string> = {
  paid: 'bg-[#007F75]/10 text-[#00544E]',
  waiting: 'bg-[#C99A3B]/20 text-[#6B4A0B]',
  pending: 'bg-neutral-100 text-neutral-700',
  none: 'bg-neutral-100 text-neutral-500',
};

export default function DashboardPreview({
  t,
  lang,
}: {
  t: CollaborateCopy['dashboard'];
  lang: 'ar' | 'en';
}) {
  const nf = new Intl.NumberFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US');
  const money = (n: number) => `${nf.format(n)} ${t.currency}`;

  const stats = [
    { label: t.stats.orders, value: nf.format(SAMPLE.stats.orders) },
    { label: t.stats.earned, value: money(SAMPLE.stats.earned) },
    { label: t.stats.paid, value: money(SAMPLE.stats.paid) },
    { label: t.stats.waiting, value: money(SAMPLE.stats.waiting) },
  ];

  return (
    <div className="rounded-3xl bg-white p-4 shadow-lg shadow-[#0F3D39]/10 ring-1 ring-black/5 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-bold text-[#0F3D39]">{t.stats.earned}</span>
        <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-600">
          {t.example}
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-[#F6F1E6] p-3">
            <dt className="text-xs font-medium text-neutral-600">{s.label}</dt>
            <dd className="mt-1 text-lg font-extrabold text-[#0F3D39]">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[30rem] text-sm">
          <thead>
            <tr className="text-start text-xs font-semibold text-neutral-600">
              <th scope="col" className="py-2 pe-3 text-start font-semibold">{t.columns.order}</th>
              <th scope="col" className="py-2 pe-3 text-start font-semibold">{t.columns.status}</th>
              <th scope="col" className="py-2 pe-3 text-start font-semibold">{t.columns.commission}</th>
              <th scope="col" className="py-2 text-start font-semibold">{t.columns.payment}</th>
            </tr>
          </thead>
          <tbody>
            {SAMPLE.rows.map((r) => (
              <tr key={r.id} className="border-t border-neutral-100">
                <td className="py-2.5 pe-3 font-bold text-[#0F3D39]">
                  <span dir="ltr" className="inline-block">#{r.id}</span>
                </td>
                <td className="py-2.5 pe-3 text-neutral-700">{t.orderStatus[r.status]}</td>
                <td className="py-2.5 pe-3 font-semibold">{money(r.commission)}</td>
                <td className="py-2.5">
                  <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${PAYMENT_STYLE[r.payment]}`}>
                    {t.payment[r.payment]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
