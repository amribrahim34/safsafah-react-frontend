import React from 'react';
import Image from 'next/image';

/** Our own 1080x1350 product images. Their text is Arabic, so English pages do not show them. */
export function LandingPosters({ posters }: { posters: { src: string; alt: string }[] }) {
  return (
    <section className="py-8 sm:py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible">
          {posters.map((poster) => (
            <Image
              key={poster.src}
              src={poster.src}
              alt={poster.alt}
              width={1080}
              height={1350}
              sizes="(max-width: 639px) 85vw, 430px"
              className="h-auto w-[85%] shrink-0 snap-start rounded-3xl border border-neutral-200 sm:w-full"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default LandingPosters;
