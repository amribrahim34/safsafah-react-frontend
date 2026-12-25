'use client';

import Lightbox from 'yet-another-react-lightbox';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import 'yet-another-react-lightbox/styles.css';

interface LandingGalleryLightboxProps {
  open: boolean;
  index: number;
  slides: Array<{ src: string; alt?: string }>;
  onClose: () => void;
}

/** Fullscreen zoomable viewer. Loaded lazily, see LandingGallery. */
export default function LandingGalleryLightbox({
  open,
  index,
  slides,
  onClose,
}: LandingGalleryLightboxProps) {
  return (
    <Lightbox
      open={open}
      close={onClose}
      index={index}
      slides={slides}
      plugins={[Zoom]}
      // A tap on the dark area around the photo goes back to the page.
      controller={{ closeOnBackdropClick: true }}
    />
  );
}
