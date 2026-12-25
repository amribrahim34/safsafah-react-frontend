"use client";

import Lightbox, { type Slide } from "yet-another-react-lightbox";
import Video from "yet-another-react-lightbox/plugins/video";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";

const ARABIC_LABELS = {
  Previous: "السابق",
  Next: "التالي",
  Close: "إغلاق",
  "Zoom in": "تكبير",
  "Zoom out": "تصغير",
  "Photo gallery": "معرض المنتج",
  Lightbox: "عرض مكبر",
  "{index} of {total}": "{index} من {total}",
};

interface GalleryLightboxProps {
  /** -1 keeps it closed. */
  index: number;
  slides: Slide[];
  isAr: boolean;
  hasMultiple: boolean;
  onClose: () => void;
  onView: (view: { index: number }) => void;
}

/** Full-screen viewer with zoom and video support. Loaded lazily, see ImageGallery. */
export default function GalleryLightbox({
  index,
  slides,
  isAr,
  hasMultiple,
  onClose,
  onView,
}: GalleryLightboxProps) {
  return (
    <Lightbox
      open={index >= 0}
      index={index >= 0 ? index : 0}
      close={onClose}
      slides={slides}
      plugins={[Zoom, Video]}
      // A tap on the dark area around the photo goes back to the page.
      controller={{ closeOnBackdropClick: true }}
      carousel={{ finite: !hasMultiple }}
      zoom={{ scrollToZoom: true, maxZoomPixelRatio: 3, doubleClickMaxStops: 2, pinchZoomV4: true }}
      video={{ controls: true, playsInline: true, autoPlay: false, preload: "metadata" }}
      render={{
        buttonPrev: !hasMultiple ? () => null : undefined,
        buttonNext: !hasMultiple ? () => null : undefined,
      }}
      on={{ view: onView }}
      labels={isAr ? ARABIC_LABELS : undefined}
    />
  );
}
