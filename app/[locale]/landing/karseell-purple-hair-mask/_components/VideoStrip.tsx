import React from 'react';
import { pick } from '@/components/landing/pick';
import type { LandingLang } from '@/components/landing/types';
import { KARSEELL_VIDEOS, VIDEO_COPY } from '../_data/karseellCopy';

/** Customer videos, swiped sideways on a phone. Renders nothing until there are videos. */
export function VideoStrip({ lang }: { lang: LandingLang }) {
  if (KARSEELL_VIDEOS.length === 0) return null;

  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-3xl font-black text-teal-900">{pick(lang, VIDEO_COPY.title)}</h2>
        <div className="mt-6 flex snap-x gap-4 overflow-x-auto pb-3">
          {KARSEELL_VIDEOS.map((video) => (
            <figure key={video.src} className="w-64 shrink-0 snap-start">
              <video
                src={video.src}
                poster={video.poster}
                controls
                playsInline
                preload="none"
                className="aspect-[9/16] w-full rounded-2xl bg-neutral-900 object-cover"
              />
              <figcaption className="mt-2 text-sm text-neutral-600">{pick(lang, video.caption)}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
