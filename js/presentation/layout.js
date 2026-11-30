
export const STAGE_W = 1280;
export const STAGE_H = 720;
let scaleX = 1;
let scaleY = 1;

function getViewportSize() {
  const vv = window.visualViewport;
  const typingInInput = document.activeElement?.tagName === 'INPUT';
  const vw = vv?.width || window.innerWidth;
  // Avoid crushing the stage when mobile soft keyboard opens while typing in Login/Sign-Up
  const vh = typingInInput ? window.innerHeight : (vv?.height || window.innerHeight);
  return { vw, vh };
}

export function fitStage() {
  const stage = document.getElementById('stage');
  if (!stage) return;
  const { vw, vh } = getViewportSize();
  const scale = Math.min(vw / STAGE_W, vh / STAGE_H) || 1;
  scaleX = scale;
  scaleY = scale;
  const offsetX = Math.floor((vw - STAGE_W * scale) / 2);
  const offsetY = Math.floor((vh - STAGE_H * scale) / 2);
  stage.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;
}

/** Binds window, orientation, and visualViewport resize events to keep the stage centered on mobile. */
export function bindViewportResize(onResize) {
  const handler = () => {
    fitStage();
    onResize?.();
  };
  window.addEventListener('resize', handler);
  window.addEventListener('orientationchange', handler);
  window.visualViewport?.addEventListener('resize', handler);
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
    const { vw, vh } = getViewportSize();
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

/** Wires a dedicated top-right fullscreen toggle button using the Fullscreen API. */
export function setupFullscreenButton(btnId = 'btn-fullscreen') {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  const docEl = document.documentElement;
  const supported = !!(
    docEl.requestFullscreen ||
    docEl.webkitRequestFullscreen ||
    document.fullscreenEnabled ||
    document.webkitFullscreenEnabled
  );
  if (!supported) {
    btn.hidden = true;
    return;
  }

  const isFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const sync = () => {
    const active = isFs();
    btn.classList.toggle('is-fullscreen', active);
    btn.setAttribute('aria-pressed', String(active));
    const label = active ? 'Exit Full Screen' : 'Enter Full Screen';
    btn.title = label;
    btn.setAttribute('aria-label', label);
    fitStage();
  };

  btn.addEventListener('click', () => {
    if (isFs()) {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      exit?.call(document)?.catch?.(() => {});
    } else {
      const enter = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
      const p = enter?.call(docEl);
      if (p && typeof p.then === 'function') {
        p.then(() => screen.orientation?.lock?.('landscape')?.catch?.(() => {})).catch(() => {});
      }
    }
  });

  document.addEventListener('fullscreenchange', sync);
  document.addEventListener('webkitfullscreenchange', sync);
  sync();
}
