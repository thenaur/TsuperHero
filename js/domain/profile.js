// Domain Layer: Player Profile entity, normalization, and conflict-free monotonic merge.
// Zero external dependencies (no DOM, no Firebase, no storage).
import { STAR_THRESHOLDS } from './data.js?v=31';

export function defaultProfile(nickname) {
  return {
    nickname,
    levelsCompleted: 0,
    tutorialDone: false,
    endlessUnlocked: false,
    bestScore: { easy: 0, medium: 0, hard: 0 },
    stars: 0,
    unlocked: [],
    equipped: { decor: null, interior: null, scenery: null },
  };
}

// Fills in any missing fields so older saves keep working as the profile grows.
export function normalizeProfile(data, nickname) {
  const base = defaultProfile(nickname);
  const levelsCompleted = Math.max(0, Math.min(3, Number(data?.levelsCompleted) || 0));
  const bestScore = {
    easy: Math.max(0, Number(data?.bestScore?.easy) || 0),
    medium: Math.max(0, Number(data?.bestScore?.medium) || 0),
    hard: Math.max(0, Number(data?.bestScore?.hard) || 0),
  };
  const topScore = Math.max(bestScore.easy, bestScore.medium, bestScore.hard);
  const computedStars = STAR_THRESHOLDS.filter((t) => topScore >= t).length;
  return {
    ...base,
    ...data,
    nickname: data?.nickname || base.nickname,
    levelsCompleted,
    tutorialDone: Boolean(data?.tutorialDone),
    endlessUnlocked: Boolean(data?.endlessUnlocked || levelsCompleted >= 3),
    bestScore,
    stars: Math.max(Number(data?.stars) || 0, computedStars),
    equipped: {
      decor: data?.equipped?.decor ?? null,
      interior: data?.equipped?.interior ?? null,
      scenery: data?.equipped?.scenery ?? null,
    },
    unlocked: Array.isArray(data?.unlocked) ? [...new Set(data.unlocked)] : base.unlocked,
  };
}

// Conflict-free monotonic max-merge (join-semilattice) between Cloud and offline local saves.
// Guarantees neither device ever loses completed levels, tutorial completion, or per-difficulty high scores.
export function mergeProfiles(cloudData, localData, nickname, { preferLocalEquipped = false } = {}) {
  const cloud = normalizeProfile(cloudData || {}, nickname);
  const local = normalizeProfile(localData || {}, nickname);

  const levelsCompleted = Math.min(3, Math.max(cloud.levelsCompleted, local.levelsCompleted));
  const bestScore = {
    easy: Math.max(cloud.bestScore.easy, local.bestScore.easy),
    medium: Math.max(cloud.bestScore.medium, local.bestScore.medium),
    hard: Math.max(cloud.bestScore.hard, local.bestScore.hard),
  };
  const topScore = Math.max(bestScore.easy, bestScore.medium, bestScore.hard);
  const computedStars = STAR_THRESHOLDS.filter((t) => topScore >= t).length;

  const equipped = preferLocalEquipped
    ? { ...local.equipped }
    : {
        decor: cloud.equipped.decor ?? local.equipped.decor ?? null,
        interior: cloud.equipped.interior ?? local.equipped.interior ?? null,
        scenery: cloud.equipped.scenery ?? local.equipped.scenery ?? null,
      };

  return {
    nickname: cloud.nickname || local.nickname || nickname,
    levelsCompleted,
    tutorialDone: Boolean(cloud.tutorialDone || local.tutorialDone),
    endlessUnlocked: Boolean(cloud.endlessUnlocked || local.endlessUnlocked || levelsCompleted >= 3),
    bestScore,
    stars: Math.max(cloud.stars, local.stars, computedStars),
    unlocked: [...new Set([...cloud.unlocked, ...local.unlocked])],
    equipped,
  };
}

export function profilesEqual(a, b) {
  if (!a || !b) return false;
  return (
    a.nickname === b.nickname &&
    a.levelsCompleted === b.levelsCompleted &&
    a.tutorialDone === b.tutorialDone &&
    a.endlessUnlocked === b.endlessUnlocked &&
    a.stars === b.stars &&
    a.bestScore?.easy === b.bestScore?.easy &&
    a.bestScore?.medium === b.bestScore?.medium &&
    a.bestScore?.hard === b.bestScore?.hard &&
    a.equipped?.decor === b.equipped?.decor &&
    a.equipped?.interior === b.equipped?.interior &&
    a.equipped?.scenery === b.equipped?.scenery &&
    JSON.stringify([...(a.unlocked || [])].sort()) === JSON.stringify([...(b.unlocked || [])].sort())
  );
}
