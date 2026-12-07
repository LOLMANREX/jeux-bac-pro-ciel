import { MAX_SCREEN_VIDEO_BYTES, parseYouTubeVideoId } from '../core/screenMedia.js';

function formatClock(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
}

export class VideoScreenModal {
  constructor({ network, screenManager, onOpen = null, onClose = null } = {}) {
    this.network = network;
    this.screenManager = screenManager;
    this.onOpen = onOpen;
    this.onClose = onClose;
    this.activeEntry = null;
    this.activeTab = 'yt';
    this._tickTimer = null;
    this._uploading = false;

    this.root = document.getElementById('video-screen-modal');
    this.els = {
      title: document.getElementById('vsm-title'),
      audioInfo: document.getElementById('vsm-audio-info'),
      close: document.getElementById('vsm-close'),
      stateBadge: document.getElementById('vsm-state-badge'),
      author: document.getElementById('vsm-author'),
      timeLabel: document.getElementById('vsm-time-label'),
      videoTitle: document.getElementById('vsm-video-title'),
      controlsRow: document.getElementById('vsm-controls-row'),
      btnToggle: document.getElementById('vsm-btn-toggle'),
      btnBack: document.getElementById('vsm-btn-back'),
      btnFwd: document.getElementById('vsm-btn-fwd'),
      btnStop: document.getElementById('vsm-btn-stop'),
      btnUnlockAudio: document.getElementById('vsm-btn-unlock-audio'),
      seekWrap: document.getElementById('vsm-seek-wrap'),
      seek: document.getElementById('vsm-seek'),
      tabYt: document.getElementById('vsm-tab-yt'),
      tabMp4: document.getElementById('vsm-tab-mp4'),
      paneYt: document.getElementById('vsm-pane-yt'),
      paneMp4: document.getElementById('vsm-pane-mp4'),
      ytUrl: document.getElementById('vsm-yt-url'),
      ytTitle: document.getElementById('vsm-yt-title'),
      ytSend: document.getElementById('vsm-yt-send'),
      mp4File: document.getElementById('vsm-mp4-file'),
      mp4Title: document.getElementById('vsm-mp4-title'),
      uploadProgress: document.getElementById('vsm-upload-progress'),
      uploadFill: document.getElementById('vsm-upload-fill'),
      mp4Send: document.getElementById('vsm-mp4-send'),
      feedback: document.getElementById('vsm-feedback')
    };

    this._bind();
  }

  _bind() {
    if (!this.root) return;
    this.els.close?.addEventListener('click', () => this.close());
    this.root.addEventListener('click', (e) => {
      if (e.target === this.root) this.close();
    });

    this.els.tabYt?.addEventListener('click', () => this._setTab('yt'));
    this.els.tabMp4?.addEventListener('click', () => this._setTab('mp4'));

    this.els.btnToggle?.addEventListener('click', () => {
      const st = this._currentState();
      if (!st) return;
      this._sendControl(st.playing ? 'pause' : 'play', st.currentPosition);
    });

    this.els.btnBack?.addEventListener('click', () => {
      const st = this._currentState();
      if (!st) return;
      this._sendControl('seek', Math.max(0, (st.currentPosition || 0) - 10));
    });

    this.els.btnFwd?.addEventListener('click', () => {
      const st = this._currentState();
      if (!st) return;
      this._sendControl('seek', Math.max(0, (st.currentPosition || 0) + 10));
    });

    this.els.btnStop?.addEventListener('click', () => {
      this._sendControl('stop');
    });

    this.els.btnUnlockAudio?.addEventListener('click', () => {
      this.screenManager?.unlockAudio?.();
      this.refresh();
    });

    this.els.seek?.addEventListener('change', () => {
      const t = Math.max(0, Number(this.els.seek.value) || 0);
      this._sendControl('seek', t);
    });

    this.els.ytSend?.addEventListener('click', () => this._submitYouTube());
    this.els.ytUrl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this._submitYouTube();
      }
    });

    this.els.mp4Send?.addEventListener('click', () => this._submitMp4());
  }

  _setTab(tab) {
    this.activeTab = tab === 'mp4' ? 'mp4' : 'yt';
    this.els.tabYt?.classList.toggle('active', this.activeTab === 'yt');
    this.els.tabMp4?.classList.toggle('active', this.activeTab === 'mp4');
    this.els.paneYt?.classList.toggle('hidden', this.activeTab !== 'yt');
    this.els.paneMp4?.classList.toggle('hidden', this.activeTab !== 'mp4');
    this._setFeedback('');
  }

  _setFeedback(msg = '', isError = false) {
    if (!this.els.feedback) return;
    if (!msg) {
      this.els.feedback.textContent = '';
      this.els.feedback.classList.add('hidden');
      this.els.feedback.classList.remove('error');
      return;
    }
    this.els.feedback.textContent = msg;
    this.els.feedback.classList.remove('hidden');
    this.els.feedback.classList.toggle('error', Boolean(isError));
  }

  _currentState() {
    if (!this.activeEntry) return null;
    return this.screenManager?.getScreenState?.(this.activeEntry.screenId) || null;
  }

  _sendSource(kind, value, title) {
    const id = this.activeEntry?.screenId;
    if (!id) return;
    if (this.network?.connected) {
      this.network.sendScreenSource(id, kind, value, title);
    } else {
      const state = {
        screenId: id,
        kind,
        url: kind === 'mp4' ? value : '',
        videoId: kind === 'youtube' ? value : '',
        title,
        playing: true,
        basePosition: 0,
        position: 0,
        updatedAtMs: Date.now(),
        serverNow: Date.now(),
        by: 'Local'
      };
      this.screenManager?.applyScreenState?.(state);
      this.refresh();
    }
  }

  _sendControl(action, time = undefined) {
    const id = this.activeEntry?.screenId;
    if (!id) return;
    if (this.network?.connected) {
      this.network.sendScreenControl(id, action, time);
      return;
    }
    const cur = this._currentState();
    if (!cur) return;
    if (action === 'stop') {
      this.screenManager?.applyScreenState?.({ screenId: id, kind: '', playing: false });
    } else {
      const nextPos =
        action === 'seek'
          ? Math.max(0, Number(time) || 0)
          : Math.max(0, Number(cur.currentPosition) || 0);
      this.screenManager?.applyScreenState?.({
        ...cur,
        playing: action === 'pause' ? false : action === 'play' ? true : cur.playing,
        basePosition: nextPos,
        position: nextPos,
        updatedAtMs: Date.now(),
        serverNow: Date.now()
      });
    }
    this.refresh();
  }

  _submitYouTube() {
    const raw = String(this.els.ytUrl?.value || '').trim();
    const videoId = parseYouTubeVideoId(raw);
    if (!videoId) {
      this._setFeedback('Lien ou identifiant YouTube invalide.', true);
      return;
    }
    const title = String(this.els.ytTitle?.value || '').trim().slice(0, 80) || `YouTube (${videoId})`;
    this._setFeedback('Diffusion YouTube lancée pour tous les joueurs.');
    this._sendSource('youtube', videoId, title);
  }

  async _submitMp4() {
    if (this._uploading) return;
    const file = this.els.mp4File?.files?.[0];
    if (!file) {
      this._setFeedback('Sélectionnez d’abord un fichier MP4.', true);
      return;
    }
    const isMp4 = file.type === 'video/mp4' || /\.mp4$/i.test(file.name || '');
    if (!isMp4) {
      this._setFeedback('Format non pris en charge : choisissez un fichier .mp4.', true);
      return;
    }
    if (file.size <= 0 || file.size > MAX_SCREEN_VIDEO_BYTES) {
      this._setFeedback(
        `Vidéo trop volumineuse (${Math.round(MAX_SCREEN_VIDEO_BYTES / 1048576)} Mo maximum).`,
        true
      );
      return;
    }

    const title =
      String(this.els.mp4Title?.value || '').trim().slice(0, 80) ||
      String(file.name || 'Vidéo MP4').replace(/\.mp4$/i, '').slice(0, 80);

    if (!this.network?.connected) {
      const blobUrl = URL.createObjectURL(file);
      this._setFeedback('Lecture locale activée (mode hors-ligne).');
      this._sendSource('mp4', blobUrl, title);
      return;
    }

    this._uploading = true;
    this.els.mp4Send.disabled = true;
    this.els.uploadProgress?.classList.remove('hidden');
    if (this.els.uploadFill) this.els.uploadFill.style.width = '5%';
    this._setFeedback('Envoi de la vidéo MP4 au serveur...');
    try {
      const res = await this.network.uploadScreenVideo(file, (ratio) => {
        if (this.els.uploadFill) {
          this.els.uploadFill.style.width = `${Math.max(5, Math.min(100, Math.round(ratio * 100)))}%`;
        }
      });
      this._sendSource('mp4', res.url, title);
      this._setFeedback('Vidéo MP4 diffusée et synchronisée pour tous les joueurs.');
      if (this.els.mp4File) this.els.mp4File.value = '';
    } catch (err) {
      this._setFeedback(err?.message || 'Impossible d’envoyer la vidéo MP4.', true);
    } finally {
      this._uploading = false;
      this.els.mp4Send.disabled = false;
      setTimeout(() => {
        if (!this._uploading) this.els.uploadProgress?.classList.add('hidden');
      }, 600);
    }
  }

  isOpen() {
    return Boolean(this.root && !this.root.classList.contains('hidden'));
  }

  open(entry) {
    if (!this.root || !entry) return;
    this.activeEntry = entry;
    this.screenManager?.unlockAudio?.();
    if (this.els.title) {
      const cleanName = String(entry.label || 'Écran vidéo').replace(/^\[E\]\s*📺\s*/, '');
      this.els.title.textContent = `📺 ${cleanName || 'Écran vidéo'}`;
    }
    if (this.els.audioInfo) {
      const a = entry.audio || {};
      this.els.audioInfo.textContent =
        a.enabled === false
          ? `Dimensions : ${entry.width}m × ${entry.height}m • Son désactivé (muet)`
          : `Dimensions : ${entry.width}m × ${entry.height}m • Son spatial : ${Math.round((a.volume ?? 1) * 100)}% (${a.refDistance}m → ${a.maxDistance}m)`;
    }
    this._setFeedback('');
    this.root.classList.remove('hidden');
    this.refresh();
    clearInterval(this._tickTimer);
    this._tickTimer = setInterval(() => this.refresh(), 400);
    this.onOpen?.(entry);
  }

  close() {
    if (!this.isOpen()) return false;
    clearInterval(this._tickTimer);
    this._tickTimer = null;
    this.root.classList.add('hidden');
    this.activeEntry = null;
    this.onClose?.();
    return true;
  }

  refreshIfOpen(screenState) {
    if (!this.isOpen() || !this.activeEntry) return;
    if (screenState?.screenId && screenState.screenId !== this.activeEntry.screenId) return;
    this.refresh();
  }

  refresh() {
    if (!this.isOpen() || !this.activeEntry) return;
    const st = this._currentState();
    const hasVideo = Boolean(st && st.kind);
    if (this.els.stateBadge) {
      this.els.stateBadge.textContent = !hasVideo
        ? 'En attente'
        : st.playing
          ? st.kind === 'youtube'
            ? 'YOUTUBE • EN DIRECT'
            : 'MP4 • EN DIRECT'
          : 'EN PAUSE';
      this.els.stateBadge.className = `vsm-badge ${!hasVideo ? 'idle' : st.playing ? 'live' : 'paused'}`;
    }
    if (this.els.author) {
      this.els.author.textContent = hasVideo && st.by ? `Lancé par ${st.by}` : '';
    }
    const pos = hasVideo ? Number(st.currentPosition) || 0 : 0;
    if (this.els.timeLabel) {
      this.els.timeLabel.textContent = formatClock(pos);
    }
    if (this.els.videoTitle) {
      this.els.videoTitle.textContent = hasVideo
        ? st.title || (st.kind === 'youtube' ? `Vidéo YouTube (${st.videoId})` : 'Vidéo MP4')
        : 'Aucune vidéo en cours de lecture';
    }
    this.els.controlsRow?.classList.toggle('hidden', !hasVideo);
    this.els.seekWrap?.classList.toggle('hidden', !hasVideo);
    if (hasVideo && this.els.btnToggle) {
      this.els.btnToggle.textContent = st.playing ? '⏸ Pause' : '▶ Lecture';
    }
    if (hasVideo && this.els.seek && document.activeElement !== this.els.seek) {
      const slot = this.screenManager?.slots?.get?.(this.activeEntry.screenId);
      const dur = Number(slot?.video?.duration) || Number(slot?.ytPlayer?.getDuration?.()) || Math.max(600, Math.ceil(pos + 60));
      this.els.seek.max = String(Math.max(10, Math.round(dur)));
      this.els.seek.value = String(Math.min(Math.round(dur), Math.round(pos)));
    }
    if (this.els.btnUnlockAudio) {
      this.els.btnUnlockAudio.classList.toggle('hidden', !this.screenManager?.hasMutedAutoplay?.());
    }
  }
}
