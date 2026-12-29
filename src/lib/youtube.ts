export interface ParsedYouTubeVideo {
  videoId: string;
  thumbnailUrl: string;
  watchUrl: string;
  embedUrl: string;
}

const VIDEO_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

export function parseYouTubeUrl(rawInput: string): ParsedYouTubeVideo | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  let videoId: string | null = null;

  if (VIDEO_ID_REGEX.test(trimmed)) {
    videoId = trimmed;
  } else {
    const normalized = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;

    try {
      const parsed = new URL(normalized);
      const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();

      if (host === 'youtu.be') {
        const candidate = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
        if (VIDEO_ID_REGEX.test(candidate)) videoId = candidate;
      } else if (
        host === 'youtube.com' ||
        host === 'm.youtube.com' ||
        host === 'youtube-nocookie.com'
      ) {
        const vParam = parsed.searchParams.get('v');
        if (vParam && VIDEO_ID_REGEX.test(vParam)) {
          videoId = vParam;
        } else {
          const segments = parsed.pathname.split('/').filter(Boolean);
          const prefix = segments[0];
          const candidate = segments[1] ?? '';
          if (
            (prefix === 'shorts' || prefix === 'embed' || prefix === 'live') &&
            VIDEO_ID_REGEX.test(candidate)
          ) {
            videoId = candidate;
          }
        }
      }
    } catch {
      return null;
    }
  }

  if (!videoId) return null;

  return {
    videoId,
    thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
  };
}
