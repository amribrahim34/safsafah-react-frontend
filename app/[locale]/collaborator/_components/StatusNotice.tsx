import Link from 'next/link';
import { COLLABORATE_APPLY_PATH, type CollaboratorPortalCopy } from '@/lib/collaborate';
import { getLocalizedPath, type Locale } from '@/lib/localized-path';
import type { CollaboratorStatus } from '@/types/models/collaborator';

type Notice = Exclude<CollaboratorStatus, 'ACTIVE'>;

/** Explains where an application stands when the collaborator is not active. */
export default function StatusNotice({
  status,
  t,
  lang,
}: {
  status: Notice;
  t: CollaboratorPortalCopy['dashboard']['status'];
  lang: Locale;
}) {
  const copy = t[status];
  const tone =
    status === 'PENDING'
      ? 'border-[#C99A3B]/40 bg-[#EADBC0]/40'
      : status === 'REJECTED'
        ? 'border-red-200 bg-red-50'
        : 'border-neutral-300 bg-neutral-50';

  return (
    <section role="status" className={`rounded-3xl border p-5 md:p-6 ${tone}`}>
      <h2 className="text-lg font-extrabold text-[#0F3D39]">{copy.title}</h2>
      <p className="mt-1.5 max-w-2xl leading-relaxed text-neutral-800">{copy.body}</p>
      {status === 'REJECTED' && 'cta' in copy && (
        <Link
          href={getLocalizedPath(COLLABORATE_APPLY_PATH, lang)}
          className="mt-4 inline-flex min-h-11 items-center rounded-full bg-[#0F3D39] px-5 py-2 font-bold text-white hover:bg-[#007F75] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007F75]"
        >
          {copy.cta}
        </Link>
      )}
    </section>
  );
}
