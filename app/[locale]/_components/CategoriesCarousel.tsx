"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface CategoryCarouselItem {
  id: number;
  name: string;
  href: string;
  imageUrl: string;
}

interface CategoriesCarouselProps {
  items: CategoryCarouselItem[];
  lang: "ar" | "en";
  label: string;
  noImageText: string;
}

/**
 * Horizontal swipeable row of round category images with the name underneath.
 * Native scroll-snap on touch, prev/next arrows on desktop, RTL-aware.
 */
export default function CategoriesCarousel({ items, lang, label, noImageText }: CategoriesCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const scrolled = Math.abs(el.scrollLeft);
    setCanPrev(scrolled > 8);
    setCanNext(maxScroll > 8 && scrolled < maxScroll - 8);
  }, []);

  const handleScroll = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      updateScrollButtons();
    });
  }, [updateScrollButtons]);

  useEffect(() => {
    updateScrollButtons();
    const el = trackRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(updateScrollButtons);
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [items.length, updateScrollButtons]);

  const scrollByDirection = useCallback((direction: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) return;

    const isRtl = getComputedStyle(el).direction === "rtl";
    const step = Math.max(el.clientWidth * 0.8, 240);
    const sign = direction === "next" ? (isRtl ? -1 : 1) : isRtl ? 1 : -1;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    el.scrollBy({ left: sign * step, behavior: reduceMotion ? "auto" : "smooth" });
  }, []);

  const prevLabel = lang === "ar" ? "السابق" : "Previous";
  const nextLabel = lang === "ar" ? "التالي" : "Next";

  const arrowClass =
    "hidden md:flex items-center justify-center absolute top-12 lg:top-16 z-10 w-10 h-10 rounded-full bg-white hover:bg-neutral-50 text-neutral-800 border border-neutral-300 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand";

  return (
    <div className="relative" role="region" aria-roledescription="carousel" aria-label={label}>
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex gap-4 lg:gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar overscroll-x-contain pb-2"
      >
        {items.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="group shrink-0 snap-start w-20 sm:w-24 lg:w-32 flex flex-col items-center gap-2 text-center"
          >
            <span className="relative block w-20 h-20 sm:w-24 sm:h-24 lg:w-32 lg:h-32 rounded-full overflow-hidden border border-neutral-200 bg-neutral-100">
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt=""
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  sizes="(max-width: 640px) 80px, (max-width: 1024px) 96px, 128px"
                />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center px-1 text-[10px] text-neutral-400">
                  {noImageText}
                </span>
              )}
            </span>
            <span className="text-xs sm:text-sm lg:text-base font-semibold text-neutral-800 leading-tight line-clamp-2">
              {item.name}
            </span>
          </Link>
        ))}
      </div>

      <button
        type="button"
        onClick={() => scrollByDirection("prev")}
        disabled={!canPrev}
        aria-label={prevLabel}
        className={`${arrowClass} start-0 ${canPrev ? "opacity-95 hover:opacity-100" : "opacity-0 pointer-events-none"}`}
      >
        <ChevronLeft className="w-5 h-5 rtl:rotate-180" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() => scrollByDirection("next")}
        disabled={!canNext}
        aria-label={nextLabel}
        className={`${arrowClass} end-0 ${canNext ? "opacity-95 hover:opacity-100" : "opacity-0 pointer-events-none"}`}
      >
        <ChevronRight className="w-5 h-5 rtl:rotate-180" aria-hidden="true" />
      </button>
    </div>
  );
}
