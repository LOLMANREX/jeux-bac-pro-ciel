export const SCREEN_ID_PATTERN = /^[A-Za-z0-9_-]{1,48}$/;
export const SCREEN_MEDIA_URL_PATTERN = /^\/media\/screens\/[a-f0-9]{16,32}\.mp4$/;
export const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
export const MAX_SCREEN_VIDEO_BYTES = 96 * 1024 * 1024;
export const MAX_SCREENS_PER_ROOM = 32;

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
  'youtu.be',
  'www.youtu.be'
]);

export function isValidScreenId(value) {
  return typeof value === 'string' && SCREEN_ID_PATTERN.test(value);
}

export function isValidScreenMediaUrl(value) {
  return typeof value === 'string' && SCREEN_MEDIA_URL_PATTERN.test(value);
}

export function parseYouTubeVideoId(input) {
  const raw = String(input ?? '').trim();
  if (!raw || raw.length > 300) return null;
  if (YOUTUBE_ID_PATTERN.test(raw)) return raw;
  let url;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  if (url.username || url.password) return null;
  const host = url.hostname.toLowerCase();
  if (!YOUTUBE_HOSTS.has(host)) return null;
  let candidate = '';
  if (host === 'youtu.be' || host === 'www.youtu.be') {
    candidate = url.pathname.split('/').filter(Boolean)[0] || '';
  } else {
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts[0] === 'watch') {
      candidate = url.searchParams.get('v') || '';
    } else if (['embed', 'shorts', 'live', 'v'].includes(parts[0])) {
      candidate = parts[1] || '';
    }
  }
  return YOUTUBE_ID_PATTERN.test(candidate) ? candidate : null;
}

export function computeScreenPosition(state, nowMs = Date.now()) {
  if (!state) return 0;
  const rawBase = state.basePosition !== undefined ? state.basePosition : state.position;
  const base = Number(rawBase);
  const safeBase = Number.isFinite(base) ? Math.max(0, base) : 0;
  if (!state.playing) return safeBase;
  const rawSince = state.updatedAtMs !== undefined ? state.updatedAtMs : state.serverNow;
  const since = Number(rawSince);
  const safeSince = Number.isFinite(since) ? since : nowMs;
  return Math.max(0, safeBase + Math.max(0, nowMs - safeSince) / 1000);
}

export function computeSpatialVolume({ distance, volume = 1, refDistance = 2, maxDistance = 30, rolloff = 1.5 }) {
  const maxVol = Math.max(0, Math.min(1, Number(volume)));
  const ref = Math.max(0.01, Number(refDistance) || 2);
  const max = Math.max(ref + 0.01, Number(maxDistance) || 30);
  const curve = Math.max(0.1, Number(rolloff) || 1);
  const d = Math.max(0, Number(distance) || 0);
  if (d <= ref) return maxVol;
  if (d >= max) return 0;
  const t = (d - ref) / (max - ref);
  return maxVol * Math.pow(1 - t, curve);
}
