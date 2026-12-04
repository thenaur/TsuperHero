
export const STAGE_W = 1280;
export const STAGE_H = 720;
let scaleX = 1;
let scaleY = 1;
let lastNormalViewport = null;
let lastFocusedInput = null;

function isTextInput(el) {
  if (!el) return false;
  if (el.tagName === 'TEXTAREA') return true;
  if (el.tagName !== 'INPUT') return false;
  const nonText = new Set(['range', 'checkbox', 'radio', 'button', 'submit', 'reset', 'file', 'color']);
  return !nonText.has((el.type || 'text').toLowerCase());
}

function getElementCenterStageY(el, stage) {
  if (!el || !stage || !stage.contains(el)) return null;
  let y = el.offsetTop + el.offsetHeight / 2;
  let parent = el.offsetParent;
  while (parent && parent !== stage) {
    y += parent.offsetTop;
    parent = parent.offsetParent;
  }
  return parent === stage ? y : null;
}

function getRawVisibleViewport() {
  const vv = window.visualViewport;
  const vw = vv?.width || window.innerWidth;
  const vh = vv?.height || window.innerHeight;
  return { vw, vh };
}

function getLayoutMetrics() {
  const { vw: visW, vh: visH } = getRawVisibleViewport();
  const isCoarse = Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);
  const activeInput = isTextInput(document.activeElement) ? document.activeElement : null;
  if (activeInput) lastFocusedInput = activeInput;

  const sameWidth = lastNormalViewport && Math.abs(visW - lastNormalViewport.vw) < 60;
  const heightDropped = lastNormalViewport && visH < lastNormalViewport.vh * (activeInput ? 0.92 : 0.75);
  const keyboardOpen = Boolean(isCoarse && sameWidth && heightDropped);

  if (!keyboardOpen) {
    lastNormalViewport = { vw: visW, vh: visH };
    if (!activeInput) lastFocusedInput = null;
  }

  const base = keyboardOpen ? lastNormalViewport : { vw: visW, vh: visH };
  return {
    vw: base.vw,
    vh: base.vh,
    visW,
    visH,
    keyboardOpen,
    focusedInput: activeInput || (keyboardOpen ? lastFocusedInput : null),
  };
}

export function fitStage() {
  const stage = document.getElementById('stage');
  if (!stage) return;
  const { vw, vh, visW, visH, keyboardOpen, focusedInput } = getLayoutMetrics();
  const scale = Math.min(vw / STAGE_W, vh / STAGE_H) || 1;
  scaleX = scale;
  scaleY = scale;
  const offsetX = Math.floor((visW - STAGE_W * scale) / 2);
  let offsetY = Math.floor((vh - STAGE_H * scale) / 2);

  if (keyboardOpen) {
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
    const inputCenterY = getElementCenterStageY(focusedInput, stage);
    if (inputCenterY !== null) {
      const scaledStageH = STAGE_H * scale;
      const desiredY = Math.round(visH / 2 - inputCenterY * scale);
      const minOffsetY = Math.floor(visH - scaledStageH);
      offsetY = Math.max(minOffsetY, Math.min(0, desiredY));
    }
  }

  stage.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;
}

/** Binds window, orientation, focus, and visualViewport resize events to keep the stage centered on mobile. */
export function bindViewportResize(onResize) {
  let focusTimer = null;
  const handler = () => {
    fitStage();
    onResize?.();
  };
  const onFocusChange = () => {
    handler();
    clearTimeout(focusTimer);
    focusTimer = setTimeout(handler, 120);
  };
  window.addEventListener('resize', handler);
  window.addEventListener('orientationchange', handler);
  window.visualViewport?.addEventListener('resize', handler);
  window.visualViewport?.addEventListener('scroll', handler);
  document.addEventListener('focusin', onFocusChange);
  document.addEventListener('focusout', onFocusChange);
  handler();
  return handler;
}

/** Shows a landscape prompt overlay on touch mobile devices held in portrait orientation. */
export function setupRotateOverlay({ overlayId = 'rotate-overlay', dismissId = 'rotate-dismiss', onToggle } = {}) {
  const overlay = document.getElementById(overlayId);
  if (!overlay) return () => {};

  let dismissedForPortrait = false;
  let lastShown = false;

  const isMobilePortrait = () => {
    const coarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    const { vw, vh } = getLayoutMetrics();
    return Boolean(coarse && vh > vw && vw <= 900);
  };

  const sync = () => {
    const portrait = isMobilePortrait();
    if (!portrait) dismissedForPortrait = false;
    const shouldShow = portrait && !dismissedForPortrait;
    overlay.hidden = !shouldShow;
    if (shouldShow !== lastShown) {
      lastShown = shouldShow;
      onToggle?.(shouldShow);
    }
  };

  const dismissBtn = document.getElementById(dismissId);
  if (dismissBtn) {
    dismissBtn.addEventListener('click', () => {
      dismissedForPortrait = true;
      sync();
    });
  }

  sync();
  return sync;
}

/** Element position in stage coordinates (unscaled). */
export function stageRect(el) {
  const s = document.getElementById('stage').getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return {
    left: (r.left - s.left) / scaleX,
    top: (r.top - s.top) / scaleY,
    width: r.width / scaleX,
    height: r.height / scaleY,
  };
}

const FS_PREF_KEY = 'tsuperhero.fullscreen';

function getFullscreenDocument() {
  try {
    if (window.top && window.top !== window && window.top.document) {
      return window.top.document;
    }
  } catch { /* cross-origin or file:// fallback */ }
  return document;
}

function readWantFullscreen() {
  try { return sessionStorage.getItem(FS_PREF_KEY) === '1'; } catch { return false; }
}

function writeWantFullscreen(on) {
  try { sessionStorage.setItem(FS_PREF_KEY, on ? '1' : '0'); } catch { /* ignore */ }
}

/**
 * Wires a dedicated top-right fullscreen toggle button using the Fullscreen API.
 * When hosted inside index.html's persistent shell, fullscreens the top-level document
 * so navigating between login.html and game.html never drops fullscreen.
 * When opened directly, persists intent in sessionStorage and restores on first gesture.
 */
export function setupFullscreenButton(btnId = 'btn-fullscreen') {
  const btn = document.getElementById(btnId);
  if (!btn) return;

  const fsDoc = getFullscreenDocument();
  const fsRoot = fsDoc.documentElement;
  const isHostedInShell = fsDoc !== document;

  const supported = !!(
    fsRoot.requestFullscreen ||
    fsRoot.webkitRequestFullscreen ||
    fsDoc.fullscreenEnabled ||
    fsDoc.webkitFullscreenEnabled
  );
  if (!supported) {
    btn.hidden = true;
    return;
  }

  let navigatingAway = false;
  let entering = false;

  const isFs = () => !!(fsDoc.fullscreenElement || fsDoc.webkitFullscreenElement);

  const sync = () => {
    const active = isFs();
    btn.classList.toggle('is-fullscreen', active);
    btn.setAttribute('aria-pressed', String(active));
    const label = active ? 'Exit Full Screen' : 'Enter Full Screen';
    btn.title = label;
    btn.setAttribute('aria-label', label);
    fitStage();
  };

  const enterFs = () => {
    const enter = fsRoot.requestFullscreen || fsRoot.webkitRequestFullscreen;
    if (!enter) return;
    entering = true;
    writeWantFullscreen(true);
    try {
      const p = enter.call(fsRoot);
      if (p && typeof p.then === 'function') {
        p.then(() => {
          screen.orientation?.lock?.('landscape')?.catch?.(() => {});
        }).catch(() => {}).finally(() => {
          entering = false;
          sync();
        });
      } else {
        entering = false;
        sync();
      }
    } catch {
      entering = false;
      sync();
    }
  };

  const exitFs = () => {
    writeWantFullscreen(false);
    const exit = fsDoc.exitFullscreen || fsDoc.webkitExitFullscreen;
    try {
      const p = exit?.call(fsDoc);
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch { /* ignore */ }
  };

  const onFsChange = () => {
    // Only clear stored preference when the player explicitly exits (e.g. Esc or Exit button),
    // never when the browser drops fullscreen during a direct page navigation.
    if (!isFs() && !navigatingAway && !entering) {
      writeWantFullscreen(false);
    }
    sync();
  };

  btn.addEventListener('click', () => {
    if (isFs()) exitFs();
    else enterFs();
  });

  // Fallback for direct visits to html/login.html or html/game.html outside index.html:
  // if fullscreen was active before navigation, immediately restore on the player's first gesture.
  let restoreHooked = false;
  const unhookRestore = () => {
    if (!restoreHooked) return;
    restoreHooked = false;
    window.removeEventListener('pointerdown', onRestoreGesture, true);
    window.removeEventListener('keydown', onRestoreGesture, true);
  };
  const onRestoreGesture = (e) => {
    unhookRestore();
    if (e?.target && btn.contains(e.target)) return;
    if (readWantFullscreen() && !isFs()) enterFs();
  };
  if (!isHostedInShell && readWantFullscreen() && !isFs()) {
    restoreHooked = true;
    window.addEventListener('pointerdown', onRestoreGesture, true);
    window.addEventListener('keydown', onRestoreGesture, true);
  }

  fsDoc.addEventListener('fullscreenchange', onFsChange);
  fsDoc.addEventListener('webkitfullscreenchange', onFsChange);

  const onPageLeave = () => {
    navigatingAway = true;
    unhookRestore();
    fsDoc.removeEventListener('fullscreenchange', onFsChange);
    fsDoc.removeEventListener('webkitfullscreenchange', onFsChange);
  };
  window.addEventListener('beforeunload', () => { navigatingAway = true; });
  window.addEventListener('pagehide', onPageLeave);

  sync();
}
