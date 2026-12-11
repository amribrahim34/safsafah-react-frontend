import type { Slide } from "yet-another-react-lightbox";

export interface GalleryMediaItem {
  type: "image" | "video";
  src: string;
  poster?: string;
  alt: string;
}

export type MediaViewSource = "swipe" | "arrow" | "dot" | "thumbnail" | "lightbox";

export function prefersReducedMotion(): boolean {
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

export function toLightboxSlides(media: GalleryMediaItem[]): Slide[] {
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

export function getRtlAwareScrollLeft(el: HTMLDivElement, index: number): number {
  const isRtl = getComputedStyle(el).direction === "rtl";
  const offset = index * el.clientWidth;
  return isRtl ? -offset : offset;
}
