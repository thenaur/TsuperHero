// Infrastructure Layer: AudioAdapter backed by Web Audio API (SFX) + HTML5 Audio (looping BGM).
let ctx = null;
let S = { volume: 0.8, sfx: true };

// Looping BGM state (cozy relative gain so BGM never drowns out SFX)
const BGM_GAIN = 0.45;
let bgmEl = null;
let bgmSrc = null;
let bgmPausedByCaller = false;
let gestureHooked = false;

function targetBgmVolume() {
  const v = Number(S.volume);
  if (!Number.isFinite(v) || v <= 0) return 0;
  return Math.max(0, Math.min(1, v * BGM_GAIN));
}

function unhookGestureRetry() {
  if (!gestureHooked || typeof window === 'undefined') return;
  gestureHooked = false;
  window.removeEventListener('pointerdown', onUserGesture, true);
  window.removeEventListener('click', onUserGesture, true);
  window.removeEventListener('keydown', onUserGesture, true);
  window.removeEventListener('touchstart', onUserGesture, true);
}

function hookGestureRetry() {
  if (gestureHooked || typeof window === 'undefined') return;
  gestureHooked = true;
  window.addEventListener('pointerdown', onUserGesture, true);
  window.addEventListener('click', onUserGesture, true);
  window.addEventListener('keydown', onUserGesture, true);
  window.addEventListener('touchstart', onUserGesture, true);
}

function onUserGesture() {
  unlock();
}

function tryPlayBgm() {
  if (!bgmEl || !bgmSrc || bgmPausedByCaller) return;
  bgmEl.volume = targetBgmVolume();
  if (bgmEl.volume <= 0) return;
  if (!bgmEl.paused) {
    unhookGestureRetry();
    return;
  }
  try {
    const p = bgmEl.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        unhookGestureRetry();
      }).catch(() => {
        // Browser autoplay policy blocked playback until first click/tap/keypress
        hookGestureRetry();
      });
    }
  } catch {
    hookGestureRetry();
  }
}

export function setSettings(settings) {
  S = settings || S;
  if (bgmEl) {
    const vol = targetBgmVolume();
    bgmEl.volume = vol;
    if (vol <= 0) {
      try { bgmEl.pause(); } catch { /* ignore */ }
    } else if (!bgmPausedByCaller && bgmSrc && bgmEl.paused) {
      tryPlayBgm();
    }
  }
}

export function unlock() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch { /* audio not supported */ }
  tryPlayBgm();
}

export function playBgm(src) {
  if (!src) return stopBgm();
  bgmPausedByCaller = false;
  if (bgmEl && bgmSrc === src) {
    tryPlayBgm();
    return;
  }
  stopBgm();
  bgmSrc = src;
  try {
    const el = new Audio(src);
    el.loop = true;
    el.preload = 'auto';
    el.autoplay = true;
    el.volume = targetBgmVolume();
    el.addEventListener('canplay', () => {
      if (bgmEl === el && el.paused && !bgmPausedByCaller) tryPlayBgm();
    }, { once: true });
    bgmEl = el;
    tryPlayBgm();
  } catch {
    bgmEl = null;
  }
}

export function pauseBgm() {
  bgmPausedByCaller = true;
  if (bgmEl) {
    try { bgmEl.pause(); } catch { /* ignore */ }
  }
}

export function resumeBgm() {
  bgmPausedByCaller = false;
  tryPlayBgm();
}

export function stopBgm() {
  bgmPausedByCaller = false;
  bgmSrc = null;
  unhookGestureRetry();
  if (bgmEl) {
    try {
      bgmEl.pause();
      bgmEl.currentTime = 0;
    } catch { /* ignore */ }
    bgmEl = null;
  }
}

function tone(freq, start, dur, type = 'square', gain = 0.12) {
  const t = ctx.currentTime + start;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(gain * S.volume, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

const SOUNDS = {
  tap: () => tone(660, 0, 0.06),
  coin: () => { tone(988, 0, 0.07); tone(1319, 0.06, 0.12); },
  correct: () => { tone(523, 0, 0.1); tone(659, 0.1, 0.1); tone(784, 0.2, 0.18); },
  wrong: () => { tone(220, 0, 0.18, 'sawtooth'); tone(165, 0.17, 0.25, 'sawtooth'); },
  stop: () => tone(440, 0, 0.12, 'triangle'),
};

export function sfx(name) {
  if (!ctx || !S.sfx || S.volume <= 0) return;
  try { SOUNDS[name]?.(); } catch { /* ignore */ }
}

export function createWebAudioAdapter() {
  return { unlock, setSettings, sfx, playBgm, pauseBgm, resumeBgm, stopBgm };
}
