import {
  MAX_SCREENS_PER_ROOM,
  computeScreenPosition,
  isValidScreenId,
  isValidScreenMediaUrl,
  parseYouTubeVideoId
} from '../src/core/screenMedia.js';

const MAX_TITLE = 80;
const MAX_TIME_SECONDS = 86400;

function cleanTitle(value) {
  return String(value ?? '')
    .replace(/[\u0000-\u001f<>]/g, '')
    .trim()
    .slice(0, MAX_TITLE);
}

function clampTime(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(MAX_TIME_SECONDS, n));
}

export class ScreenHub {
  constructor() {
    this.rooms = new Map();
    this.buckets = new Map();
  }

  allow(clientKey, nowMs = Date.now()) {
    let b = this.buckets.get(clientKey);
    if (!b) {
      b = { tokens: 10, last: nowMs };
      this.buckets.set(clientKey, b);
    }
    b.tokens = Math.min(10, b.tokens + ((nowMs - b.last) / 1000) * 4);
    b.last = nowMs;
    if (b.tokens < 1) return false;
    b.tokens -= 1;
    return true;
  }

  forgetClient(clientKey) {
    this.buckets.delete(clientKey);
  }

  _roomMap(room) {
    let map = this.rooms.get(room);
    if (!map) {
      map = new Map();
      this.rooms.set(room, map);
    }
    return map;
  }

  snapshot(room, screenId, nowMs = Date.now()) {
    const st = this.rooms.get(room)?.get(screenId);
    if (!st) return null;
    const position = computeScreenPosition(st, nowMs);
    return {
      screenId: st.screenId,
      kind: st.kind,
      url: st.url,
      videoId: st.videoId,
      title: st.title,
      playing: st.playing,
      position,
      basePosition: position,
      updatedAtMs: nowMs,
      serverNow: nowMs,
      rev: st.rev,
      by: st.by
    };
  }

  snapshotAll(room, nowMs = Date.now()) {
    const map = this.rooms.get(room);
    if (!map) return [];
    const out = [];
    for (const id of map.keys()) {
      const snap = this.snapshot(room, id, nowMs);
      if (snap) out.push(snap);
    }
    return out;
  }

  setSource(room, msg, by = '', nowMs = Date.now()) {
    const screenId = msg?.screenId;
    if (!isValidScreenId(screenId)) return { ok: false, error: 'screenId invalide' };
    const kind = msg.kind === 'mp4' || msg.kind === 'youtube' ? msg.kind : '';
    if (!kind) return { ok: false, error: 'type de source invalide' };
    let url = '';
    let videoId = '';
    if (kind === 'mp4') {
      if (!isValidScreenMediaUrl(msg.url)) return { ok: false, error: 'url mp4 invalide' };
      url = msg.url;
    } else {
      videoId = parseYouTubeVideoId(msg.videoId || msg.url || '');
      if (!videoId) return { ok: false, error: 'identifiant YouTube invalide' };
    }
    const map = this._roomMap(room);
    if (!map.has(screenId) && map.size >= MAX_SCREENS_PER_ROOM) {
      return { ok: false, error: 'trop d’écrans actifs' };
    }
    const prev = map.get(screenId);
    const next = {
      screenId,
      kind,
      url,
      videoId,
      title: cleanTitle(msg.title),
      playing: true,
      basePosition: 0,
      updatedAtMs: nowMs,
      rev: (prev?.rev || 0) + 1,
      by: cleanTitle(by).slice(0, 32)
    };
    map.set(screenId, next);
    return { ok: true, screen: this.snapshot(room, screenId, nowMs) };
  }

  control(room, msg, by = '', nowMs = Date.now()) {
    const screenId = msg?.screenId;
    if (!isValidScreenId(screenId)) return { ok: false, error: 'screenId invalide' };
    const map = this.rooms.get(room);
    const st = map?.get(screenId);
    if (!st) return { ok: false, error: 'aucune vidéo sur cet écran' };
    const action = msg.action;
    if (action === 'stop') {
      map.delete(screenId);
      if (map.size === 0) this.rooms.delete(room);
      return {
        ok: true,
        screen: {
          screenId,
          kind: '',
          url: '',
          videoId: '',
          title: '',
          playing: false,
          position: 0,
          basePosition: 0,
          updatedAtMs: nowMs,
          serverNow: nowMs,
          rev: st.rev + 1,
          by: cleanTitle(by).slice(0, 32)
        }
      };
    }
    const current = computeScreenPosition(st, nowMs);
    if (action === 'play') {
      st.basePosition = msg.time !== undefined ? clampTime(msg.time) : current;
      st.playing = true;
    } else if (action === 'pause') {
      st.basePosition = msg.time !== undefined ? clampTime(msg.time) : current;
      st.playing = false;
    } else if (action === 'seek') {
      st.basePosition = clampTime(msg.time);
    } else {
      return { ok: false, error: 'action invalide' };
    }
    st.updatedAtMs = nowMs;
    st.rev += 1;
    st.by = cleanTitle(by).slice(0, 32);
    return { ok: true, screen: this.snapshot(room, screenId, nowMs) };
  }

  clearRoom(room) {
    this.rooms.delete(room);
  }
}
