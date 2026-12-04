// Infrastructure Layer: ProfileRepository adapter backed by Cloud Firestore + localStorage mirror.
// Uses conflict-free monotonic max-merge (mergeProfiles) so offline progress reconciles cleanly on reconnect.
import { doc, getDoc, setDoc } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { db } from './firebase-config.js?v=1';
import { defaultProfile, normalizeProfile, mergeProfiles, profilesEqual } from '../domain/profile.js?v=2';
import { itemsForProfile, findCustomItem, isItemUnlocked } from '../domain/progress-rules.js?v=31';

const cacheKey = (uid) => `tsuperhero.profile.${uid}`;
const dirtyKey = (uid) => `tsuperhero.dirty.${uid}`;

function readLocalCache(uid) {
  try {
    const raw = localStorage.getItem(cacheKey(uid));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeLocalCache(uid, profile) {
  try {
    localStorage.setItem(cacheKey(uid), JSON.stringify(profile));
  } catch { /* ignore */ }
}

function isDirty(uid) {
  try {
    return localStorage.getItem(dirtyKey(uid)) === '1';
  } catch {
    return false;
  }
}

function setDirty(uid, dirty) {
  try {
    if (dirty) localStorage.setItem(dirtyKey(uid), '1');
    else localStorage.removeItem(dirtyKey(uid));
  } catch { /* ignore */ }
}

function sanitizeForSync(profile) {
  const unlocked = itemsForProfile(profile);
  const equipped = { decor: null, interior: null, scenery: null };
  for (const cat of ['decor', 'interior', 'scenery']) {
    const id = profile.equipped?.[cat] ?? null;
    const item = findCustomItem(cat, id);
    equipped[cat] = item && isItemUnlocked(profile, item) ? item.id : null;
  }
  return {
    nickname: profile.nickname,
    levelsCompleted: profile.levelsCompleted,
    tutorialDone: profile.tutorialDone,
    endlessUnlocked: profile.endlessUnlocked,
    bestScore: { ...profile.bestScore },
    stars: profile.stars,
    unlocked,
    equipped,
  };
}

export async function createProfile(uid, nickname) {
  const profile = defaultProfile(nickname);
  writeLocalCache(uid, profile);
  if (!String(uid).startsWith('local-')) {
    try {
      await setDoc(doc(db, 'users', uid), profile);
      setDirty(uid, false);
    } catch (e) {
      setDirty(uid, true);
      console.warn('[storage] Cloud create skipped (saved locally):', e);
    }
  }
  return profile;
}

export async function loadProfile(uid, nickname) {
  const cached = readLocalCache(uid);
  if (!String(uid).startsWith('local-')) {
    try {
      const snap = await getDoc(doc(db, 'users', uid));
      if (snap.exists()) {
        const cloudNorm = sanitizeForSync(normalizeProfile(snap.data(), nickname));
        if (cached) {
          const merged = sanitizeForSync(
            mergeProfiles(cloudNorm, cached, nickname, { preferLocalEquipped: isDirty(uid) })
          );
          writeLocalCache(uid, merged);
          if (!profilesEqual(cloudNorm, merged)) {
            try {
              await setDoc(doc(db, 'users', uid), merged);
              setDirty(uid, false);
            } catch (syncErr) {
              setDirty(uid, true);
              console.warn('[storage] Could not push merged offline progress yet:', syncErr);
            }
          } else {
            setDirty(uid, false);
          }
          return merged;
        }
        writeLocalCache(uid, cloudNorm);
        setDirty(uid, false);
        return cloudNorm;
      }
      if (cached) {
        const merged = sanitizeForSync(normalizeProfile(cached, nickname));
        try {
          await setDoc(doc(db, 'users', uid), merged);
          setDirty(uid, false);
        } catch {
          setDirty(uid, true);
        }
        return merged;
      }
      return createProfile(uid, nickname);
    } catch (e) {
      console.warn('[storage] Cloud load failed, using local cache:', e);
    }
  }
  if (cached) return normalizeProfile(cached, nickname);
  return createProfile(uid, nickname);
}

export async function saveProfile(uid, profile) {
  writeLocalCache(uid, profile);
  if (!String(uid).startsWith('local-')) {
    const clean = sanitizeForSync(normalizeProfile(profile, profile.nickname));
    try {
      await setDoc(doc(db, 'users', uid), clean);
      setDirty(uid, false);
    } catch (err) {
      setDirty(uid, true);
      throw err;
    }
  }
}

export function createFirebaseProfileRepo() {
  return { createProfile, loadProfile, saveProfile };
}
