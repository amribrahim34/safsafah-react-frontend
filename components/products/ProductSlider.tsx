"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard from "./ProductCard";
import { toProductCardProps, type ProductCardSource } from "./toProductCardProps";

interface BrandColors {
  primary: string;
  dark: string;
  light: string;
}

interface ProductSliderProps {
  products: ProductCardSource[];
  brand: BrandColors;
  lang: "ar" | "en";
  label?: string;
  eagerCount?: number;
}

/**
 * Responsive horizontal product carousel with native touch/swipe on mobile,
 * prev/next navigation arrows on desktop, and RTL-aware scroll handling.
 */
export default function ProductSlider({
  products,
  brand,
  lang,
  label,
  eagerCount = 0,
}: ProductSliderProps) {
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

    const observer = new ResizeObserver(() => {
      updateScrollButtons();
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [products.length, updateScrollButtons]);

  const scrollByDirection = useCallback((direction: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) return;

    const isRtl = getComputedStyle(el).direction === "rtl";
    const step = Math.max(el.clientWidth * 0.85, 240);
    const sign = direction === "next" ? (isRtl ? -1 : 1) : (isRtl ? 1 : -1);
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    el.scrollBy({
      left: sign * step,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, []);

  const prevLabel = lang === "ar" ? "السابق" : "Previous";
  const nextLabel = lang === "ar" ? "التالي" : "Next";
  const desktopCardWidthClass =
    products.length > 4
      ? "lg:w-[calc((100%-3rem)/4.2)]"
      : "lg:w-[calc((100%-2.25rem)/4)]";

  return (
    <div
      className="relative group"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
    >
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex gap-2 sm:gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar overscroll-x-contain pt-1 pb-3"
      >
        {products.map((product, index) => (
          <div
            key={product.id}
            className={`shrink-0 snap-start w-[46%] sm:w-[calc((100%-1.5rem)/3.15)] md:w-[calc((100%-1.5rem)/3)] ${desktopCardWidthClass} flex`}
          >
            <ProductCard
              {...toProductCardProps(product)}
              priority={index < eagerCount}
              brand={brand}
              className="w-full"
            />
          </div>
        ))}
      </div>

      {/* Desktop prev/next arrows */}
      <button
        type="button"
        onClick={() => scrollByDirection("prev")}
        disabled={!canPrev}
        aria-label={prevLabel}
        className={`hidden md:flex items-center justify-center absolute top-1/2 -translate-y-1/2 start-2 z-10 w-10 h-10 rounded-full bg-white hover:bg-neutral-50 text-neutral-800 border border-neutral-300 shadow-lg transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
          canPrev ? "opacity-95 hover:opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <ChevronLeft className="w-5 h-5 rtl:rotate-180" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() => scrollByDirection("next")}
        disabled={!canNext}
        aria-label={nextLabel}
        className={`hidden md:flex items-center justify-center absolute top-1/2 -translate-y-1/2 end-2 z-10 w-10 h-10 rounded-full bg-white hover:bg-neutral-50 text-neutral-800 border border-neutral-300 shadow-lg transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
          canNext ? "opacity-95 hover:opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <ChevronRight className="w-5 h-5 rtl:rotate-180" aria-hidden="true" />
      </button>
    </div>
  );
}
