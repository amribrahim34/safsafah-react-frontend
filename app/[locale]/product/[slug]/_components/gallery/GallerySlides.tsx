import type { MouseEvent, MutableRefObject, RefObject } from "react";
import Image from "next/image";
import { Maximize2 } from "lucide-react";
import type { GalleryMediaItem } from "./mediaUtils";
import { getFixedT } from '@/lib/i18n-helpers';

interface GallerySlidesProps {
  media: GalleryMediaItem[];
  lang: string;
  active: number;
  isDragging: boolean;
  firstImageIndex: number;
  scroller: RefObject<HTMLDivElement | null>;
  videoRefs: MutableRefObject<Record<number, HTMLVideoElement | null>>;
  suppressClickRef: MutableRefObject<boolean>;
  onScroll: () => void;
  onInteractionStart: () => void;
  onMouseDown: (e: MouseEvent<HTMLDivElement>) => void;
  onOpen: (index: number) => void;
}

/** The scrolling strip of full-size images and videos. */
export function GallerySlides({
  media,
  lang,
  active,
  isDragging,
  firstImageIndex,
  scroller,
  videoRefs,
  suppressClickRef,
  onScroll,
  onInteractionStart,
  onMouseDown,
  onOpen,
}: GallerySlidesProps) {
  const t = getFixedT(lang, 'productUi');
  return (
    // Pointer drag-to-scroll enhancement; keyboard users navigate via the arrow/dot/thumbnail buttons.
    <div
      ref={scroller}
      onScroll={onScroll}
      onTouchStart={onInteractionStart}
      onWheel={onInteractionStart}
      onMouseDown={onMouseDown}
      className={`w-full h-[25vh] md:h-auto md:aspect-square md:max-h-[64vh] overflow-x-auto overflow-y-hidden flex no-scrollbar ${
        isDragging ? "snap-none cursor-grabbing select-none" : "snap-x snap-mandatory"
      }`}
    >
      {media.map((item, i) =>
        item.type === "video" ? (
          <div
            key={`${item.type}:${item.src}:${i}`}
            className="w-full h-full shrink-0 snap-start relative bg-neutral-950/5"
          >
            {/* Product showcase videos from the API do not include separate VTT caption files. */}
            <video
              ref={(el) => {
                videoRefs.current[i] = el;
              }}
              src={item.src}
              controls
              playsInline
              preload={i === active ? "metadata" : "none"}
              poster={item.poster || undefined}
              aria-label={item.alt}
              className="w-full h-full object-contain"
            />
            <button
              type="button"
              data-gallery-control
              onClick={(e) => {
                e.stopPropagation();
                onOpen(i);
              }}
              aria-label={
                t('gallery.openVideoFullscreen', { n: i + 1 })
              }
              className="absolute top-3 end-3 z-10 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-xs flex items-center justify-center shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900"
            >
              <Maximize2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            key={`${item.type}:${item.src}:${i}`}
            type="button"
            onClick={() => {
              if (suppressClickRef.current) return;
              onOpen(i);
            }}
            aria-label={
              t('gallery.zoomImage', { n: i + 1, alt: item.alt })
            }
            className="w-full h-full shrink-0 snap-start relative block p-0 border-0 bg-transparent cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-900"
          >
            <Image
              src={item.src}
              alt={item.alt}
              fill
              preload={i === firstImageIndex}
              fetchPriority={i === firstImageIndex ? "high" : undefined}
              loading={i === firstImageIndex ? undefined : "lazy"}
              draggable={false}
              className="object-contain select-none"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </button>
        ),
      )}
    </div>
  );
}
