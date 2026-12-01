export type ParsedProductVideo =
  | {
      kind: 'youtube';
      videoId: string;
      embedUrl: string;
      isShorts: boolean;
    }
  | {
      kind: 'direct';
      url: string;
    };

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{6,20}$/;

/**
 * Parses `product.video_url` into either a privacy-enhanced YouTube embed
 * descriptor (with Shorts 9:16 detection) or a direct video file URL.
 * Returns `null` for empty, unsupported, or unsafe URLs.
 */
export function parseProductVideoUrl(rawUrl?: string | null): ParsedProductVideo | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Relative path to a direct video file
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return { kind: 'direct', url: trimmed };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed.startsWith('//') ? `https:${trimmed}` : trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname
    .toLowerCase()
    .replace(/^www\./, '')
    .replace(/^m\./, '');

  const isYouTubeHost =
    host === 'youtu.be' ||
    host === 'youtube.com' ||
    host === 'youtube-nocookie.com';

  if (!isYouTubeHost) {
    return { kind: 'direct', url: trimmed };
  }

  let videoId: string | null = null;
  let isShorts = false;
  const segments = parsed.pathname.split('/').filter(Boolean);

  if (host === 'youtu.be') {
    videoId = segments[0] ?? null;
  } else if (segments[0] === 'shorts' && segments[1]) {
    videoId = segments[1];
    isShorts = true;
  } else if (
    (segments[0] === 'embed' || segments[0] === 'live' || segments[0] === 'v') &&
    segments[1]
  ) {
    videoId = segments[1];
  } else if (parsed.pathname === '/watch') {
    videoId = parsed.searchParams.get('v');
  }

  if (!videoId || !YOUTUBE_ID_REGEX.test(videoId)) {
    return null;
  }

  return {
    kind: 'youtube',
    videoId,
    embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
    isShorts,
  };
}
