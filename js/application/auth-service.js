// Application Layer: Authentication & session use-case service.
// Depends ONLY on the Domain ring and injected AuthGateway + ProfileRepository ports:
//   authGateway = {
//     isConfigured(): boolean,
//     isFileProtocol?(): boolean,
//     signUp(nick, pin, profileRepo): Promise<{ uid, profile, offline? }>,
//     logIn(nick, pin, profileRepo): Promise<{ uid, profile, offline? }>,
//     logInAdmin(allItemIds, profileRepo): Promise<{ uid, profile, admin: true, offline: true }>,
//     logOut(profile, profileRepo): Promise<void>,
//     onSessionRestored(callback, profileRepo): void,
//   }
//   profileRepo = {
//     createProfile(uid, nickname): Promise<object>,
//     loadProfile(uid, nickname): Promise<object>,
//     saveProfile(uid, profile): Promise<void>,
//   }
import { CUSTOM } from '../domain/data.js?v=31';

export const ADMIN_CODE_HASH = '8e1f49404eee2f5abf24ac97a82e42bd59150e3fe643ae2d17ede0bed380277d';
export const NICKNAME_RULE = /^[A-Za-z0-9_]{3,12}$/;
export const PIN_RULE = /^\d{4}$/;

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

/** Pure SHA-256 hex digest (works across HTTPS, HTTP LAN, and Node.js with zero dependencies). */
export function sha256Hex(input) {
  const bytes = new TextEncoder().encode(String(input));
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));

  for (let off = 0; off < paddedLen; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((n) => n.toString(16).padStart(8, '0'))
    .join('');
}

/** Pure credential validation. Returns an error message or null when valid. */
export function validateCredentials(nick, pin) {
  if (!NICKNAME_RULE.test(nick)) return 'Nickname must be 3-12 letters, numbers, or underscores.';
  if (!PIN_RULE.test(pin)) return 'PIN must be exactly 4 digits.';
  return null;
}

function isDomainOrKeyError(err) {
  const code = String((err && err.code) || '').toLowerCase();
  const msg = String((err && err.message) || '').toLowerCase();
  return (
    code.includes('referer') ||
    msg.includes('referer') ||
    code === 'auth/unauthorized-domain' ||
    code === 'auth/api-key-not-valid' ||
    code === 'auth/app-not-authorized'
  );
}

/** Pure error formatter for auth errors. */
export function friendlyAuthError(err, { isFileProtocol = false } = {}) {
  if (isFileProtocol) {
    return 'Open the game through a local server (http://127.0.0.1:8000), not by double-clicking the HTML file.';
  }
  if (isDomainOrKeyError(err)) {
    return 'Cloud sign-in is blocked on this URL/port. Use http://127.0.0.1:8000 or http://localhost:8000 (or allow this port in Google Cloud).';
  }
  switch (err && err.code) {
    case 'app/invalid-input':
      return err.message;
    case 'auth/email-already-in-use':
      return 'That nickname is already taken. Try another one.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Wrong nickname or PIN.';
    case 'auth/network-request-failed':
      return 'No internet connection. You can still play offline, but cloud sync is paused.';
    case 'auth/too-many-requests':
      return 'Too many tries. Please wait a moment and try again.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is disabled in the cloud auth console.';
    default:
      return 'Could not connect to the cloud service. Please check the browser console and try again.';
  }
}

export function createAuthService({ authGateway, profileRepo, adminCodeHash = ADMIN_CODE_HASH }) {
  const allItemIds = Object.values(CUSTOM).flat().map((i) => i.id);

  function isConfigured() {
    return !!authGateway?.isConfigured?.();
  }

  function friendlyError(err) {
    return friendlyAuthError(err, { isFileProtocol: !!authGateway?.isFileProtocol?.() });
  }

  async function signUp(nick, pin) {
    const problem = validateCredentials(nick, pin);
    if (problem) throw { code: 'app/invalid-input', message: problem };
    return authGateway.signUp(nick, pin, profileRepo);
  }

  async function logIn(nick, pin) {
    const normalizedNick = String(nick || '').trim().toLowerCase();
    if (String(pin || '').trim() === '' && adminCodeHash && sha256Hex(normalizedNick) === adminCodeHash) {
      return authGateway.logInAdmin(allItemIds, profileRepo);
    }
    const problem = validateCredentials(nick, pin);
    if (problem) throw { code: 'app/invalid-input', message: problem };
    return authGateway.logIn(nick, pin, profileRepo);
  }

  async function logOut(profile) {
    return authGateway.logOut(profile, profileRepo);
  }

  async function saveProfile(uid, profile) {
    return profileRepo.saveProfile(uid, profile);
  }

  function onSessionRestored(callback) {
    if (authGateway?.onSessionRestored) {
      return authGateway.onSessionRestored(callback, profileRepo);
    }
    return () => { };
  }

  return {
    isConfigured,
    validate: validateCredentials,
    friendlyError,
    signUp,
    logIn,
    logOut,
    saveProfile,
    onSessionRestored,
  };
}
