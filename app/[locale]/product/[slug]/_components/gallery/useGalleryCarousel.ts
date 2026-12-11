"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import posthog from "@/lib/posthog-client";
import {
  getRtlAwareScrollLeft,
  prefersReducedMotion,
  toLightboxSlides,
  type GalleryMediaItem,
  type MediaViewSource,
} from "./mediaUtils";

const TRACK_THROTTLE_MS = 350;
const DRAG_THRESHOLD_PX = 5;

/**
 * Everything the gallery does that is not drawing: which slide is active, scroll syncing between
 * the main strip and the thumbnails, mouse drag, the lightbox, and the view analytics.
 */
export function useGalleryCarousel(media: GalleryMediaItem[], productId?: number) {
  const scroller = useRef<HTMLDivElement>(null);
  const thumbnailsRef = useRef<HTMLDivElement>(null);
  const thumbnailRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const videoRefs = useRef<Record<number, HTMLVideoElement | null>>({});

  const [active, setActive] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState(-1);
  // The lightbox bundle is only fetched once the shopper first opens it.
  const [lightboxRequested, setLightboxRequested] = useState(false);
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
      setLightboxRequested(true);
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

  return {
    scroller,
    thumbnailsRef,
    thumbnailRefs,
    videoRefs,
    active,
    isDragging,
    lightboxIndex,
    lightboxRequested,
    firstImageIndex,
    slides,
    suppressClickRef,
    goTo,
    openLightbox,
    handleCloseLightbox,
    handleLightboxView,
    handleScroll,
    clearProgrammaticTarget,
    handleMouseDown,
  };
}
