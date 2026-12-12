'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { collaboratorService } from '@/lib/api/services';
import { COLLABORATE_APPLY_PATH, fill, getCollaboratorPortalCopy } from '@/lib/collaborate';
import { dirFor } from '@/lib/locale-codes';
import { getLocalizedPath, useLocale } from '@/lib/locale-navigation';
import { useDir } from '@/hooks/useDir';
import { useRequireLogin } from '@/hooks/useRequireLogin';
import LoginRequired from '@/components/auth/LoginRequired';
import { useAppSelector } from '@/store/hooks';
import type { Collaborator, CollaboratorStats } from '@/types/models/collaborator';
import CodeAndRate from './_components/CodeAndRate';
import OrdersPanel from './_components/OrdersPanel';
import PayoutDetailsForm from './_components/PayoutDetailsForm';
import PayoutsPanel from './_components/PayoutsPanel';
import StatsGrid from './_components/StatsGrid';
import StatusNotice from './_components/StatusNotice';
import { currentMonth } from './_lib/format';

export default function CollaboratorDashboardPage() {
  const lang = useLocale();
  useDir();
  const dir = dirFor(lang === 'ar');
  const t = getCollaboratorPortalCopy(lang).dashboard;
  const { ready, needsLogin } = useRequireLogin();
  const user = useAppSelector((state) => state.auth.user);

  const [month, setMonth] = useState(currentMonth());
  const [collaborator, setCollaborator] = useState<Collaborator | null>(null);
  const [stats, setStats] = useState<CollaboratorStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    collaboratorService
      .getProfile(month)
      .then((result) => {
        if (cancelled) return;
        setCollaborator(result.data);
        setStats(result.stats ?? null);
        setFailed(false);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setFailed(true);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [ready, month, attempt]);

  const retry = () => {
    setLoading(true);
    setAttempt((n) => n + 1);
  };

  const shell = (children: React.ReactNode) => (
    <div className="min-h-screen bg-white text-neutral-900" dir={dir}>
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 md:py-12">{children}</main>
    </div>
  );

  if (needsLogin) {
    return <LoginRequired />;
  }

  if (!ready || loading) {
    return shell(<p className="py-20 text-center text-neutral-600" role="status">{t.loading}</p>);
  }

  if (failed) {
    return shell(
      <div className="py-16 text-center">
        <p className="text-red-700">{t.loadError}</p>
        <button type="button" onClick={retry} className="mt-3 font-bold text-[#007F75] underline">
          {t.retry}
        </button>
      </div>,
    );
  }

  const applyHref = getLocalizedPath(COLLABORATE_APPLY_PATH, lang);

  if (!collaborator) {
    return shell(
      <section className="rounded-3xl border border-neutral-200 p-6 md:p-8">
        <h1 className="text-2xl font-extrabold text-[#0F3D39]">{t.notApplied.title}</h1>
        <p className="mt-2 max-w-xl leading-relaxed text-neutral-700">{t.notApplied.body}</p>
        <Link
          href={applyHref}
          className="mt-5 inline-flex min-h-12 items-center rounded-full bg-[#0F3D39] px-6 py-3 font-bold text-white hover:bg-[#007F75] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007F75]"
        >
          {t.notApplied.cta}
        </Link>
      </section>,
    );
  }

  return shell(
    <>
      <header>
        <h1 className="text-2xl font-extrabold text-[#0F3D39] md:text-3xl">{t.title}</h1>
        {user?.name && <p className="mt-1 text-neutral-600">{fill(t.hello, { name: user.name })}</p>}
      </header>

      {collaborator.status !== 'ACTIVE' && (
        <StatusNotice status={collaborator.status} t={t.status} lang={lang} />
      )}

      {collaborator.status === 'ACTIVE' && (
        <>
          <CodeAndRate collaborator={collaborator} t={t} lang={lang} />
          {stats && <StatsGrid stats={stats} month={month} onMonthChange={setMonth} t={t} lang={lang} />}
          <OrdersPanel key={month} month={month} t={t} lang={lang} />
          <PayoutsPanel t={t} lang={lang} refreshKey={String(stats?.totalPaid ?? 0)} />
        </>
      )}

      {collaborator.status !== 'REJECTED' && (
        <PayoutDetailsForm collaborator={collaborator} t={t.payoutDetails} onSaved={setCollaborator} />
      )}

      {collaborator.status === 'ACTIVE' && <p className="text-sm text-neutral-600">{t.explainer}</p>}
    </>,
  );
}
