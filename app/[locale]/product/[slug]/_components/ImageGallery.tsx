'use client';

import dynamic from "next/dynamic";
import { ImageOff } from "lucide-react";
import type { BrandColors } from "../types";
import { GalleryControls } from "./gallery/GalleryControls";
import { GallerySlides } from "./gallery/GallerySlides";
import { GalleryThumbnails } from "./gallery/GalleryThumbnails";
import { useGalleryCarousel } from "./gallery/useGalleryCarousel";
import type { GalleryMediaItem } from "./gallery/mediaUtils";
import { getFixedT } from '@/lib/i18n-helpers';

export type { GalleryMediaItem } from "./gallery/mediaUtils";

// The zoom viewer and its stylesheet are only needed once a shopper taps an image.
const GalleryLightbox = dynamic(() => import("./gallery/GalleryLightbox"), { ssr: false });

interface ImageGalleryProps {
  media: GalleryMediaItem[];
  brand: BrandColors;
  lang?: string;
  productId?: number;
}

/** Product photo and video carousel with thumbnails, drag-to-scroll and a zoomable lightbox. */
export default function ImageGallery({ media, lang = "ar", productId }: ImageGalleryProps) {
  const isAr = lang === "ar";
  const t = getFixedT(lang, 'productUi');
  const carousel = useGalleryCarousel(media, productId);

  if (media.length === 0) {
    return (
      <div
        role="img"
        aria-label={t('imageGallery.noProductImage')}
        className="w-full h-[25vh] md:h-auto md:aspect-square md:max-h-[64vh] rounded-3xl bg-neutral-50 border border-neutral-100 flex items-center justify-center text-neutral-300"
      >
        <ImageOff className="w-12 h-12" aria-hidden="true" />
      </div>
    );
  }

  const hasMultiple = media.length > 1;

  return (
    <div>
      {/* Wrapper keeps the arrows and dots fixed while the slides scroll underneath. */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={t('imageGallery.productMediaGallery')}
        className="relative rounded-3xl overflow-hidden"
      >
        <GallerySlides
          media={media}
          lang={lang}
          active={carousel.active}
          isDragging={carousel.isDragging}
          firstImageIndex={carousel.firstImageIndex}
          scroller={carousel.scroller}
          videoRefs={carousel.videoRefs}
          suppressClickRef={carousel.suppressClickRef}
          onScroll={carousel.handleScroll}
          onInteractionStart={carousel.clearProgrammaticTarget}
          onMouseDown={carousel.handleMouseDown}
          onOpen={carousel.openLightbox}
        />
        {hasMultiple && (
          <GalleryControls media={media} lang={lang} active={carousel.active} goTo={carousel.goTo} />
        )}
      </div>

      {hasMultiple && (
        <GalleryThumbnails
          media={media}
          lang={lang}
          active={carousel.active}
          containerRef={carousel.thumbnailsRef}
          thumbnailRefs={carousel.thumbnailRefs}
          goTo={carousel.goTo}
        />
      )}

      {carousel.lightboxRequested && (
        <GalleryLightbox
          index={carousel.lightboxIndex}
          slides={carousel.slides}
          isAr={isAr}
          hasMultiple={hasMultiple}
          onClose={carousel.handleCloseLightbox}
          onView={carousel.handleLightboxView}
        />
      )}
    </div>
  );
}
