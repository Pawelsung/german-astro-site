// Decides what actually needs to travel to Firestore. Remembered per tab in sessionStorage.
import { decodeReview, encodeReview, hashText, mergeReview } from './reviewStore.mjs';

const STATE_KEY = 'gw-sync-state-v1';

// Firestore returns map keys in its own order, so hashes must not depend on key order.
export function stableStringify(value) {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map(k => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value ?? null);
}

export function hashValue(value) {
  const text = stableStringify(value ?? null);
  return `${text.length}:${hashText(text)}`;
}

export const hashProgress = (progress, keys) => Object.fromEntries(keys.map(key => [key, hashValue(progress[key])]));
export const changedKeys = (progress, keys, hashes = {}) => keys.filter(key => hashValue(progress[key]) !== hashes[key]);

// `remoteAt` is the time of the latest upload from any device, which costs one read to learn.
export function shouldDownload(state, remoteAt = '') {
  return !state.downloadedAt || (state.remoteAt || '') !== (remoteAt || '');
}

// An upload replaces the cloud copy, so it must first take in what other devices put there.
export function mergeReviewValues(local, remote) {
  if (!remote) return local ?? null;
  if (!local) return remote;
  return encodeReview(mergeReview(decodeReview(local), decodeReview(remote)));
}

const storage = () => {
  try { return typeof window !== 'undefined' ? window.sessionStorage : null; } catch { return null; }
};

export function readSyncState(uid, store = storage()) {
  try {
    const state = JSON.parse(store?.getItem(STATE_KEY) || 'null');
    if (state?.uid === uid) return { downloadedAt: state.downloadedAt || 0, remoteAt: state.remoteAt || '', hashes: state.hashes || {} };
  } catch { /* treat corrupt state as never synced */ }
  return { downloadedAt: 0, remoteAt: '', hashes: {} };
}

export function writeSyncState(uid, state, store = storage()) {
  try { store?.setItem(STATE_KEY, JSON.stringify({ uid, ...state })); } catch { /* the next page simply downloads again */ }
}

// What this version of the site can read. A cloud copy written by a newer version is left
// alone (no merge, no upload) until the page is reloaded, so it is never read as empty and
// written back over. Values without a version number are the original formats.
export const SCHEMA = 'split-progress-v1';
const KNOWN_SCHEMAS = new Set(['', SCHEMA]);
export const FORMAT_VERSIONS = { review: 1, englishReview: 1, lesson1Words: 2 };

export function newerFormat(key, value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const known = FORMAT_VERSIONS[key];
  return known !== undefined && Number(value.v) > known;
}

export const unknownSchema = (schema) => !KNOWN_SCHEMAS.has(String(schema || ''));

// Firestore refuses documents over 1 MiB (UTF-8 bytes); leave room for the field names and the stamp.
export const MAX_VALUE_BYTES = 1000000;
export const tooLarge = (value) => new TextEncoder().encode(stableStringify(value ?? null)).length > MAX_VALUE_BYTES;

const local = () => {
  try { return typeof window !== 'undefined' ? window.localStorage : null; } catch { return null; }
};

// Lesson 2 stars and lesson 5 bookmarks as they stood after this device's last sync,
// per account. mergeMarks needs them to tell a removal from an addition.
const MARKS_KEY = 'gw-sync-marks-v1';

export function readMarks(uid, store = local()) {
  try {
    const saved = JSON.parse(store?.getItem(MARKS_KEY) || 'null');
    if (saved?.uid === uid) return { lesson2: Array.isArray(saved.lesson2) ? saved.lesson2 : null, lesson5: Array.isArray(saved.lesson5) ? saved.lesson5 : null };
  } catch { /* no base: the merge falls back to keeping everything */ }
  return { lesson2: null, lesson5: null };
}

export function writeMarks(uid, marks, store = local()) {
  try { store?.setItem(MARKS_KEY, JSON.stringify({ uid, lesson2: marks.lesson2 ?? null, lesson5: marks.lesson5 ?? null })); } catch { /* the next sync keeps everything */ }
}

// The account this device's progress was last synced with. Progress made under one account
// is not merged into another without asking.
const OWNER_KEY = 'gw-local-owner-v1';

export function readOwner(store = local()) {
  try { return store?.getItem(OWNER_KEY) || ''; } catch { return ''; }
}

export function writeOwner(uid, store = local()) {
  try { store?.setItem(OWNER_KEY, uid); } catch { /* asked again next time */ }
}

// Firestore waits for the network without end; a sync that hangs would block every later one.
export function withTimeout(promise, ms = 20000) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(Object.assign(new Error('sync timed out'), { code: 'unavailable' })), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

// Signing out elsewhere (the LangLoop gate) first sends what is still waiting to upload.
let flushPending = async () => {};
export function setFlushPending(fn) { flushPending = typeof fn === 'function' ? fn : async () => {}; }
export const flushBeforeSignOut = () => flushPending().catch(() => {});
