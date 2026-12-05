// Composition Root (Outermost Ring): Bootstraps html/game.html.
// Wires concrete Infrastructure adapters into Application services and Presentation views.
import { STAGES, LEVEL_ORDER, getStage } from '../domain/data.js?v=31';
import { isUnlocked } from '../domain/progress-rules.js?v=31';
import { Emitter } from '../application/emitter.js?v=1';
import { createProgressService } from '../application/progress-service.js?v=3';
import { createFirebaseSessionGateway } from '../infrastructure/firebase-session-gateway.js?v=2';
import { createLocalSettingsStore } from '../infrastructure/settings-store.js?v=2';
import { createWebAudioAdapter } from '../infrastructure/web-audio.js?v=7';
import { SFX_TRACKS } from '../presentation/assets.js?v=4';
import { bindViewportResize, setupFullscreenButton, setupRotateOverlay } from '../presentation/layout.js?v=14';
import { Play, setAnimationsFrozen } from '../presentation/play.js?v=42';
import { TutorialGuide } from '../presentation/tutorial.js?v=25';

const $ = (id) => document.getElementById(id);

const progressService = createProgressService(createFirebaseSessionGateway());
const settingsStore = createLocalSettingsStore();
const audio = createWebAudioAdapter(SFX_TRACKS);

let currentPlay = null;
let currentGuide = null;
let resumeTimer = null;
let pauseCooldownUntil = 0;
const PAUSE_COOLDOWN_MS = 1200;
const settings = settingsStore.load();
audio.setSettings(settings);

function isEndlessMode() {
  return !!currentPlay?.run?.endless;
}

function setPauseShield(active) {
  const stageEl = $('stage');
  const menuEl = $('modal-menu');
  if (active && currentPlay?.panel) {
    currentPlay.setDrawer(null, false);
  }
  if (stageEl) {
    stageEl.classList.toggle('pause-shielded', !!active);
  }
  if (menuEl) {
    menuEl.classList.toggle('endless-shield', !!active);
  }
}

function cancelResumeCountdown() {
  if (resumeTimer) {
    clearTimeout(resumeTimer);
    resumeTimer = null;
  }
  const overlay = $('resume-countdown');
  if (overlay) overlay.hidden = true;
  const menuBtn = $('btn-menu');
  if (menuBtn) menuBtn.disabled = false;
}

const unlockAudio = () => audio.unlock();
window.addEventListener('pointerdown', unlockAudio, { once: true });
window.addEventListener('keydown', unlockAudio, { once: true });
const syncRotate = setupRotateOverlay({
  onToggle: (blocked) => {
    const menuOpen = !$('modal-menu')?.hidden;
    const countdownOpen = !$('resume-countdown')?.hidden;
    if (blocked && isEndlessMode()) {
      setPauseShield(true);
    } else if (!blocked && !menuOpen && !countdownOpen) {
      setPauseShield(false);
    }
    setAnimationsFrozen(blocked || menuOpen || countdownOpen);
  },
});
bindViewportResize(syncRotate);
setupFullscreenButton();

function canAccessStage(profile, stageId) {
  if (!profile) return false;
  if (stageId === 'level1' && !profile.tutorialDone && !(profile.levelsCompleted > 0)) {
    return false;
  }
  return isUnlocked(profile, stageId);
}

function startStage(stageId) {
  cancelResumeCountdown();
  setPauseShield(false);
  pauseCooldownUntil = 0;
  if (currentGuide) { currentGuide.stop(); currentGuide = null; }
  if (currentPlay) { currentPlay.destroy(); currentPlay = null; }

  $('modal-postgame').hidden = true;
  $('modal-menu').hidden = true;
  setAnimationsFrozen(false);

  let stage;
  try {
    stage = getStage(stageId);
  } catch {
    location.replace('./login.html?section=gamemode');
    return;
  }

  const profile = progressService.getProfile();
  if (!canAccessStage(profile, stage.id)) {
    location.replace('./login.html?section=gamemode');
    return;
  }
  const bus = new Emitter();

  for (const b of document.querySelectorAll('[data-start-stage]')) {
    b.classList.toggle('active', b.dataset.startStage === stage.id);
  }
  const restartBtn = $('menu-restart-stage');
  if (restartBtn) {
    restartBtn.dataset.startStage = stage.id;
    const label = `Restart ${stage.name}`;
    restartBtn.title = label;
    restartBtn.setAttribute('aria-label', label);
  }

  currentPlay = new Play(stage, {
    bus,
    profile: progressService.getProfile(),
    audio,
    onEnd: (summary) => handleStageEnd(summary),
  });
  currentPlay.start();

  if (stage.id === 'tutorial') {
    currentGuide = new TutorialGuide(currentPlay, bus, {
      onSkip: () => handleStageEnd({ stageId: 'tutorial', outcome: 'complete', skipped: true }),
    });
    currentGuide.start();
  }
}

async function handleStageEnd(summary) {
  cancelResumeCountdown();
  setPauseShield(false);
  if (currentGuide) { currentGuide.stop(); currentGuide = null; }

  const title = $('pg-title');
  const body = $('pg-body');
  const stats = $('pg-stats');
  const primary = $('pg-primary');

  if (summary.stageId === 'tutorial') {
    await progressService.completeTutorial();
    audio.sfx('win');
    title.textContent = "You're Ready!";
    body.textContent = 'Tutorial (Level 0) complete! You now know how to read the Taripa, give exact change, protect your hearts, and follow the route progress bar.';
    stats.hidden = true;
    primary.textContent = 'Start Level 1';
    primary.onclick = () => startStage('level1');
  } else if (summary.stageId.startsWith('endless-')) {
    const diff = summary.stageId.slice(8);
    const res = await progressService.recordEndlessRun(diff, summary.score);
    const earnedReward = res.starsAfter > res.starsBefore || (res.newlyUnlocked?.length || 0) > 0;
    audio.sfx('gameover');
    if (earnedReward) setTimeout(() => audio.sfx('equip'), 750);
    title.textContent = 'Game Over (Endless Mode)';
    const dayText = `Reached Day ${summary.day || 1}`;
    body.textContent = `${dayText}${res.newBest ? ' (New High Score!)' : ''}`;
    stats.hidden = false;
    $('pg-score').textContent = summary.score;
    $('pg-streak').textContent = summary.bestStreak;
    primary.textContent = 'Play Again';
    primary.onclick = () => startStage(summary.stageId);
  } else if (summary.outcome === 'complete') {
    const lvlIdx = LEVEL_ORDER.indexOf(summary.stageId);
    await progressService.completeLevel(Math.max(0, lvlIdx));
    audio.sfx('win');
    const nextStageId = STAGES[summary.stageId]?.next;
    stats.hidden = false;
    $('pg-score').textContent = summary.score;
    $('pg-streak').textContent = summary.bestStreak;

    if (nextStageId) {
      title.textContent = `${STAGES[summary.stageId].name} Complete!`;
      body.textContent = 'You reached the final stop with hearts remaining!';
      primary.textContent = 'Move to Next Level';
      primary.onclick = () => startStage(nextStageId);
    } else {
      title.textContent = 'Level 3 Complete!';
      body.textContent = 'Congratulations! You unlocked Endless Mode!';
      primary.textContent = 'Play Endless Mode';
      primary.onclick = () => { location.href = './login.html?section=gamemode'; };
    }
  } else {
    audio.sfx('gameover');
    title.textContent = 'Out of Hearts!';
    body.textContent = 'You ran out of lives before reaching the final stop. Try again from the first stop!';
    stats.hidden = false;
    $('pg-score').textContent = summary.score;
    $('pg-streak').textContent = summary.bestStreak;
    primary.textContent = 'Retry (Full Lives)';
    primary.onclick = () => startStage(summary.stageId);
  }

  $('modal-postgame').hidden = false;
}

// Menu & settings bindings (with anti-pause-exploit shield + 3-2-1 resume countdown on timed stages)
function startResumeCountdown() {
  cancelResumeCountdown();
  const overlay = $('resume-countdown');
  const numEl = $('resume-countdown-num');
  const menuBtn = $('btn-menu');
  if (!overlay || !numEl) {
    setPauseShield(false);
    setAnimationsFrozen(false);
    return;
  }

  let remaining = 3;
  if (menuBtn) menuBtn.disabled = true;
  setPauseShield(true);
  setAnimationsFrozen(true);
  overlay.hidden = false;

  const step = () => {
    numEl.textContent = String(remaining);
    numEl.classList.remove('tick-pop');
    void numEl.offsetWidth;
    numEl.classList.add('tick-pop');
    audio.sfx('tap');

    if (remaining <= 1) {
      resumeTimer = setTimeout(() => {
        resumeTimer = null;
        overlay.hidden = true;
        if (menuBtn) menuBtn.disabled = false;
        pauseCooldownUntil = Date.now() + PAUSE_COOLDOWN_MS;
        setPauseShield(false);
        const rotateBlocked = !$('rotate-overlay')?.hidden;
        setAnimationsFrozen(rotateBlocked);
        audio.sfx('hint');
      }, 1000);
      return;
    }

    remaining -= 1;
    resumeTimer = setTimeout(step, 1000);
  };

  step();
}

$('btn-menu').onclick = () => {
  if (!$('resume-countdown')?.hidden) return;
  const endless = isEndlessMode();
  if (endless && Date.now() < pauseCooldownUntil) return;
  audio.sfx('tap');
  if (endless) setPauseShield(true);
  setAnimationsFrozen(true);
  $('modal-menu').hidden = false;
};

$('menu-close').onclick = () => {
  $('modal-menu').hidden = true;
  if (isEndlessMode()) {
    startResumeCountdown();
    return;
  }
  audio.sfx('tap');
  setPauseShield(false);
  const rotateBlocked = !$('rotate-overlay')?.hidden;
  setAnimationsFrozen(rotateBlocked);
};
$('pg-menu').onclick = () => {
  audio.sfx('tap');
  location.href = './login.html?section=menu';
};

for (const b of document.querySelectorAll('[data-start-stage]')) {
  b.onclick = () => {
    audio.sfx('tap');
    startStage(b.dataset.startStage);
  };
}

const musicSlider = $('set-volume');
const sfxSlider = $('set-sfx');
const syncSliderTrack = (el, pct) => {
  el.style.setProperty('--vol', `${Math.max(0, Math.min(100, pct))}%`);
};
const initMusicPct = Math.round(settings.musicVolume * 100);
const initSfxPct = Math.round(settings.sfxVolume * 100);
musicSlider.value = initMusicPct;
syncSliderTrack(musicSlider, initMusicPct);
sfxSlider.value = initSfxPct;
syncSliderTrack(sfxSlider, initSfxPct);

musicSlider.oninput = (e) => {
  const pct = Number(e.target.value);
  syncSliderTrack(musicSlider, pct);
  settings.musicVolume = pct / 100;
  audio.setSettings(settings);
  settingsStore.save(settings);
};
sfxSlider.oninput = (e) => {
  const pct = Number(e.target.value);
  syncSliderTrack(sfxSlider, pct);
  settings.sfxVolume = pct / 100;
  audio.setSettings(settings);
  settingsStore.save(settings);
};
sfxSlider.onchange = () => {
  if (settings.sfxVolume > 0) audio.sfx('tap');
};

// Boot: verify authenticated session and launch only an unlocked stage
const initialUrlStage = new URLSearchParams(location.search).get('stage');
if (initialUrlStage && initialUrlStage.startsWith('endless')) {
  const curtain = $('fade-curtain');
  if (curtain) curtain.classList.add('instant', 'dark');
}

(async function boot() {
  const urlStage = initialUrlStage;
  await progressService.init();
  const st = progressService.getState();
  if (!st.uid) {
    location.replace('./login.html');
    return;
  }
  $('account-badge').textContent = `Player: ${st.profile.nickname}`;

  if (urlStage) {
    startStage(urlStage);
  } else {
    startStage(st.profile.tutorialDone ? 'level1' : 'tutorial');
  }
})();
