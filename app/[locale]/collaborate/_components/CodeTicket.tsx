import type { CollaborateCopy } from '@/lib/collaborate';

/**
 * The page's one memorable object: a promo code ticket that shows both sides of the deal,
 * what a follower gets and what the collaborator earns.
 */
export default function CodeTicket({ t }: { t: CollaborateCopy['hero']['ticket'] }) {
  return (
    <div className="w-full max-w-xs rounded-2xl bg-white text-[#0F3D39] shadow-xl shadow-black/25 ring-1 ring-black/5">
      <div className="px-5 pt-4 pb-3">
        <p className="text-xs font-semibold text-neutral-600">{t.label}</p>
        <p className="mt-1 text-start text-3xl font-black tracking-wide text-[#007F75] [unicode-bidi:isolate] sm:text-4xl">
          {t.code}
        </p>
      </div>
      <div className="border-t-2 border-dashed border-[#EADBC0]" aria-hidden="true" />
      <ul className="space-y-1.5 px-5 py-3 text-sm font-semibold">
        <li className="flex items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#007F75]" aria-hidden="true" />
          {t.followers}
        </li>
        <li className="flex items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#C99A3B]" aria-hidden="true" />
          {t.you}
        </li>
      </ul>
    </div>
  );
}
