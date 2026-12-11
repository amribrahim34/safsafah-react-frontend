import { ChevronLeft, ChevronRight } from "lucide-react";
import type { GalleryMediaItem, MediaViewSource } from "./mediaUtils";

const ARROW_CLASS =
  "hidden md:flex items-center justify-center absolute top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-neutral-800 border border-neutral-200/70 shadow-md backdrop-blur-xs transition-all disabled:opacity-0 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900";

interface GalleryControlsProps {
  media: GalleryMediaItem[];
  isAr: boolean;
  active: number;
  goTo: (index: number, source?: MediaViewSource) => void;
}

/** Desktop previous/next arrows and the dot indicators laid over the main strip. */
export function GalleryControls({ media, isAr, active, goTo }: GalleryControlsProps) {
  const PrevIcon = isAr ? ChevronRight : ChevronLeft;
  const NextIcon = isAr ? ChevronLeft : ChevronRight;

  return (
    <>
      <button
        type="button"
        data-gallery-control
        disabled={active === 0}
        onClick={(e) => {
          e.stopPropagation();
          goTo(active - 1, "arrow");
        }}
        aria-label={isAr ? "الوسائط السابقة" : "Previous media"}
        className={`${ARROW_CLASS} start-3`}
      >
        <PrevIcon className="w-5 h-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        data-gallery-control
        disabled={active === media.length - 1}
        onClick={(e) => {
          e.stopPropagation();
          goTo(active + 1, "arrow");
        }}
        aria-label={isAr ? "الوسائط التالية" : "Next media"}
        className={`${ARROW_CLASS} end-3`}
      >
        <NextIcon className="w-5 h-5" aria-hidden="true" />
      </button>

      {/* Dots sit above the native video controls when a video is active. */}
      <div
        data-gallery-control
        className={`absolute inset-x-0 flex justify-center z-10 pointer-events-none transition-[bottom] duration-200 ${
          media[active]?.type === "video" ? "bottom-14" : "bottom-3"
        }`}
      >
        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-black/25 backdrop-blur-xs pointer-events-auto">
          {media.map((item, i) => (
            <button
              key={`dot:${i}`}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goTo(i, "dot");
              }}
              aria-label={mediaLabel(item, i, media.length, isAr, "go")}
              aria-current={i === active ? "true" : undefined}
              className={`w-2 h-2 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-1 focus-visible:ring-offset-black/40 ${
                i === active ? "bg-white" : "bg-white/50 hover:bg-white/75"
              }`}
            />
          ))}
        </div>
      </div>
    </>
  );
}

/** Screen-reader label for a dot ("go") or thumbnail ("view"). */
export function mediaLabel(
  item: GalleryMediaItem,
  index: number,
  total: number,
  isAr: boolean,
  action: "go" | "view",
): string {
  const n = index + 1;
  const isVideo = item.type === "video";
  if (isAr) {
    const noun = isVideo ? "الفيديو" : "الصورة";
    return action === "go"
      ? `الانتقال إلى ${noun} ${n} من ${total}`
      : `عرض ${noun} ${n} من ${total}`;
  }
  const noun = isVideo ? "video" : "image";
  return action === "go" ? `Go to ${noun} ${n} of ${total}` : `View ${noun} ${n} of ${total}`;
}
