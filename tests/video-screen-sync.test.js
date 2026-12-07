import test from 'node:test';
import assert from 'node:assert/strict';
import { computeScreenPosition } from '../src/core/screenMedia.js';
import { ScreenHub } from '../server/screenHub.js';
import { VideoScreenManager } from '../src/world/VideoScreenManager.js';

test('computeScreenPosition gère basePosition/updatedAtMs et les snapshots serveur position/serverNow', () => {
  assert.equal(computeScreenPosition({ playing: true, basePosition: 10, updatedAtMs: 1000 }, 6000), 15);
  assert.equal(computeScreenPosition({ playing: true, position: 0, serverNow: 2000 }, 2800), 0.8);
  assert.equal(computeScreenPosition({ playing: true, position: 12.5, serverNow: 5000 }, 8500), 16);
  assert.equal(computeScreenPosition({ playing: false, position: 24, serverNow: 5000 }, 15000), 24);
  assert.equal(computeScreenPosition({ playing: true, basePosition: 0, position: 30, updatedAtMs: 1000, serverNow: 5000 }, 3000), 2);
});

test('ScreenHub.snapshot fournit position, basePosition, updatedAtMs et serverNow cohérents', () => {
  const hub = new ScreenHub();
  const t0 = 1_700_000_000_000;
  const setRes = hub.setSource(
    'plateau-u300',
    { screenId: 'scr-1', kind: 'mp4', url: '/media/screens/0123456789abcdef.mp4', title: 'Démo' },
    'Eleve1',
    t0
  );
  assert.equal(setRes.ok, true);
  assert.equal(setRes.screen.position, 0);
  assert.equal(setRes.screen.basePosition, 0);
  assert.equal(setRes.screen.updatedAtMs, t0);
  assert.equal(setRes.screen.serverNow, t0);

  assert.equal(computeScreenPosition(setRes.screen, t0 + 500), 0.5);
  assert.equal(computeScreenPosition(setRes.screen, t0 + 3500), 3.5);

  const lateSnap = hub.snapshot('plateau-u300', 'scr-1', t0 + 12000);
  assert.equal(lateSnap.position, 12);
  assert.equal(lateSnap.basePosition, 12);
  assert.equal(lateSnap.updatedAtMs, t0 + 12000);
  assert.equal(computeScreenPosition(lateSnap, t0 + 14500), 14.5);

  const pauseRes = hub.control('plateau-u300', { screenId: 'scr-1', action: 'pause', time: 18 }, 'Eleve1', t0 + 18000);
  assert.equal(pauseRes.ok, true);
  assert.equal(pauseRes.screen.playing, false);
  assert.equal(pauseRes.screen.basePosition, 18);
  assert.equal(computeScreenPosition(pauseRes.screen, t0 + 30000), 18);
});

test('VideoScreenManager MP4 continue sans jamais boucler à 0s, synchronise la dérive et s’arrête à la fin', () => {
  const realDateNow = Date.now;
  const realPerfNow = performance.now.bind(performance);
  let fakeEpoch = 1_700_000_100_000;
  let fakePerf = 1000;
  Date.now = () => fakeEpoch;
  performance.now = () => fakePerf;

  try {
    const hub = new ScreenHub();
    const mgr = new VideoScreenManager(null);
    const entry = {
      screenId: 'scr-mp4',
      width: 4,
      height: 2.25,
      audio: { enabled: true, volume: 1, refDistance: 2, maxDistance: 30, rolloff: 1.5 }
    };
    mgr.screens.set('scr-mp4', entry);

    let currentTime = 0;
    const seekHistory = [];
    let playCalls = 0;
    let pauseCalls = 0;
    const fakeVideo = {
      duration: 20,
      readyState: 4,
      paused: false,
      seeking: false,
      ended: false,
      muted: false,
      volume: 1,
      get currentTime() {
        return currentTime;
      },
      set currentTime(val) {
        seekHistory.push(val);
        currentTime = val;
      },
      play() {
        playCalls += 1;
        this.paused = false;
        return Promise.resolve();
      },
      pause() {
        pauseCalls += 1;
        this.paused = true;
      }
    };

    const setRes = hub.setSource(
      'plateau-u300',
      { screenId: 'scr-mp4', kind: 'mp4', url: '/media/screens/0123456789abcdef.mp4', title: 'Test MP4' },
      'Eleve1',
      fakeEpoch
    );
    const normalized = mgr._normalizeState(setRes.screen);
    mgr.states.set('scr-mp4', normalized);
    mgr.slots.set('scr-mp4', {
      screenId: 'scr-mp4',
      kind: 'mp4',
      url: setRes.screen.url,
      state: normalized,
      entry,
      video: fakeVideo,
      autoplayMuted: false,
      playPending: false,
      lastPlayAttemptAt: 0,
      lastSeekAt: 0,
      ended: false
    });

    for (let step = 1; step <= 12; step++) {
      fakeEpoch += 500;
      fakePerf += 500;
      currentTime += 0.5;
      mgr.update(null, null);
    }

    assert.equal(seekHistory.length, 0, 'Aucune réinitialisation de currentTime pendant une lecture normale');
    assert.equal(playCalls, 0);
    assert.equal(currentTime, 6);

    fakeEpoch += 2000;
    fakePerf += 2000;
    currentTime += 0.2;
    mgr.update(null, null);
    assert.equal(seekHistory.length, 1, 'La synchronisation multijoueur corrige une vraie dérive (>0.75s)');
    assert.ok(Math.abs(currentTime - 8) < 0.01);

    const pauseRes = hub.control('plateau-u300', { screenId: 'scr-mp4', action: 'pause', time: 8 }, 'Eleve1', fakeEpoch);
    mgr.applyScreenState(pauseRes.screen);
    assert.equal(fakeVideo.paused, true);
    assert.equal(pauseCalls, 1);

    const playRes = hub.control('plateau-u300', { screenId: 'scr-mp4', action: 'play', time: 8 }, 'Eleve1', fakeEpoch + 1000);
    fakeEpoch += 1000;
    fakePerf += 1000;
    mgr.applyScreenState(playRes.screen);
    assert.equal(fakeVideo.paused, false);
    assert.equal(playCalls, 1);

    fakeEpoch += 12500;
    fakePerf += 12500;
    currentTime = 20;
    fakeVideo.ended = true;
    fakeVideo.paused = true;
    const playCallsBeforeEnd = playCalls;
    const seeksBeforeEnd = seekHistory.length;
    mgr.update(null, null);
    mgr.update(null, null);
    assert.equal(playCalls, playCallsBeforeEnd, 'Ne relance pas la vidéo MP4 une fois terminée');
    assert.equal(seekHistory.length, seeksBeforeEnd, 'Ne remet pas currentTime à 0 une fois terminée');
  } finally {
    Date.now = realDateNow;
    performance.now = realPerfNow;
  }
});

test('VideoScreenManager YouTube lit en continu sans seekTo(0), gère pause/seek et la fin de vidéo', () => {
  const realDateNow = Date.now;
  const realPerfNow = performance.now.bind(performance);
  let fakeEpoch = 1_700_000_200_000;
  let fakePerf = 5000;
  Date.now = () => fakeEpoch;
  performance.now = () => fakePerf;

  try {
    const hub = new ScreenHub();
    const mgr = new VideoScreenManager(null);
    const entry = {
      screenId: 'scr-yt',
      width: 4,
      height: 2.25,
      audio: { enabled: true, volume: 1, refDistance: 2, maxDistance: 30, rolloff: 1.5 }
    };
    mgr.screens.set('scr-yt', entry);

    let ytTime = 0;
    let ytState = 1;
    let muted = false;
    const seekCalls = [];
    let playCalls = 0;
    let pauseCalls = 0;

    const fakeYtPlayer = {
      getPlayerState: () => ytState,
      getCurrentTime: () => ytTime,
      getDuration: () => 30,
      isMuted: () => muted,
      mute: () => {
        muted = true;
      },
      unMute: () => {
        muted = false;
      },
      setVolume: () => {},
      playVideo: () => {
        playCalls += 1;
        ytState = 1;
      },
      pauseVideo: () => {
        pauseCalls += 1;
        ytState = 2;
      },
      seekTo: (t) => {
        seekCalls.push(t);
        ytTime = t;
      }
    };

    const setRes = hub.setSource(
      'plateau-u300',
      { screenId: 'scr-yt', kind: 'youtube', videoId: 'dQw4w9WgXcQ', title: 'Test YT' },
      'Eleve1',
      fakeEpoch
    );
    const normalized = mgr._normalizeState(setRes.screen);
    mgr.states.set('scr-yt', normalized);
    mgr.slots.set('scr-yt', {
      screenId: 'scr-yt',
      kind: 'youtube',
      videoId: 'dQw4w9WgXcQ',
      state: normalized,
      entry,
      wrapper: { style: {} },
      cssObject: { position: { copy() {} }, quaternion: { copy() {} } },
      ytPlayer: fakeYtPlayer,
      ytReady: true,
      autoplayMuted: false,
      lastYtSyncAt: fakePerf,
      lastSeekAt: 0,
      ended: false,
      lastOccludedCheckAt: 0,
      lastOccluded: false
    });

    for (let step = 1; step <= 8; step++) {
      fakeEpoch += 700;
      fakePerf += 700;
      ytTime += 0.7;
      mgr.update(null, null);
    }

    assert.equal(seekCalls.length, 0, 'Aucun seekTo intempestif pendant une lecture YouTube normale');
    assert.equal(playCalls, 0);

    fakeEpoch += 3000;
    fakePerf += 3000;
    ytTime += 0.5;
    mgr.update(null, null);
    assert.equal(seekCalls.length, 1, 'Corrige une vraie dérive YouTube (>1.5s)');
    assert.ok(Math.abs(ytTime - 8.6) < 0.05);

    const seekRes = hub.control('plateau-u300', { screenId: 'scr-yt', action: 'seek', time: 20 }, 'Eleve1', fakeEpoch);
    mgr.applyScreenState(seekRes.screen);
    assert.ok(Math.abs(ytTime - 20) < 0.05);

    const pauseRes = hub.control('plateau-u300', { screenId: 'scr-yt', action: 'pause', time: 20 }, 'Eleve1', fakeEpoch);
    mgr.applyScreenState(pauseRes.screen);
    assert.equal(ytState, 2);
    assert.equal(pauseCalls, 1);

    const resumeRes = hub.control('plateau-u300', { screenId: 'scr-yt', action: 'play', time: 20 }, 'Eleve1', fakeEpoch + 500);
    fakeEpoch += 500;
    fakePerf += 500;
    mgr.applyScreenState(resumeRes.screen);
    assert.equal(ytState, 1);
    assert.equal(playCalls, 1);

    fakeEpoch += 11000;
    fakePerf += 11000;
    ytTime = 30;
    ytState = 0;
    const playBeforeEnd = playCalls;
    const seekBeforeEnd = seekCalls.length;
    mgr.update(null, null);
    fakeEpoch += 1000;
    fakePerf += 1000;
    mgr.update(null, null);
    assert.equal(playCalls, playBeforeEnd, 'Ne relance pas YouTube après la fin (ENDED)');
    assert.equal(seekCalls.length, seekBeforeEnd, 'Ne fait pas seekTo(0) après la fin YouTube');
  } finally {
    Date.now = realDateNow;
    performance.now = realPerfNow;
  }
});
