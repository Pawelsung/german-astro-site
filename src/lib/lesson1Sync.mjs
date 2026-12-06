// Lesson 1 progress in the cloud and in the word archive.
//
// The cloud copy used to be the whole current word bank, meanings and examples included, in one
// Firestore document. Two devices on different banks merged past the 1 MiB document limit, and a
// rejected write stopped every lesson from syncing. Now the cloud keeps one short line per word
// that has progress, from every bank the person has used:
//
//   { v: 2, words: "key\terrors\tattempts\tcorrect\tseen\tstarred\tupdatedAtMs\n…" }
//
// The key is the word id when there is one, else "article:word:meaning" as before. The local
// formats do not change: the current bank stays a full word list, and other banks' progress stays
// in the archive. Older cloud copies (a full word array) are still read.
import { trustedStamp } from './syncTime.mjs';

export const LESSON1_FORMAT = 2;
export const ARCHIVE_KEY = 'german-vocabulary-library-v1';
const COUNTS = ['errors', 'attempts', 'correct', 'seen'];
const nfc = (text) => String(text ?? '').trim().normalize('NFC');
const clean = (text) => String(text).replace(/[\t\n\r]/g, ' ');

// Same key the cloud merge has always used, so old and new copies line up.
export const cloudKey = (word) => clean(word?.id || `${word?.article || ''}:${word?.word || ''}:${word?.meaning || ''}`);
// The archive is keyed like vocabulary.wordKey.
const archiveKey = (word) => [word.article || '', word.word || '', word.meaning || word.translationZh || ''].map(nfc).join('|');

const toInt = (value) => Math.max(0, Math.floor(Number(value) || 0));
const hasProgress = (word) => Boolean(word && (word.updatedAt || word.starred || COUNTS.some((field) => toInt(word[field]) > 0)));

function recordOf(word) {
  return {
    errors: toInt(word.errors), attempts: toInt(word.attempts), correct: toInt(word.correct), seen: toInt(word.seen),
    starred: Boolean(word.starred),
    t: typeof word.updatedAt === 'number' ? word.updatedAt : (Date.parse(word.updatedAt || '') || 0)
  };
}

const sameRecord = (a, b) => a.starred === b.starred && a.t === b.t && COUNTS.every((field) => a[field] === b[field]);

// The newer edit wins. Records that were never stamped keep the larger counts and any star.
export function mergeRecord(a, b, now = Date.now()) {
  if (!a) return b;
  if (!b) return a;
  if (!a.t && !b.t) {
    return { ...Object.fromEntries(COUNTS.map((field) => [field, Math.max(a[field], b[field])])), starred: a.starred || b.starred, t: 0 };
  }
  const at = trustedStamp(a.t, now);
  const bt = trustedStamp(b.t, now);
  if (at !== bt) return at > bt ? a : b;
  return a.t >= b.t ? a : b;
}

export function recordsFromWords(words, now = Date.now(), into = new Map()) {
  for (const word of Array.isArray(words) ? words : []) {
    if (!word || typeof word !== 'object' || !hasProgress(word)) continue;
    const key = cloudKey(word);
    into.set(key, mergeRecord(into.get(key), recordOf(word), now));
  }
  return into;
}

export function encodeLesson1(records) {
  const words = [...records.entries()].sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([key, r]) => [key, r.errors, r.attempts, r.correct, r.seen, r.starred ? 1 : 0, r.t].join('\t')).join('\n');
  return { v: LESSON1_FORMAT, words };
}

export const isEncodedLesson1 = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value) && typeof value.words === 'string');

export function decodeLesson1(value, now = Date.now()) {
  if (Array.isArray(value)) return recordsFromWords(value, now);
  const records = new Map();
  if (!isEncodedLesson1(value)) return records;
  for (const line of value.words.split('\n')) {
    const parts = line.split('\t');
    if (parts.length !== 7 || !parts[0]) continue;
    const [key, ...numbers] = parts;
    const n = numbers.map(Number);
    if (n.some((x) => !Number.isFinite(x))) continue;
    records.set(key, { errors: toInt(n[0]), attempts: toInt(n[1]), correct: toInt(n[2]), seen: toInt(n[3]), starred: n[4] === 1, t: Math.max(0, n[5]) });
  }
  return records;
}

function applyRecord(word, record) {
  return { ...word, errors: record.errors, attempts: record.attempts, correct: record.correct, seen: record.seen, starred: record.starred, updatedAt: record.t ? new Date(record.t).toISOString() : word.updatedAt };
}

// A record for a word whose bank is not on this device yet. The id (or the old key) is enough for
// the bank to pick its progress up when it loads (mergeVocabularyProgress matches ids and keys).
function stubFor(key, record) {
  const legacy = key.match(/^(der|die|das|):([^:]*):(.*)$/);
  const identity = legacy ? { article: legacy[1], word: legacy[2], meaning: legacy[3] } : { id: key };
  return applyRecord(identity, record);
}

// Only what progress matching needs; untouched words are not kept at all.
export function slimArchiveEntry(word) {
  const keep = ['id', 'legacyIds', 'legacyKeys', 'article', 'word', 'meaning', 'pos'];
  const entry = Object.fromEntries(keep.filter((field) => word[field] !== undefined && word[field] !== '').map((field) => [field, word[field]]));
  for (const field of COUNTS) entry[field] = toInt(word[field]);
  entry.starred = Boolean(word.starred);
  if (word.updatedAt) entry.updatedAt = word.updatedAt;
  return entry;
}

const storageKeyOf = (word) => (word.word ? archiveKey(word) : `id:${word.id}`);

// Words with an id come from a word bank or the lexicon and can be fetched again, so only their
// progress is kept. Imported words (custom) and words without an id may exist nowhere else:
// they stay whole, untouched ones included, as the archive always kept them.
const keepWhole = (word) => Boolean(word.custom || (!word.id && word.word));

// Adds the given words (the current bank) to the archive and slims what is already there.
// A current word without progress clears any older slim state for it, as overwriting did.
export function archiveProgress(archive, words = []) {
  const next = {};
  const store = (word) => {
    if (keepWhole(word)) next[storageKeyOf(word)] = word;
    else if (hasProgress(word)) next[storageKeyOf(word)] = slimArchiveEntry(word);
    else delete next[storageKeyOf(word)];
  };
  for (const word of Object.values(archive && typeof archive === 'object' ? archive : {})) {
    if (word && typeof word === 'object') store(word);
  }
  for (const word of Array.isArray(words) ? words : []) {
    if (!word || typeof word !== 'object') continue;
    if (word.id && word.word) delete next[`id:${word.id}`];
    store(word);
  }
  return next;
}

// Every lesson 1 record on this device: other banks from the archive, the current bank on top.
export function localRecords({ words = [], archive = {} } = {}, now = Date.now()) {
  return recordsFromWords(Array.isArray(words) ? words : [], now, recordsFromWords(Object.values(archive || {}), now));
}

// Merges the cloud copy into this device. Returns the updated current bank and archive (each only
// when it changed) and the value to upload, which holds every record from both sides.
export function mergeLesson1({ words = [], archive = {}, remote, now = Date.now() } = {}) {
  const local = localRecords({ words, archive }, now);
  const cloud = decodeLesson1(remote, now);
  const merged = new Map(local);
  for (const [key, record] of cloud) merged.set(key, mergeRecord(local.get(key), record, now));

  const current = Array.isArray(words) ? words : [];
  let nextWords = null;
  // A device with no bank yet takes an old-format cloud bank whole, as it always did.
  if (!current.length && Array.isArray(remote) && remote.length) nextWords = remote;
  else {
    const updated = current.map((word) => {
      const record = merged.get(cloudKey(word));
      return record && !sameRecord(record, recordOf(word)) ? applyRecord(word, record) : word;
    });
    if (updated.some((word, index) => word !== current[index])) nextWords = updated;
  }

  const inBank = new Set((nextWords || current).map(cloudKey));
  const nextArchive = archiveProgress(archive);
  const archived = new Map(Object.entries(nextArchive).map(([storeKey, entry]) => [cloudKey(entry), storeKey]));
  let archiveChanged = JSON.stringify(nextArchive) !== JSON.stringify(archive || {});
  for (const [key, record] of merged) {
    if (inBank.has(key)) continue;
    const storeKey = archived.get(key);
    if (storeKey) {
      if (!sameRecord(recordOf(nextArchive[storeKey]), record)) { nextArchive[storeKey] = applyRecord(nextArchive[storeKey], record); archiveChanged = true; }
    } else {
      const stub = stubFor(key, record);
      nextArchive[storageKeyOf(stub)] = slimArchiveEntry(stub);
      archiveChanged = true;
    }
  }

  return { words: nextWords, archive: archiveChanged ? nextArchive : null, value: encodeLesson1(merged) };
}
