
export const STAGE_W = 1280;
export const STAGE_H = 720;
let scaleX = 1;
let scaleY = 1;

export function fitStage() {
  const stage = document.getElementById('stage');
  if (!stage) return;
  const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H) || 1;
  scaleX = scale;
  scaleY = scale;
  const offsetX = Math.floor((window.innerWidth - STAGE_W * scale) / 2);
  const offsetY = Math.floor((window.innerHeight - STAGE_H * scale) / 2);
  stage.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;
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
      enter?.call(docEl)?.catch?.(() => {});
    }
  });

  document.addEventListener('fullscreenchange', sync);
  document.addEventListener('webkitfullscreenchange', sync);
  sync();
}
