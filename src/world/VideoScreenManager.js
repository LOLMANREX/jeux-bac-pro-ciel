import * as THREE from 'three';
import { CSS3DObject, CSS3DRenderer } from 'three/examples/jsm/renderers/CSS3DRenderer.js';
import {
  computeScreenPosition,
  computeSpatialVolume,
  isValidScreenMediaUrl,
  parseYouTubeVideoId
} from '../core/screenMedia.js';

let ytApiPromise = null;

function loadYouTubeIframeApi() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('DOM indisponible'));
  }
  if (window.YT && typeof window.YT.Player === 'function') {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prev === 'function') {
        try {
          prev();
        } catch {
        }
      }
      resolve(window.YT);
    };
    const existing = document.querySelector('script[src*="youtube.com/iframe_api"]');
    if (!existing) {
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.async = true;
      s.onerror = () => {
        ytApiPromise = null;
        reject(new Error('API YouTube inaccessible'));
      };
      document.head.appendChild(s);
    }
    setTimeout(() => {
      if (window.YT && typeof window.YT.Player === 'function') {
        resolve(window.YT);
      }
    }, 6000);
  });
  return ytApiPromise;
}

function makeStatusCanvasTexture(entry, titleText, subtitleText, accent = '#38bdf8') {
  if (typeof document === 'undefined') return null;
  const w = 512;
  const h = Math.max(64, Math.round((512 * (entry.height || 2.25)) / Math.max(0.3, entry.width || 4)));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#030712';
    ctx.fillRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
    grad.addColorStop(1, 'rgba(239, 68, 68, 0.16)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `bold ${Math.max(16, Math.round(h * 0.16))}px sans-serif`;
    ctx.fillText(String(titleText || 'YouTube').slice(0, 36), w / 2, h * 0.42);
    ctx.fillStyle = '#94a3b8';
    ctx.font = `${Math.max(12, Math.round(h * 0.1))}px sans-serif`;
    ctx.fillText(String(subtitleText || 'Appuyez sur E pour contrôler').slice(0, 48), w / 2, h * 0.66);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export class VideoScreenManager {
  constructor(cssContainer = null) {
    this.container = cssContainer;
    this.cssRenderer = null;
    this.cssScene = new THREE.Scene();
    this.screens = new Map();
    this.states = new Map();
    this.slots = new Map();
    this.clockOffsetMs = 0;
    this.masterVolume = 1;
    this._frustum = new THREE.Frustum();
    this._projMatrix = new THREE.Matrix4();
    this._camPos = new THREE.Vector3();
    this._screenPos = new THREE.Vector3();
    this._screenQuat = new THREE.Quaternion();
    this._screenNormal = new THREE.Vector3();
    this._toCam = new THREE.Vector3();
    this._rayDir = new THREE.Vector3();
    this._box = new THREE.Box3();
    this._raycaster = new THREE.Raycaster();
    this._lastHasCssVisible = false;

    if (this.container && typeof document !== 'undefined') {
      this.cssRenderer = new CSS3DRenderer();
      this.cssRenderer.domElement.style.position = 'absolute';
      this.cssRenderer.domElement.style.inset = '0';
      this.cssRenderer.domElement.style.pointerEvents = 'none';
      this.cssRenderer.domElement.style.overflow = 'hidden';
      this.container.appendChild(this.cssRenderer.domElement);
      this.resize(window.innerWidth || 1280, window.innerHeight || 720);
    }
  }

  resize(width, height) {
    if (!this.cssRenderer) return;
    const w = Math.max(1, Math.floor(Number(width) || 1));
    const h = Math.max(1, Math.floor(Number(height) || 1));
    this.cssRenderer.setSize(w, h);
  }

  setMasterVolume(vol) {
    const n = Number(vol);
    this.masterVolume = Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 1;
  }

  attachScreens(videoScreens = []) {
    this._disposeAllSlots();
    this.screens.clear();
    for (const entry of videoScreens || []) {
      if (entry?.screenId) {
        this.screens.set(entry.screenId, entry);
      }
    }
    for (const [screenId, state] of this.states.entries()) {
      if (this.screens.has(screenId) && state?.kind) {
        this._mountSlot(screenId, state);
      }
    }
  }

  applyScreenStates(list = []) {
    const incoming = new Set();
    for (const st of Array.isArray(list) ? list : []) {
      if (!st?.screenId) continue;
      incoming.add(st.screenId);
      this.applyScreenState(st);
    }
    for (const screenId of [...this.slots.keys()]) {
      if (!incoming.has(screenId)) {
        this._teardownSlot(screenId);
        this.states.delete(screenId);
      }
    }
  }

  _normalizeState(state) {
    const nowEpoch = Date.now() + this.clockOffsetMs;
    const rawBase = state.basePosition !== undefined ? state.basePosition : state.position;
    const basePosition = Number.isFinite(Number(rawBase)) ? Math.max(0, Number(rawBase)) : 0;
    const rawSince = state.updatedAtMs !== undefined ? state.updatedAtMs : state.serverNow;
    const updatedAtMs = Number.isFinite(Number(rawSince)) ? Number(rawSince) : nowEpoch;
    return {
      ...state,
      basePosition,
      position: basePosition,
      updatedAtMs
    };
  }

  applyScreenState(state) {
    if (!state?.screenId) return;
    if (Number.isFinite(Number(state.serverNow))) {
      this.clockOffsetMs = Number(state.serverNow) - Date.now();
    }
    const id = state.screenId;
    if (!state.kind) {
      this.states.delete(id);
      this._teardownSlot(id);
      return;
    }
    const normalized = this._normalizeState(state);
    this.states.set(id, normalized);
    if (!this.screens.has(id)) return;
    const existing = this.slots.get(id);
    const sameSource =
      existing &&
      existing.kind === normalized.kind &&
      ((normalized.kind === 'mp4' && existing.url === normalized.url) ||
        (normalized.kind === 'youtube' && existing.videoId === normalized.videoId));
    if (sameSource) {
      existing.state = normalized;
      existing.ended = false;
      existing.lastYtSyncAt = 0;
      this._syncSlotImmediate(existing);
      return;
    }
    this._mountSlot(id, normalized);
  }

  getScreenState(screenId) {
    const st = this.states.get(screenId);
    if (!st) return null;
    return {
      ...st,
      currentPosition: computeScreenPosition(st, Date.now() + this.clockOffsetMs)
    };
  }

  hasMutedAutoplay() {
    for (const slot of this.slots.values()) {
      if (slot.autoplayMuted) return true;
    }
    return false;
  }

  unlockAudio() {
    for (const slot of this.slots.values()) {
      if (!slot.autoplayMuted) continue;
      slot.autoplayMuted = false;
      if (slot.kind === 'mp4' && slot.video) {
        slot.video.muted = false;
        slot.video.play?.().catch?.(() => {
          slot.autoplayMuted = true;
          slot.video.muted = true;
        });
      } else if (slot.kind === 'youtube' && slot.ytPlayer && slot.ytReady) {
        try {
          slot.ytPlayer.unMute();
        } catch {
        }
      }
    }
  }

  _teardownSlot(screenId) {
    const slot = this.slots.get(screenId);
    if (!slot) return;
    this.slots.delete(screenId);
    if (slot.video) {
      try {
        slot.video.pause();
        slot.video.removeAttribute('src');
        slot.video.load();
      } catch {
      }
    }
    if (slot.texture) {
      slot.texture.dispose?.();
    }
    if (slot.ytPlayer) {
      try {
        slot.ytPlayer.destroy();
      } catch {
      }
    }
    if (slot.cssObject) {
      this.cssScene.remove(slot.cssObject);
    }
    if (slot.wrapper && slot.wrapper.parentNode) {
      slot.wrapper.parentNode.removeChild(slot.wrapper);
    }
    const entry = this.screens.get(screenId);
    if (entry?.surface?.material && entry.idleTexture) {
      entry.surface.material.map = entry.idleTexture;
      entry.surface.material.needsUpdate = true;
    }
  }

  _disposeAllSlots() {
    for (const id of [...this.slots.keys()]) {
      this._teardownSlot(id);
    }
  }

  _mountSlot(screenId, state) {
    this._teardownSlot(screenId);
    const entry = this.screens.get(screenId);
    if (!entry || typeof document === 'undefined') return;

    if (state.kind === 'mp4') {
      const validUrl = isValidScreenMediaUrl(state.url) || String(state.url || '').startsWith('blob:');
      if (!validUrl) return;
      const video = document.createElement('video');
      video.playsInline = true;
      video.preload = 'auto';
      video.crossOrigin = 'anonymous';
      video.src = state.url;
      const tex = new THREE.VideoTexture(video);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      if (entry.surface?.material) {
        entry.surface.material.map = tex;
        entry.surface.material.needsUpdate = true;
      }
      const slot = {
        screenId,
        kind: 'mp4',
        url: state.url,
        state: { ...state },
        entry,
        video,
        texture: tex,
        autoplayMuted: false,
        playPending: false,
        lastPlayAttemptAt: 0,
        lastSeekAt: 0,
        ended: false
      };
      video.addEventListener('ended', () => {
        if (this.slots.get(screenId) !== slot) return;
        slot.ended = true;
      });
      video.addEventListener('loadedmetadata', () => {
        if (this.slots.get(screenId) !== slot) return;
        const targetPos = computeScreenPosition(slot.state, Date.now() + this.clockOffsetMs);
        if (Number.isFinite(video.duration) && video.duration > 0) {
          if (targetPos >= video.duration - 0.1) {
            slot.ended = true;
            if (!video.paused) video.pause();
            return;
          }
          if (Math.abs((video.currentTime || 0) - targetPos) > 0.75) {
            try {
              video.currentTime = targetPos;
              slot.lastSeekAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
            } catch {
            }
          }
        }
        this._syncSlotImmediate(slot);
      });
      this.slots.set(screenId, slot);
      this._syncSlotImmediate(slot);
      return;
    }

    if (state.kind === 'youtube') {
      const videoId = parseYouTubeVideoId(state.videoId || state.url || '');
      if (!videoId) return;
      const statusTex = makeStatusCanvasTexture(
        entry,
        state.title || 'YouTube',
        'Lecture synchronisée • Appuyez sur E pour contrôler',
        '#f43f5e'
      );
      if (statusTex && entry.surface?.material) {
        entry.surface.material.map = statusTex;
        entry.surface.material.needsUpdate = true;
      }

      const pxW = 960;
      const pxH = Math.max(180, Math.round((960 * (entry.height || 2.25)) / Math.max(0.3, entry.width || 4)));
      const wrapper = document.createElement('div');
      wrapper.className = 'css3d-video-screen';
      wrapper.style.width = `${pxW}px`;
      wrapper.style.height = `${pxH}px`;
      wrapper.style.background = '#020617';
      wrapper.style.pointerEvents = 'none';
      wrapper.style.visibility = 'hidden';

      const mount = document.createElement('div');
      mount.style.width = '100%';
      mount.style.height = '100%';
      mount.style.pointerEvents = 'none';
      wrapper.appendChild(mount);

      const cssObject = new CSS3DObject(wrapper);
      cssObject.scale.set((entry.width || 4) / pxW, (entry.height || 2.25) / pxH, 1);
      this.cssScene.add(cssObject);

      const slot = {
        screenId,
        kind: 'youtube',
        videoId,
        state: { ...state },
        entry,
        wrapper,
        cssObject,
        texture: statusTex,
        ytPlayer: null,
        ytReady: false,
        autoplayMuted: false,
        lastYtSyncAt: 0,
        lastSeekAt: 0,
        ended: false,
        lastOccludedCheckAt: 0,
        lastOccluded: false
      };
      this.slots.set(screenId, slot);

      loadYouTubeIframeApi()
        .then((YT) => {
          if (this.slots.get(screenId) !== slot) return;
          slot.ytPlayer = new YT.Player(mount, {
            host: 'https://www.youtube-nocookie.com',
            width: pxW,
            height: pxH,
            videoId,
            playerVars: {
              autoplay: slot.state.playing ? 1 : 0,
              controls: 0,
              disablekb: 1,
              fs: 0,
              iv_load_policy: 3,
              modestbranding: 1,
              rel: 0,
              playsinline: 1,
              enablejsapi: 1,
              origin: window.location.origin
            },
            events: {
              onReady: () => {
                if (this.slots.get(screenId) !== slot) return;
                slot.ytReady = true;
                try {
                  const iframe = slot.ytPlayer.getIframe?.();
                  if (iframe) iframe.style.pointerEvents = 'none';
                } catch {
                }
                const target = computeScreenPosition(slot.state, Date.now() + this.clockOffsetMs);
                const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
                slot.lastYtSyncAt = now;
                try {
                  const ytDur = Number(slot.ytPlayer.getDuration?.()) || 0;
                  if (ytDur > 0 && target >= ytDur - 0.25) {
                    slot.ended = true;
                    slot.ytPlayer.pauseVideo();
                    return;
                  }
                  if (target > 1.2 || (!slot.state.playing && target > 0.1)) {
                    slot.ytPlayer.seekTo(target, true);
                    slot.lastSeekAt = now;
                  }
                  if (slot.state.playing) slot.ytPlayer.playVideo();
                  else slot.ytPlayer.pauseVideo();
                } catch {
                }
              },
              onStateChange: (ev) => {
                if (this.slots.get(screenId) !== slot) return;
                if (ev?.data === 0) {
                  slot.ended = true;
                } else if (ev?.data === 1) {
                  slot.ended = false;
                }
              }
            }
          });
        })
        .catch(() => {
        });
    }
  }

  _requestMp4Play(slot) {
    const v = slot?.video;
    if (!v || slot.playPending || slot.ended) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - (slot.lastPlayAttemptAt || 0) < 350) return;
    slot.lastPlayAttemptAt = now;
    const p = v.play?.();
    if (p && typeof p.then === 'function') {
      slot.playPending = true;
      p.then(() => {
        slot.playPending = false;
      }).catch(() => {
        slot.playPending = false;
        if (this.slots.get(slot.screenId) !== slot) return;
        slot.autoplayMuted = true;
        v.muted = true;
        const retry = v.play?.();
        if (retry && typeof retry.catch === 'function') {
          retry.catch(() => {});
        }
      });
    }
  }

  _syncSlotImmediate(slot) {
    if (!slot) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const targetPos = computeScreenPosition(slot.state, Date.now() + this.clockOffsetMs);
    if (slot.kind === 'mp4' && slot.video) {
      const v = slot.video;
      const hasDur = Number.isFinite(v.duration) && v.duration > 0;
      if (hasDur && targetPos >= v.duration - 0.1) {
        slot.ended = true;
        if (!v.paused) v.pause();
        return;
      }
      slot.ended = false;
      const threshold = slot.state.playing ? 0.75 : 0.35;
      if (v.readyState >= 1 && !v.seeking && Math.abs((v.currentTime || 0) - targetPos) > threshold) {
        if (!hasDur || targetPos < v.duration) {
          try {
            v.currentTime = targetPos;
            slot.lastSeekAt = now;
          } catch {
          }
        }
      }
      if (slot.state.playing) {
        if (v.paused) {
          this._requestMp4Play(slot);
        }
      } else if (!v.paused) {
        v.pause();
      }
      return;
    }
    if (slot.kind === 'youtube' && slot.ytPlayer && slot.ytReady) {
      try {
        const ytDur = Number(slot.ytPlayer.getDuration?.()) || 0;
        const ytState = slot.ytPlayer.getPlayerState?.();
        if (ytDur > 0 && targetPos >= ytDur - 0.25) {
          slot.ended = true;
          if (ytState === 1 || ytState === 3) slot.ytPlayer.pauseVideo();
          return;
        }
        slot.ended = false;
        const ytTime = Number(slot.ytPlayer.getCurrentTime?.()) || 0;
        const threshold = slot.state.playing ? 1.5 : 0.35;
        if (Math.abs(ytTime - targetPos) > threshold) {
          slot.ytPlayer.seekTo(targetPos, true);
          slot.lastSeekAt = now;
        }
        slot.lastYtSyncAt = now;
        if (slot.state.playing) {
          if (ytState !== 1 && ytState !== 3) slot.ytPlayer.playVideo();
        } else if (ytState === 1 || ytState === 3) {
          slot.ytPlayer.pauseVideo();
        }
      } catch {
      }
    }
  }

  _computeEntryVolume(entry, listenerPos, playing) {
    if (!playing || !entry?.audio?.enabled) return 0;
    const center = entry.screenCenter || entry.position;
    const dist = listenerPos && center ? listenerPos.distanceTo(center) : 0;
    return (
      computeSpatialVolume({
        distance: dist,
        volume: entry.audio.volume,
        refDistance: entry.audio.refDistance,
        maxDistance: entry.audio.maxDistance,
        rolloff: entry.audio.rolloff
      }) * this.masterVolume
    );
  }

  update(camera, listenerPos = null, opts = {}) {
    const nowLocal = performance.now();
    const nowEpoch = Date.now() + this.clockOffsetMs;

    if (camera) {
      camera.updateMatrixWorld?.(true);
      if (camera.matrixWorldInverse && camera.matrixWorld) {
        camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
      }
      this._projMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      this._frustum.setFromProjectionMatrix(this._projMatrix);
      camera.getWorldPosition(this._camPos);
    }

    let visibleYoutubeCount = 0;

    for (const slot of this.slots.values()) {
      const entry = slot.entry;
      const st = slot.state;
      const targetPos = computeScreenPosition(st, nowEpoch);
      const effVol = this._computeEntryVolume(entry, listenerPos, st.playing);

      if (slot.kind === 'mp4' && slot.video) {
        const v = slot.video;
        v.muted = slot.autoplayMuted || effVol <= 0.002;
        v.volume = slot.autoplayMuted ? 0 : Math.max(0, Math.min(1, effVol));
        const hasDur = Number.isFinite(v.duration) && v.duration > 0;
        const reachedEnd = Boolean(v.ended || slot.ended || (hasDur && targetPos >= v.duration - 0.1));
        if (st.playing) {
          if (reachedEnd) {
            slot.ended = true;
            if (!v.paused) v.pause();
          } else {
            if (v.paused && v.readyState >= 2) {
              this._requestMp4Play(slot);
            }
            if (
              v.readyState >= 1 &&
              hasDur &&
              !v.seeking &&
              nowLocal - (slot.lastSeekAt || 0) >= 1200
            ) {
              const clampedTarget = Math.min(targetPos, Math.max(0, v.duration - 0.1));
              if (Math.abs((v.currentTime || 0) - clampedTarget) > 0.75) {
                try {
                  v.currentTime = clampedTarget;
                  slot.lastSeekAt = nowLocal;
                } catch {
                }
              }
            }
          }
        } else if (!v.paused) {
          v.pause();
        }
        continue;
      }

      if (slot.kind === 'youtube') {
        if (entry.surface) {
          entry.surface.updateWorldMatrix(true, false);
          entry.surface.getWorldPosition(this._screenPos);
          entry.surface.getWorldQuaternion(this._screenQuat);
          slot.cssObject.position.copy(this._screenPos);
          slot.cssObject.quaternion.copy(this._screenQuat);
        }

        let showCss = Boolean(camera && opts.active !== false && !opts.isVr && !opts.modalOpen && entry.mesh?.visible !== false);
        if (showCss) {
          let parent = entry.mesh?.parent;
          while (parent) {
            if (parent.visible === false) {
              showCss = false;
              break;
            }
            parent = parent.parent;
          }
        }
        if (showCss) {
          const distCam = this._camPos.distanceTo(this._screenPos);
          if (distCam > 85) {
            showCss = false;
          } else {
            this._screenNormal.set(0, 0, 1).applyQuaternion(this._screenQuat);
            this._toCam.subVectors(this._camPos, this._screenPos).normalize();
            if (this._screenNormal.dot(this._toCam) <= 0.02) {
              showCss = false;
            }
          }
        }
        if (showCss && entry.surface) {
          this._box.setFromObject(entry.surface);
          if (!this._frustum.intersectsBox(this._box)) {
            showCss = false;
          }
        }
        if (showCss && typeof opts.getOccluders === 'function') {
          if (nowLocal - slot.lastOccludedCheckAt >= 140) {
            slot.lastOccludedCheckAt = nowLocal;
            this._rayDir.subVectors(this._screenPos, this._camPos);
            const dist = this._rayDir.length();
            if (dist > 0.4) {
              this._rayDir.divideScalar(dist);
              const occs = opts.getOccluders(this._camPos, this._rayDir, dist);
              if (occs && occs.length > 0) {
                this._raycaster.set(this._camPos, this._rayDir);
                this._raycaster.far = dist - 0.18;
                const hits = this._raycaster.intersectObjects(occs, false);
                slot.lastOccluded = hits.length > 0;
              } else {
                slot.lastOccluded = false;
              }
            } else {
              slot.lastOccluded = false;
            }
          }
          if (slot.lastOccluded) showCss = false;
        }

        slot.wrapper.style.visibility = showCss ? 'visible' : 'hidden';
        if (showCss) visibleYoutubeCount++;

        if (slot.ytPlayer && slot.ytReady && nowLocal - slot.lastYtSyncAt >= 650) {
          slot.lastYtSyncAt = nowLocal;
          try {
            if (effVol <= 0.002) {
              if (!slot.ytPlayer.isMuted?.()) slot.ytPlayer.mute();
            } else {
              if (slot.ytPlayer.isMuted?.() && !slot.autoplayMuted) slot.ytPlayer.unMute();
              slot.ytPlayer.setVolume(Math.round(Math.max(0, Math.min(1, effVol)) * 100));
            }
            const ytState = slot.ytPlayer.getPlayerState?.();
            const ytDur = Number(slot.ytPlayer.getDuration?.()) || 0;
            const reachedEnd = Boolean(ytState === 0 || slot.ended || (ytDur > 0 && targetPos >= ytDur - 0.25));
            if (st.playing) {
              if (reachedEnd) {
                slot.ended = true;
              } else {
                if (ytState !== 1 && ytState !== 3) {
                  slot.ytPlayer.playVideo();
                }
                if (ytState === 1 && nowLocal - (slot.lastSeekAt || 0) >= 2000) {
                  const ytTime = Number(slot.ytPlayer.getCurrentTime?.()) || 0;
                  if (Math.abs(ytTime - targetPos) > 1.5) {
                    slot.ytPlayer.seekTo(targetPos, true);
                    slot.lastSeekAt = nowLocal;
                  }
                }
              }
            } else if (ytState === 1 || ytState === 3) {
              slot.ytPlayer.pauseVideo();
            }
          } catch {
          }
        }
      }
    }

    if (this.cssRenderer && camera) {
      if (visibleYoutubeCount > 0 || this._lastHasCssVisible) {
        this.cssRenderer.domElement.style.display = visibleYoutubeCount > 0 ? 'block' : 'none';
        if (visibleYoutubeCount > 0) {
          this.cssRenderer.render(this.cssScene, camera);
        }
        this._lastHasCssVisible = visibleYoutubeCount > 0;
      }
    }
  }

  dispose() {
    this._disposeAllSlots();
    if (this.cssRenderer?.domElement?.parentNode) {
      this.cssRenderer.domElement.parentNode.removeChild(this.cssRenderer.domElement);
    }
    this.cssRenderer = null;
    this.screens.clear();
    this.states.clear();
  }
}
