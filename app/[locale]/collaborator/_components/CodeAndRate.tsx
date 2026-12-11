'use client';

import { useState } from 'react';
import { fill, type CollaboratorPortalCopy } from '@/lib/collaborate';
import type { Locale } from '@/lib/localized-path';
import type { Collaborator } from '@/types/models/collaborator';
import { formatNumber } from '../_lib/format';

export default function CodeAndRate({
  collaborator,
  t,
  lang,
}: {
  collaborator: Collaborator;
  t: CollaboratorPortalCopy['dashboard'];
  lang: Locale;
}) {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      window.setTimeout(() => setCopied(null), 2000);
    } catch {
      // Clipboard is blocked (e.g. insecure context): the code stays visible to copy by hand.
    }
  };

  const discountText = (code: Collaborator['promoCodes'][number]) => {
    if (code.discount == null) return null;
    const value = formatNumber(code.discount, lang);
    return code.isPercent ? fill(t.code.percentOff, { value }) : fill(t.code.amountOff, { value });
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
      <section className="min-w-0 rounded-3xl bg-[#0F3D39] p-5 text-white md:col-span-7 md:p-6">
        <h2 className="text-sm font-bold text-white/80">{t.code.title}</h2>
        {collaborator.promoCodes.length === 0 ? (
          <p className="mt-3 leading-relaxed text-white/90">{t.code.none}</p>
        ) : (
          <ul className="mt-3 space-y-4">
            {collaborator.promoCodes.map((code) => {
              const discount = discountText(code);
              return (
                <li key={code.id}>
                  <div className="flex flex-wrap items-center gap-3">
                    <span dir="ltr" className="text-3xl font-black tracking-wide [unicode-bidi:isolate] sm:text-4xl">
                      {code.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => copy(code.code)}
                      className="min-h-10 rounded-full border border-white/40 px-4 text-sm font-bold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      {copied === code.code ? t.code.copied : t.code.copy}
                    </button>
                    {!code.active && (
                      <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">{t.code.inactive}</span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm text-white/85">
                    {discount && fill(t.code.followersGet, { value: discount })}
                    {discount && ' · '}
                    {fill(t.code.used, { count: formatNumber(code.timesUsed, lang) })}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="min-w-0 rounded-3xl bg-[#EADBC0]/55 p-5 md:col-span-5 md:p-6">
        <h2 className="text-sm font-bold text-[#0F3D39]/80">{t.rate.title}</h2>
        <p className="mt-2 text-4xl font-black text-[#0F3D39]">
          {formatNumber(collaborator.commissionRate, lang)}%
        </p>
        <p className="mt-2 text-sm leading-relaxed text-neutral-800">
          {fill(t.rate.body, { rate: formatNumber(collaborator.commissionRate, lang) })}
        </p>
      </section>
    </div>
  );
}
