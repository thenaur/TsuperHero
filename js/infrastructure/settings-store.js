// Infrastructure Layer: SettingsStore adapter backed by localStorage.
const KEY = 'tsuperhero.settings';
const DEFAULTS = { musicVolume: 0.8, sfxVolume: 0.8 };

function clampVol(v, fallback = 0.8) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : fallback;
}

export function loadSettings() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
    const legacyVol = clampVol(raw.volume, DEFAULTS.musicVolume);
    const musicVolume = raw.musicVolume !== undefined ? clampVol(raw.musicVolume, legacyVol) : legacyVol;
    const sfxVolume = raw.sfxVolume !== undefined
      ? clampVol(raw.sfxVolume, DEFAULTS.sfxVolume)
      : (raw.sfx === false ? 0 : legacyVol);
    return { musicVolume, sfxVolume };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(settings) {
  try {
    const normalized = {
      musicVolume: clampVol(settings?.musicVolume, DEFAULTS.musicVolume),
      sfxVolume: clampVol(settings?.sfxVolume, DEFAULTS.sfxVolume),
    };
    localStorage.setItem(KEY, JSON.stringify(normalized));
    return true;
  } catch {
    return false;
  }
}

export function createLocalSettingsStore() {
  return { load: loadSettings, save: saveSettings };
}
