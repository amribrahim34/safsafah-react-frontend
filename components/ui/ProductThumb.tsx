'use client';

import { useState } from 'react';
import Image from 'next/image';

interface ProductThumbProps {
  src?: string | null;
  alt: string;
  /** What the image is shown as, e.g. "40px" or "(max-width: 768px) 50vw, 25vw". */
  sizes: string;
  /** Shown when there is no image or it fails to load. */
  fallback?: string;
  className?: string;
}

/**
 * A product picture that fills its parent (which must be `relative` and have a size), with a
 * placeholder when the image is missing or broken.
 */
export default function ProductThumb({
  src,
  alt,
  sizes,
  fallback = '/placeholder.png',
  className = 'object-cover',
}: ProductThumbProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const wanted = src || fallback;
  const shown = failedSrc === wanted ? fallback : wanted;

  return (
    <Image
      src={shown}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      onError={() => setFailedSrc(wanted)}
    />
  );
}
