import { parseProductVideoUrl } from "@/lib/product-video";
import { getFixedT } from '@/lib/i18n-helpers';

interface ProductVideoProps {
  videoUrl?: string | null;
  title?: string;
  lang: string;
}

/**
 * Renders the product's `video_url` below the image gallery when set.
 * Supports privacy-enhanced YouTube embeds (16:9 or 9:16 for Shorts) and
 * direct video files. Renders nothing when `videoUrl` is empty or invalid.
 */
const ProductVideo = ({ videoUrl, title, lang }: ProductVideoProps) => {
  const t = getFixedT(lang, 'productUi');
  const parsed = parseProductVideoUrl(videoUrl);
  if (!parsed) return null;

  const fallbackTitle = t('productVideo.productVideo');
  const videoTitle = title?.trim() || fallbackTitle;

  if (parsed.kind === "youtube") {
    const containerClass = parsed.isShorts
      ? "w-full max-w-[360px] mx-auto aspect-[9/16] rounded-2xl overflow-hidden bg-black"
      : "w-full aspect-video rounded-2xl overflow-hidden bg-black";

    return (
      <div className={containerClass}>
        <iframe
          src={parsed.embedUrl}
          title={videoTitle}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="w-full h-full border-0"
        />
      </div>
    );
  }

  return (
    <div className="w-full rounded-2xl overflow-hidden bg-black">
      <video
        controls
        preload="metadata"
        playsInline
        src={parsed.url}
        title={videoTitle}
        className="w-full max-h-[70vh]"
      />
    </div>
  );
};

export default ProductVideo;
