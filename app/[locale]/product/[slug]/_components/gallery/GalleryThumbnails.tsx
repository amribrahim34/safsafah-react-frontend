import type { MutableRefObject, RefObject } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { mediaLabel } from "./GalleryControls";
import type { GalleryMediaItem, MediaViewSource } from "./mediaUtils";

interface GalleryThumbnailsProps {
  media: GalleryMediaItem[];
  lang: string;
  active: number;
  containerRef: RefObject<HTMLDivElement | null>;
  thumbnailRefs: MutableRefObject<Array<HTMLButtonElement | null>>;
  goTo: (index: number, source?: MediaViewSource) => void;
}

/** Row of small previews under the main strip. */
export function GalleryThumbnails({
  media,
  lang,
  active,
  containerRef,
  thumbnailRefs,
  goTo,
}: GalleryThumbnailsProps) {
  return (
    <div ref={containerRef} className="mt-3 hidden md:flex gap-2 overflow-x-auto no-scrollbar p-0.5">
      {media.map((item, i) => {
        const isSelected = i === active;
        return (
          <button
            key={`thumb:${item.type}:${item.src}:${i}`}
            ref={(el) => {
              thumbnailRefs.current[i] = el;
            }}
            type="button"
            onClick={() => goTo(i, "thumbnail")}
            aria-label={mediaLabel(item, i, media.length, lang, "view")}
            aria-pressed={isSelected}
            className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border transition-colors relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-1 ${
              isSelected
                ? "border-neutral-900 ring-1 ring-neutral-900"
                : "border-neutral-200 hover:border-neutral-400"
            }`}
          >
            {item.type === "video" ? (
              <>
                {item.poster ? (
                  <Image
                    src={item.poster}
                    alt={item.alt}
                    fill
                    loading="lazy"
                    className="object-cover"
                    sizes="64px"
                  />
                ) : (
                  <div className="w-full h-full bg-neutral-100" aria-hidden="true" />
                )}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 flex items-center justify-center bg-black/25"
                >
                  <span className="w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center shadow-xs">
                    <Play className="w-3.5 h-3.5 fill-current ms-0.5" />
                  </span>
                </span>
              </>
            ) : (
              <Image
                src={item.src}
                alt={item.alt}
                fill
                loading="lazy"
                className="object-cover"
                sizes="64px"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
