import React from 'react';
import Image from 'next/image';
import { Droplets, Palette, ShieldCheck, Sparkles } from 'lucide-react';
import { pick } from '@/components/landing/pick';
import type { LandingLang } from '@/components/landing/types';
import { BENEFITS_COPY } from '../_data/karseellCopy';
import { OrderButton } from './OrderButton';

const ICONS = { tone: Palette, soft: Droplets, shine: Sparkles, safe: ShieldCheck } as Record<string, typeof Palette>;

/** The cream itself beside the four things it is for. */
export function Benefits({ lang, orderable }: { lang: LandingLang; orderable: boolean }) {
  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-8 lg:grid-cols-2 lg:gap-14 items-center">
        <figure>
          <Image
            src="/products/karseell-purple-mask/texture.jpg"
            alt={pick(lang, BENEFITS_COPY.imageAlt)}
            width={608}
            height={760}
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="mx-auto w-full max-w-md rounded-3xl"
          />
          <figcaption className="mt-2 text-center text-xs text-neutral-500">
            {pick(lang, BENEFITS_COPY.imageCaption)}
          </figcaption>
        </figure>

        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-teal-900">{pick(lang, BENEFITS_COPY.title)}</h2>
          <ul className="mt-6 space-y-5">
            {BENEFITS_COPY.items.map((item) => {
              const Icon = ICONS[item.id];
              return (
                <li key={item.id} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-800">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-base sm:text-lg font-extrabold text-neutral-900">
                      {pick(lang, item.title)}
                    </span>
                    <span className="block text-sm leading-relaxed text-neutral-600">{pick(lang, item.body)}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          {orderable && (
            <div className="mt-8">
              <OrderButton lang={lang} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
