'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { collaboratorService } from '@/lib/api/services';
import { COLLABORATOR_DASHBOARD_PATH, getCollaboratorPortalCopy } from '@/lib/collaborate';
import { getLocalizedPath, type Locale } from '@/lib/localized-path';

/** Shown only to people who joined the collaboration program, so they can find their dashboard. */
export default function CollaboratorLink({ lang }: { lang: Locale }) {
  const [isCollaborator, setIsCollaborator] = useState(false);

  useEffect(() => {
    let cancelled = false;
    collaboratorService
      .getProfile()
      .then(({ data }) => !cancelled && setIsCollaborator(Boolean(data)))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!isCollaborator) return null;
  const t = getCollaboratorPortalCopy(lang).accountLink;

  return (
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#007F75]/25 bg-[#007F75]/[0.06] p-4">
      <div>
        <div className="text-lg font-extrabold text-[#0F3D39]">{t.title}</div>
        <p className="text-sm text-neutral-700">{t.body}</p>
      </div>
      <Link
        href={getLocalizedPath(COLLABORATOR_DASHBOARD_PATH, lang)}
        className="inline-flex min-h-11 items-center rounded-full bg-[#0F3D39] px-5 font-bold text-white hover:bg-[#007F75] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007F75]"
      >
        {t.cta}
      </Link>
    </section>
  );
}
