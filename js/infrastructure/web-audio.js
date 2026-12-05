// Infrastructure Layer: AudioAdapter backed by Web Audio API (SFX) + HTML5 Audio (looping BGM).
let ctx = null;
let S = { musicVolume: 0.8, sfxVolume: 0.8 };

// Looping BGM state (Web Audio GainNode + soft limiter boosts above 1.0 for weak speakers)
const BGM_GAIN = 1.65;
const SFX_GAIN = 1.15;
let bgmEl = null;
let bgmSrc = null;
let bgmPausedByCaller = false;
let gestureHooked = false;
let bgmSourceNode = null;
let bgmGainNode = null;
let bgmLimiterNode = null;
let bgmBoostedEl = null;

// Preloaded SFX maps (Web Audio decoded buffers for zero-latency overlap + HTML5 Audio fallback)
const sfxSrcMap = new Map();
const sfxBuffers = new Map();
const sfxPending = new Set();
const sfxElements = new Map();

function readMusicLevel() {
  const raw = S?.musicVolume !== undefined ? S.musicVolume : S?.volume;
  const v = Number(raw);
  if (!Number.isFinite(v) || v <= 0) return 0;
  return Math.max(0, Math.min(1, v));
}

function readSfxLevel() {
  const raw = S?.sfxVolume !== undefined ? S.sfxVolume : (S?.sfx === false ? 0 : S?.volume);
  const v = Number(raw);
  if (!Number.isFinite(v) || v <= 0) return 0;
  return Math.max(0, Math.min(1, v));
}

function targetBgmVolume() {
  return readMusicLevel() * BGM_GAIN;
}

function targetSfxVolume() {
  return readSfxLevel() * SFX_GAIN;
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

function applyBgmVolume() {
  if (!bgmEl) return 0;
  const vol = targetBgmVolume();
  if (bgmGainNode && bgmBoostedEl === bgmEl) {
    bgmEl.volume = 1;
    bgmGainNode.gain.value = vol;
  } else {
    bgmEl.volume = Math.max(0, Math.min(1, vol));
  }
  return vol;
}

function canBoostBgm() {
  if (typeof window === 'undefined') return false;
  if (typeof location !== 'undefined' && location.protocol === 'file:') return false;
  return !!(window.AudioContext || window.webkitAudioContext);
}

function attachBgmBoost(el) {
  if (!el || el !== bgmEl || bgmBoostedEl === el) return;
  if (!ctx || ctx.state !== 'running') return;
  if (!canBoostBgm()) return;
  if (typeof ctx.createMediaElementSource !== 'function') return;
  try {
    const source = ctx.createMediaElementSource(el);
    const gain = ctx.createGain();
    gain.gain.value = targetBgmVolume();
    if (!bgmLimiterNode && typeof ctx.createDynamicsCompressor === 'function') {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -6;
      comp.knee.value = 12;
      comp.ratio.value = 8;
      comp.attack.value = 0.003;
      comp.release.value = 0.15;
      comp.connect(ctx.destination);
      bgmLimiterNode = comp;
    }
    source.connect(gain);
    gain.connect(bgmLimiterNode || ctx.destination);
    bgmSourceNode = source;
    bgmGainNode = gain;
    bgmBoostedEl = el;
    el.volume = 1;
    if (!el.paused) unhookGestureRetry();
  } catch {
    // Fall back gracefully to native HTML5 Audio volume
    bgmSourceNode = null;
    bgmGainNode = null;
    bgmBoostedEl = null;
  }
}

function tryPlayBgm() {
  if (!bgmEl || !bgmSrc || bgmPausedByCaller) return;
  if (ctx && ctx.state === 'running') attachBgmBoost(bgmEl);
  const vol = applyBgmVolume();
  if (vol <= 0) return;
  if (!bgmEl.paused) {
    if (!canBoostBgm() || bgmBoostedEl === bgmEl) unhookGestureRetry();
    else hookGestureRetry();
    return;
  }
  try {
    const p = bgmEl.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        if (!canBoostBgm() || bgmBoostedEl === bgmEl) unhookGestureRetry();
        else hookGestureRetry();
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
    const vol = applyBgmVolume();
    if (vol <= 0) {
      try { bgmEl.pause(); } catch { /* ignore */ }
    } else if (!bgmPausedByCaller && bgmSrc && bgmEl.paused) {
      tryPlayBgm();
    }
  }
}

function decodeSfxBuffer(name, src) {
  if (!ctx || sfxBuffers.has(name) || sfxPending.has(name) || typeof fetch !== 'function') return;
  sfxPending.add(name);
  fetch(src)
    .then((res) => (res.ok ? res.arrayBuffer() : null))
    .then((buf) => (buf && ctx ? ctx.decodeAudioData(buf) : null))
    .then((decoded) => {
      if (decoded) sfxBuffers.set(name, decoded);
    })
    .catch(() => { /* fall back to HTML5 Audio / oscillator */ })
    .finally(() => {
      sfxPending.delete(name);
    });
}

export function registerSfx(map = {}) {
  for (const [name, src] of Object.entries(map || {})) {
    if (!src) continue;
    sfxSrcMap.set(name, src);
    if (typeof Audio !== 'undefined' && !sfxElements.has(name)) {
      try {
        const el = new Audio(src);
        el.preload = 'auto';
        sfxElements.set(name, el);
      } catch { /* ignore */ }
    }
    if (ctx) decodeSfxBuffer(name, src);
  }
}

export function unlock() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') {
      const p = ctx.resume();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (bgmEl) attachBgmBoost(bgmEl);
        }).catch(() => {});
      }
    } else if (bgmEl) {
      attachBgmBoost(bgmEl);
    }
    for (const [name, src] of sfxSrcMap.entries()) {
      decodeSfxBuffer(name, src);
    }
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
    el.volume = Math.max(0, Math.min(1, targetBgmVolume()));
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
  try { bgmSourceNode?.disconnect(); } catch { /* ignore */ }
  try { bgmGainNode?.disconnect(); } catch { /* ignore */ }
  bgmSourceNode = null;
  bgmGainNode = null;
  bgmBoostedEl = null;
  if (bgmEl) {
    try {
      bgmEl.pause();
      bgmEl.currentTime = 0;
    } catch { /* ignore */ }
    bgmEl = null;
  }
}

function tone(freq, start, dur, type = 'square', gain = 0.12) {
  const level = readSfxLevel();
  if (level <= 0) return;
  const t = ctx.currentTime + start;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(gain * level, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

const FALLBACK_SOUNDS = {
  tap: () => tone(660, 0, 0.06),
  coin: () => { tone(988, 0, 0.07); tone(1319, 0.06, 0.12); },
  bill: () => tone(480, 0, 0.08, 'triangle', 0.1),
  hint: () => tone(784, 0, 0.12, 'sine', 0.12),
  correct: () => { tone(523, 0, 0.1); tone(659, 0.1, 0.1); tone(784, 0.2, 0.18); },
  wrong: () => { tone(300, 0, 0.14, 'triangle'); tone(220, 0.14, 0.2, 'triangle'); },
  equip: () => { tone(523, 0, 0.07); tone(784, 0.06, 0.07); tone(1046, 0.12, 0.14); },
  stop: () => { tone(440, 0, 0.1, 'triangle'); tone(440, 0.14, 0.14, 'triangle'); },
  win: () => { tone(523, 0, 0.1); tone(659, 0.1, 0.1); tone(784, 0.2, 0.1); tone(1046, 0.3, 0.28); },
  gameover: () => { tone(392, 0, 0.16, 'triangle'); tone(349, 0.16, 0.16, 'triangle'); tone(294, 0.32, 0.26, 'triangle'); },
};

export function sfx(name) {
  const vol = targetSfxVolume();
  if (vol <= 0) return;

  // 1. Prefer decoded Web Audio buffer for crisp, zero-latency overlapping SFX
  const buffer = sfxBuffers.get(name);
  if (ctx && buffer) {
    try {
      if (ctx.state === 'suspended') ctx.resume();
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      gain.gain.value = vol;
      source.connect(gain).connect(ctx.destination);
      source.start(0);
      return;
    } catch { /* fall through */ }
  }

  // 2. HTML5 Audio element clone fallback (works before decode completes or on file://)
  const src = sfxSrcMap.get(name);
  if (src && typeof Audio !== 'undefined') {
    try {
      const base = sfxElements.get(name);
      const el = base ? base.cloneNode() : new Audio(src);
      el.volume = Math.max(0, Math.min(1, vol));
      const p = el.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      return;
    } catch { /* fall through */ }
  }

  // 3. Lightweight Web Audio oscillator fallback
  if (!ctx) return;
  try { FALLBACK_SOUNDS[name]?.(); } catch { /* ignore */ }
}

export function createWebAudioAdapter(sfxMap) {
  if (sfxMap) registerSfx(sfxMap);
  return { unlock, setSettings, registerSfx, sfx, playBgm, pauseBgm, resumeBgm, stopBgm };
}
