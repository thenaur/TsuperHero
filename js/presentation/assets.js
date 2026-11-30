// Presentation Layer: Visual asset paths and UI layout offsets keyed by Domain IDs.
// Keeping image paths and CSS pixel offsets here keeps js/domain/data.js 100% UI-free.

export const DEFAULT_ROAD_LOOP_SRC = '../assets/RoadLoop.gif';
export const DEFAULT_INTERIOR_SRC = '../assets/JeepInterior.png';
export const CUSTOM_PREVIEW_NORMAL = '../assets/customization/NormalPreview.png';
export const LOCK_ICON_SRC = '../assets/Lock.png';

export const BGM_TRACKS = {
  menu: '../assets/audio/bgm/TsuperHeroTheme.mp3',
  gameplay: '../assets/audio/bgm/GameplayBGM.mp3',
  christmas: '../assets/audio/bgm/ChristmasBGM.mp3',
  newyear: '../assets/audio/bgm/NewYearBGM.mp3',
};

export const SFX_TRACKS = {
  tap: '../assets/audio/sfx/tap.mp3',
  coin: '../assets/audio/sfx/coin.mp3',
  bill: '../assets/audio/sfx/bill.mp3',
  hint: '../assets/audio/sfx/hint.mp3',
  correct: '../assets/audio/sfx/correct.mp3',
  wrong: '../assets/audio/sfx/wrong.mp3',
  equip: '../assets/audio/sfx/equip.mp3',
  stop: '../assets/audio/sfx/stop.mp3',
  win: '../assets/audio/sfx/win.mp3',
  gameover: '../assets/audio/sfx/gameover.mp3',
};

export const STOP_BACKGROUNDS = {
  Jollybeh: '../assets/resto.png',
  Palengke: '../assets/palengke.png',
  Munisipyo: '../assets/munisipyo.png',
  Hospital: '../assets/hospital.png',
  School: '../assets/school.png',
  Terminal: '../assets/resto.png',
};

export const CUSTOM_ASSETS = {
  'decor-dice': {
    icon: '../assets/customization/decor/DecorFuzzyDice.png',
    preview: '../assets/customization/decor/DicePreview.png',
    decorImg: '../assets/customization/decor/DecoreFuzzyDiceActual.png',
  },
  'decor-freshener': {
    icon: '../assets/customization/decor/DecorAirFreshener.png',
    preview: '../assets/customization/decor/AirFreshPreview.png',
    decorImg: '../assets/customization/decor/DecorAirFreshenerActual.png',
  },
  'decor-lily': {
    icon: '../assets/customization/decor/DecorLilyValley.png',
    preview: '../assets/customization/decor/LilyPreview.png',
    decorImg: '../assets/customization/decor/DecorLilyValleyActual.png',
  },
  'interior-fiesta': {
    icon: '../assets/customization/interior/IconFiesta.png',
    preview: '../assets/customization/interior/FiestaPreview.png',
    interiorImg: '../assets/customization/interior/JeepInteriorFiesta.png',
    sideTabsTop: 114,
  },
  'interior-christmas': {
    icon: '../assets/customization/interior/IconChristmas.png',
    preview: '../assets/customization/interior/ChristmasPreview.png',
    interiorImg: '../assets/customization/interior/JeepInteriorChristmas.png',
    bgm: BGM_TRACKS.christmas,
    sideTabsTop: 78,
  },
  'interior-newyear': {
    icon: '../assets/customization/interior/IconNewYear.png',
    preview: '../assets/customization/interior/NewYearPreview.png',
    interiorImg: '../assets/customization/interior/JeepInteriorNewYear.png',
    bgm: BGM_TRACKS.newyear,
    sideTabsTop: 78,
  },
  'scenery-morning': {
    icon: '../assets/customization/morning/IconMorning.png',
    preview: '../assets/customization/morning/PreviewMorning.png',
    roadGif: '../assets/customization/morning/RoadLoopMorning.gif',
    stopBackgrounds: {
      Jollybeh: '../assets/customization/morning/RestoMorning.png',
      Palengke: '../assets/customization/morning/PalengkeMorning.png',
      Munisipyo: '../assets/customization/morning/MunisipyoMorning.png',
      Hospital: '../assets/customization/morning/HospitalMorning.png',
      School: '../assets/customization/morning/SchoolMorning.png',
      Terminal: '../assets/customization/morning/RestoMorning.png',
    },
  },
  'scenery-night': {
    icon: '../assets/customization/night/IconNight.png',
    preview: '../assets/customization/night/PreviewNight.png',
    roadGif: '../assets/customization/night/RoadloopNight.gif',
    stopBackgrounds: {
      Jollybeh: '../assets/customization/night/RestoNight.png',
      Palengke: '../assets/customization/night/PalengkeNight.png',
      Munisipyo: '../assets/customization/night/MunisipyoNight.png',
      Hospital: '../assets/customization/night/HospitalNight.png',
      School: '../assets/customization/night/SchoolNight.png',
      Terminal: '../assets/customization/night/RestoNight.png',
    },
  },
  'scenery-dawn': {
    icon: '../assets/customization/dawn/IconDawn.png',
    preview: '../assets/customization/dawn/PreviewDawn.png',
    roadGif: '../assets/customization/dawn/RoadLoopDawn.gif',
    stopBackgrounds: {
      Jollybeh: '../assets/customization/dawn/RestoDawn.png',
      Palengke: '../assets/customization/dawn/PalengkeDawn.png',
      Munisipyo: '../assets/customization/dawn/MunisipyoDawn.png',
      Hospital: '../assets/customization/dawn/HospitalDawn.png',
      School: '../assets/customization/dawn/SchoolDawn.png',
      Terminal: '../assets/customization/dawn/RestoDawn.png',
    },
  },
};

export const getCustomAssets = (itemId) => CUSTOM_ASSETS[itemId] || {};
