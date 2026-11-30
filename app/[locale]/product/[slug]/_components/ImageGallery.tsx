'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ImageOff, Maximize2, Play } from "lucide-react";
import Lightbox, { type Slide } from "yet-another-react-lightbox";
import Video from "yet-another-react-lightbox/plugins/video";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";
import posthog from "@/lib/posthog-client";
import type { BrandColors } from "../types";

export interface GalleryMediaItem {
  type: "image" | "video";
  src: string;
  poster?: string;
  alt: string;
}

interface ImageGalleryProps {
  media: GalleryMediaItem[];
  brand: BrandColors;
  lang?: string;
  productId?: number;
}

type MediaViewSource = "swipe" | "arrow" | "dot" | "thumbnail" | "lightbox";

const TRACK_THROTTLE_MS = 350;
const DRAG_THRESHOLD_PX = 5;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function inferVideoMimeType(url: string): string | undefined {
  const clean = url.split(/[?#]/)[0].toLowerCase();
  if (clean.endsWith(".mp4") || clean.endsWith(".m4v")) return "video/mp4";
  if (clean.endsWith(".webm")) return "video/webm";
  if (clean.endsWith(".ogg") || clean.endsWith(".ogv")) return "video/ogg";
  return undefined;
}

function toLightboxSlides(media: GalleryMediaItem[]): Slide[] {
  return media.map((item) => {
    if (item.type === "video") {
      const mimeType = inferVideoMimeType(item.src);
      return {
        type: "video",
        poster: item.poster,
        sources: [
          {
            src: item.src,
            type: mimeType as string,
          },
        ],
      };
    }

    return {
      type: "image",
      src: item.src,
      alt: item.alt,
    };
  });
}

function getRtlAwareScrollLeft(el: HTMLDivElement, index: number): number {
  const isRtl = getComputedStyle(el).direction === "rtl";
  const offset = index * el.clientWidth;
  return isRtl ? -offset : offset;
}

export default function ImageGallery({
  media,
  brand: _brand,
  lang = "ar",
  productId,
}: ImageGalleryProps) {
  const isAr = lang === "ar";
  const scroller = useRef<HTMLDivElement>(null);
  const thumbnailsRef = useRef<HTMLDivElement>(null);
  const thumbnailRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const videoRefs = useRef<Record<number, HTMLVideoElement | null>>({});

  const [active, setActive] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState(-1);
  const [isDragging, setIsDragging] = useState(false);

  const activeRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lightboxCurrentRef = useRef(0);
  const targetIndexRef = useRef<number | null>(null);
  const programmaticTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const snapRestoreTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const suppressClickRef = useRef(false);
  const suppressClickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const trackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTrackedAtRef = useRef(0);
  const lastTrackedKeyRef = useRef("");

  const firstImageIndex = useMemo(
    () => media.findIndex((item) => item.type === "image"),
    [media]
  );

  const slides = useMemo(() => toLightboxSlides(media), [media]);

  const pauseAllVideos = useCallback((exceptIndex?: number) => {
    Object.entries(videoRefs.current).forEach(([idxStr, video]) => {
      if (video && Number(idxStr) !== exceptIndex && !video.paused) {
        video.pause();
      }
    });
  }, []);

  const trackMediaViewed = useCallback(
    (index: number, source: MediaViewSource) => {
      const item = media[index];
      if (!item) return;

      const key = `${index}:${source}`;
      if (key === lastTrackedKeyRef.current) return;

      const emit = () => {
        lastTrackedAtRef.current = Date.now();
        lastTrackedKeyRef.current = key;
        posthog.capture("product_media_viewed", {
          ...(productId != null ? { product_id: productId } : {}),
          index,
          type: item.type,
          source,
        });
      };

      if (trackTimerRef.current) {
        clearTimeout(trackTimerRef.current);
        trackTimerRef.current = null;
      }

      const elapsed = Date.now() - lastTrackedAtRef.current;
      if (elapsed >= TRACK_THROTTLE_MS) {
        emit();
      } else {
        trackTimerRef.current = setTimeout(emit, TRACK_THROTTLE_MS - elapsed);
      }
    },
    [media, productId]
  );

  const scrollThumbnailIntoView = useCallback((index: number) => {
    const container = thumbnailsRef.current;
    const thumb = thumbnailRefs.current[index];
    if (!container || !thumb) return;

    const cRect = container.getBoundingClientRect();
    const tRect = thumb.getBoundingClientRect();
    const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";

    if (tRect.left < cRect.left) {
      container.scrollBy({ left: tRect.left - cRect.left - 8, behavior });
    } else if (tRect.right > cRect.right) {
      container.scrollBy({ left: tRect.right - cRect.right + 8, behavior });
    }
  }, []);

  const scrollMainTo = useCallback(
    (index: number, behavior: ScrollBehavior = "smooth") => {
      const el = scroller.current;
      if (!el) return;

      const resolvedBehavior: ScrollBehavior = prefersReducedMotion()
        ? "auto"
        : behavior;
      const targetLeft = getRtlAwareScrollLeft(el, index);

      if (resolvedBehavior === "smooth") {
        targetIndexRef.current = index;
        if (programmaticTimerRef.current) clearTimeout(programmaticTimerRef.current);
        programmaticTimerRef.current = setTimeout(() => {
          targetIndexRef.current = null;
        }, 600);
      } else {
        targetIndexRef.current = null;
      }

      el.scrollTo({ left: targetLeft, behavior: resolvedBehavior });
    },
    []
  );

  const goTo = useCallback(
    (
      index: number,
      source: MediaViewSource = "dot",
      behavior: ScrollBehavior = "smooth"
    ) => {
      if (media.length === 0) return;
      const clamped = Math.max(0, Math.min(media.length - 1, index));

      activeRef.current = clamped;
      setActive(clamped);
      pauseAllVideos(clamped);
      scrollMainTo(clamped, behavior);
      scrollThumbnailIntoView(clamped);
      trackMediaViewed(clamped, source);
    },
    [media.length, pauseAllVideos, scrollMainTo, scrollThumbnailIntoView, trackMediaViewed]
  );

  const openLightbox = useCallback(
    (index: number) => {
      pauseAllVideos();
      lightboxCurrentRef.current = index;
      setLightboxIndex(index);
      trackMediaViewed(index, "lightbox");
    },
    [pauseAllVideos, trackMediaViewed]
  );

  const handleCloseLightbox = useCallback(() => {
    const target = lightboxCurrentRef.current;
    setLightboxIndex(-1);
    if (target !== activeRef.current) {
      activeRef.current = target;
      setActive(target);
      scrollMainTo(target, "auto");
      scrollThumbnailIntoView(target);
    }
  }, [scrollMainTo, scrollThumbnailIntoView]);

  const handleLightboxView = useCallback(
    ({ index }: { index: number }) => {
      lightboxCurrentRef.current = index;
      if (index !== activeRef.current) {
        activeRef.current = index;
        setActive(index);
        pauseAllVideos(index);
        scrollMainTo(index, "auto");
        scrollThumbnailIntoView(index);
        trackMediaViewed(index, "lightbox");
      }
    },
    [pauseAllVideos, scrollMainTo, scrollThumbnailIntoView, trackMediaViewed]
  );

  const handleScroll = useCallback(() => {
    if (rafRef.current !== null) return;

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const el = scroller.current;
      if (!el || media.length === 0) return;

      const width = el.clientWidth;
      if (!width) return;

      const nextIndex = Math.max(
        0,
        Math.min(media.length - 1, Math.round(Math.abs(el.scrollLeft) / width))
      );

      if (targetIndexRef.current !== null) {
        if (nextIndex === targetIndexRef.current) {
          targetIndexRef.current = null;
        } else {
          return;
        }
      }

      if (nextIndex !== activeRef.current) {
        activeRef.current = nextIndex;
        setActive(nextIndex);
        pauseAllVideos(nextIndex);
        scrollThumbnailIntoView(nextIndex);
        trackMediaViewed(nextIndex, "swipe");
      }
    });
  }, [media.length, pauseAllVideos, scrollThumbnailIntoView, trackMediaViewed]);

  const clearProgrammaticTarget = useCallback(() => {
    targetIndexRef.current = null;
    if (programmaticTimerRef.current) {
      clearTimeout(programmaticTimerRef.current);
      programmaticTimerRef.current = null;
    }
  }, []);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.button !== 0 || media.length <= 1) return;
      if (
        e.target instanceof Element &&
        e.target.closest("[data-gallery-control], video")
      ) {
        return;
      }

      const el = scroller.current;
      if (!el) return;

      clearProgrammaticTarget();
      if (snapRestoreTimerRef.current) {
        clearTimeout(snapRestoreTimerRef.current);
        snapRestoreTimerRef.current = null;
      }

      const startX = e.clientX;
      const startScrollLeft = el.scrollLeft;
      const width = el.clientWidth;
      const startIndex =
        width > 0
          ? Math.max(0, Math.min(media.length - 1, Math.round(Math.abs(startScrollLeft) / width)))
          : activeRef.current;
      let dragged = false;

      const onMouseMove = (moveEvent: MouseEvent) => {
        const dx = moveEvent.clientX - startX;
        if (!dragged && Math.abs(dx) > DRAG_THRESHOLD_PX) {
          dragged = true;
          isDraggingRef.current = true;
          // Disable snap synchronously before React re-renders so the first move scrolls freely.
          el.style.scrollSnapType = "none";
          setIsDragging(true);
        }
        if (dragged) {
          el.scrollLeft = startScrollLeft - dx;
        }
      };

      const onMouseUp = () => {
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);

        if (!dragged) return;

        // Compute target slide BEFORE re-enabling scroll-snap, otherwise clearing
        // scrollSnapType immediately snaps scrollLeft back to startIndex.
        const currentWidth = el.clientWidth;
        const currentScrollLeft = el.scrollLeft;
        let nextIndex = startIndex;

        if (currentWidth > 0) {
          const scrollDelta = Math.abs(currentScrollLeft) - Math.abs(startScrollLeft);
          const threshold = Math.min(80, currentWidth * 0.15);
          if (Math.abs(scrollDelta) >= currentWidth * 0.5) {
            nextIndex = Math.round(Math.abs(currentScrollLeft) / currentWidth);
          } else if (Math.abs(scrollDelta) > threshold) {
            nextIndex = startIndex + (scrollDelta > 0 ? 1 : -1);
          }
          nextIndex = Math.max(0, Math.min(media.length - 1, nextIndex));
        }

        suppressClickRef.current = true;
        if (suppressClickTimerRef.current) clearTimeout(suppressClickTimerRef.current);
        suppressClickTimerRef.current = setTimeout(() => {
          suppressClickRef.current = false;
        }, 50);

        goTo(nextIndex, "swipe", "smooth");

        const restoreSnap = () => {
          isDraggingRef.current = false;
          el.style.scrollSnapType = "";
          setIsDragging(false);
        };

        if (prefersReducedMotion()) {
          restoreSnap();
        } else {
          snapRestoreTimerRef.current = setTimeout(restoreSnap, 450);
        }
      };

      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
    },
    [clearProgrammaticTarget, goTo, media.length]
  );

  // Keep current slide aligned when viewport or container resizes
  useEffect(() => {
    const el = scroller.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      if (isDraggingRef.current || media.length <= 1) return;
      el.scrollTo({
        left: getRtlAwareScrollLeft(el, activeRef.current),
        behavior: "auto",
      });
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, [media.length]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (programmaticTimerRef.current) clearTimeout(programmaticTimerRef.current);
      if (snapRestoreTimerRef.current) clearTimeout(snapRestoreTimerRef.current);
      if (suppressClickTimerRef.current) clearTimeout(suppressClickTimerRef.current);
      if (trackTimerRef.current) clearTimeout(trackTimerRef.current);
    };
  }, []);

  if (media.length === 0) {
    return (
      <div
        role="img"
        aria-label={isAr ? "لا توجد صورة للمنتج" : "No product image"}
        className="w-full aspect-square max-h-[56vh] md:max-h-[64vh] rounded-3xl bg-neutral-50 border border-neutral-100 flex items-center justify-center text-neutral-300"
      >
        <ImageOff className="w-12 h-12" aria-hidden="true" />
      </div>
    );
  }

  const activeMedia = media[active];
  const hasMultiple = media.length > 1;

  return (
    <div>
      {/* Main viewport wrapper (keeps arrows & dots fixed while slides scroll) */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={isAr ? "معرض صور وفيديو المنتج" : "Product media gallery"}
        className="relative rounded-3xl overflow-hidden"
      >
        {/* Pointer drag-to-scroll enhancement; keyboard users navigate via the arrow/dot/thumbnail buttons. */}
        {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
        <div
          ref={scroller}
          onScroll={handleScroll}
          onTouchStart={clearProgrammaticTarget}
          onWheel={clearProgrammaticTarget}
          onMouseDown={handleMouseDown}
          className={`w-full aspect-square max-h-[56vh] md:max-h-[64vh] overflow-x-auto overflow-y-hidden flex no-scrollbar ${
            isDragging
              ? "snap-none cursor-grabbing select-none"
              : "snap-x snap-mandatory"
          }`}
        >
          {media.map((item, i) =>
            item.type === "video" ? (
              <div
                key={`${item.type}:${item.src}:${i}`}
                className="w-full h-full shrink-0 snap-start relative bg-neutral-950/5"
              >
                {/* Product showcase videos from the API do not include separate VTT caption files. */}
                {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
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
                    openLightbox(i);
                  }}
                  aria-label={
                    isAr
                      ? `عرض الفيديو ${i + 1} بملء الشاشة`
                      : `Open video ${i + 1} in fullscreen`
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
                  openLightbox(i);
                }}
                aria-label={
                  isAr
                    ? `تكبير الصورة ${i + 1}: ${item.alt}`
                    : `Zoom image ${i + 1}: ${item.alt}`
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
            )
          )}
        </div>

        {/* Desktop Prev / Next arrows */}
        {hasMultiple && (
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
              className="hidden md:flex items-center justify-center absolute start-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-neutral-800 border border-neutral-200/70 shadow-md backdrop-blur-xs transition-all disabled:opacity-0 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
            >
              {isAr ? (
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              ) : (
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              )}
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
              className="hidden md:flex items-center justify-center absolute end-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-neutral-800 border border-neutral-200/70 shadow-md backdrop-blur-xs transition-all disabled:opacity-0 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
            >
              {isAr ? (
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              ) : (
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </>
        )}

        {/* Dot indicators (lifted above native video controls when a video is active) */}
        {hasMultiple && (
          <div
            data-gallery-control
            className={`absolute inset-x-0 flex justify-center z-10 pointer-events-none transition-[bottom] duration-200 ${
              activeMedia?.type === "video" ? "bottom-14" : "bottom-3"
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
                  aria-label={
                    item.type === "video"
                      ? isAr
                        ? `الانتقال إلى الفيديو ${i + 1} من ${media.length}`
                        : `Go to video ${i + 1} of ${media.length}`
                      : isAr
                        ? `الانتقال إلى الصورة ${i + 1} من ${media.length}`
                        : `Go to image ${i + 1} of ${media.length}`
                  }
                  aria-current={i === active ? "true" : undefined}
                  className={`w-2 h-2 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-1 focus-visible:ring-offset-black/40 ${
                    i === active ? "bg-white" : "bg-white/50 hover:bg-white/75"
                  }`}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {hasMultiple && (
        <div
          ref={thumbnailsRef}
          className="mt-3 flex gap-2 overflow-x-auto no-scrollbar p-0.5"
        >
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
                aria-label={
                  item.type === "video"
                    ? isAr
                      ? `عرض الفيديو ${i + 1} من ${media.length}`
                      : `View video ${i + 1} of ${media.length}`
                    : isAr
                      ? `عرض الصورة ${i + 1} من ${media.length}`
                      : `View image ${i + 1} of ${media.length}`
                }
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
      )}

      {/* Lightbox with Zoom (images) and Video plugin */}
      <Lightbox
        open={lightboxIndex >= 0}
        index={lightboxIndex >= 0 ? lightboxIndex : 0}
        close={handleCloseLightbox}
        slides={slides}
        plugins={[Zoom, Video]}
        carousel={{ finite: !hasMultiple }}
        zoom={{
          scrollToZoom: true,
          maxZoomPixelRatio: 3,
          doubleClickMaxStops: 2,
          pinchZoomV4: true,
        }}
        video={{
          controls: true,
          playsInline: true,
          autoPlay: false,
          preload: "metadata",
        }}
        render={{
          buttonPrev: !hasMultiple ? () => null : undefined,
          buttonNext: !hasMultiple ? () => null : undefined,
        }}
        on={{
          view: handleLightboxView,
        }}
        labels={
          isAr
            ? {
                Previous: "السابق",
                Next: "التالي",
                Close: "إغلاق",
                "Zoom in": "تكبير",
                "Zoom out": "تصغير",
                "Photo gallery": "معرض المنتج",
                Lightbox: "عرض مكبر",
                "{index} of {total}": "{index} من {total}",
              }
            : undefined
        }
      />
    </div>
  );
}
