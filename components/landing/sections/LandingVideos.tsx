'use client';

import React, { useEffect, useRef, useState } from 'react';
import { preconnect } from 'react-dom';
import { Play } from 'lucide-react';
import { pick } from '../pick';
import type { Bilingual, LandingLang } from '../types';

/** A video on the page. Only the thumbnail loads until the shopper presses play. */
export type LandingVideoItem = {
  caption: Bilingual;
  /** Who made it, shown under the caption. */
  creator: string;
  /** The original post. When given, the creator's name links to it. */
  creatorUrl?: string;
} & (
  // `start` is the second the product comes up, in a video that covers more than one.
  | { kind: 'youtube'; id: string; title: string; start?: number }
  // A file in /public, e.g. an influencer clip. Always host clips ourselves: Google Drive's
  // embedded player is slow and breaks on phones.
  | { kind: 'file'; src: string; poster: string; vertical?: boolean }
);

interface LandingVideosProps {
  lang: LandingLang;
  title: Bilingual;
  note?: Bilingual;
  videos: LandingVideoItem[];
}

/** Opens the connections YouTube needs ahead of the tap, so the player appears sooner. */
function warmUpYouTube() {
  preconnect('https://www.youtube-nocookie.com');
  preconnect('https://www.google.com');
  preconnect('https://googlevideo.com');
}

function VideoCard({ video, lang }: { video: LandingVideoItem; lang: LandingLang }) {
  const [playing, setPlaying] = useState(false);
  const card = useRef<HTMLDivElement>(null);

  // Warm up as the video nears the screen: shoppers who never scroll there download nothing extra.
  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        warmUpYouTube();
        observer.disconnect();
      },
      { rootMargin: '600px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  if (video.kind === 'file') {
    return (
      <video
        src={video.src}
        poster={video.poster}
        controls
        playsInline
        preload="none"
        className={`${video.vertical ? 'aspect-[9/16]' : 'aspect-video'} w-full rounded-2xl bg-neutral-900 object-cover`}
      />
    );
  }

  const label = video.title;
  const src = `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&playsinline=1${video.start ? `&start=${video.start}` : ''}`;
  const poster = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;

  return (
    <div ref={card} onPointerDown={warmUpYouTube} className="aspect-video relative w-full overflow-hidden rounded-2xl bg-neutral-900">
      {playing ? (
        <iframe
          src={src}
          title={label}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`${lang === 'ar' ? 'شغّل الفيديو' : 'Play video'}: ${label}`}
          className="group absolute inset-0 flex h-full w-full cursor-pointer items-center justify-center"
        >
          {/* A plain <img>: a third-party thumbnail that only needs to load lazily, not be optimised. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={poster} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-90" />
          <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-teal-700 text-white shadow-lg transition group-hover:scale-105 group-active:scale-95">
            <Play className="h-6 w-6 translate-x-0.5 rtl:-translate-x-0.5 fill-current" aria-hidden="true" />
          </span>
        </button>
      )}
    </div>
  );
}

/** Reviews and how-to videos, swiped sideways on a phone. Renders nothing until there are videos. */
export function LandingVideos({ lang, title, note, videos }: LandingVideosProps) {
  if (videos.length === 0) return null;

  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-3xl font-black text-teal-900 text-balance">{pick(lang, title)}</h2>
        {note && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600">{pick(lang, note)}</p>}
        <div className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3">
          {videos.map((video) => (
            <figure
              key={video.kind === 'file' ? video.src : video.id}
              className={`${video.kind === 'file' && video.vertical ? 'w-56 sm:w-60' : 'w-[85%] sm:w-96'} shrink-0 snap-start`}
            >
              <VideoCard video={video} lang={lang} />
              <figcaption className="mt-2 text-sm leading-relaxed text-neutral-700">
                {pick(lang, video.caption)}
                <span className="mt-0.5 block text-xs text-neutral-500" dir="auto">
                  {video.creatorUrl ? (
                    <a href={video.creatorUrl} target="_blank" rel="noopener noreferrer nofollow" className="underline underline-offset-2 hover:text-neutral-800">
                      {video.creator}
                    </a>
                  ) : (
                    video.creator
                  )}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export default LandingVideos;
