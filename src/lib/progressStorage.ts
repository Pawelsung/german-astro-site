import { ACTIVITY_KEY, readActivity, getDeviceId, activityToCloud, activityToLocal, mergeActivityValues } from './dailyActivity.mjs';
import { EN_REVIEW_KEY, REVIEW_KEY, decodeReview, encodeReview, mergeReview, withoutSamples } from './reviewStore.mjs';
import { stampMs, syncNow, trustedStamp } from './syncTime.mjs';
import { ARCHIVE_KEY, encodeLesson1, localRecords, mergeLesson1 } from './lesson1Sync.mjs';

export const PROGRESS_KEYS = {
  lesson1Words: 'deutschLernkartenDB_vPro',
  lesson1Stats: 'deutschLernkartenStats',
  lesson2: 'verb-preposition-trainer-v1',
  lesson3: 'irregular-verbs-trainer-v3',
  lesson4: 'kasus-quest-trainer-v1',
  lesson5: 'german-lesson5-connectors-progress',
  lesson6: 'german-lesson6-adjective-declension-progress',
  lesson7: 'german-lesson7-konjunktiv-progress',
  lesson8: 'german-lesson8-passiv-progress',
  lesson9: 'german-lesson9-tenses-progress',
  review: REVIEW_KEY,
  englishReview: EN_REVIEW_KEY
};

// The spaced-review records, German and English: the same format and merge rules, never merged with each other.
export const REVIEW_KEYS = ['review', 'englishReview'] as const;

export const defaultLesson2Progress = {
  starred: [],
  srs: {},
  history: []
};

export function readJSON(key: string, fallback: any = null) {
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: any) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('learning-progress-updated', { detail: { key } }));
  } catch {
    window.dispatchEvent(new CustomEvent('learning-storage-error'));
  }
}

export function needsReview(item: any) {
  if (!item || typeof item !== 'object') return false;
  return Boolean(item.needsReview || item.isHard || (item.lastCorrect !== true && ((item.wrong || 0) > 0 || (item.wrongCount || 0) > 0)));
}

export function readProgressMap(key: string) {
  const value = readJSON(key, {});
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

export function loadLesson2Progress() {
  const parsed = readJSON(PROGRESS_KEYS.lesson2, defaultLesson2Progress);
  return {
    starred: Array.isArray(parsed?.starred) ? parsed.starred : [],
    srs: parsed?.srs && typeof parsed.srs === 'object' ? parsed.srs : {},
    history: Array.isArray(parsed?.history) ? parsed.history : []
  };
}

export function saveLesson2Progress(progress: any) {
  writeJSON(PROGRESS_KEYS.lesson2, progress);
}

export function loadLesson6Progress() {
  return readProgressMap(PROGRESS_KEYS.lesson6);
}

export function saveLesson6Progress(progress: any) {
  writeJSON(PROGRESS_KEYS.lesson6, progress);
}

export function getReviewAction(summary: ReturnType<typeof getLearningSummary>, { skipLesson1 = false } = {}) {
  const lessons = [
    ...(skipLesson1 ? [] : [[summary.lesson1ErrorCount, '/lesson1-wort/', '單字學習']]),
    [summary.lesson2ReviewCount, '/lesson2-VerbWithPreposition/', '動詞與介系詞'],
    [summary.lesson3WrongCount, '/lesson3-irregular-verbs/', '不規則動詞'],
    [summary.lesson4WrongCount, '/lesson4-kasus/', '格位練習'],
    [summary.lesson5WrongCount, '/lesson5-connectors/', '連接詞與語序'],
    [summary.lesson6WrongCount, '/lesson6-adjective-declension/', '形容詞字尾'],
    [summary.lesson7WrongCount, '/lesson7-konjunktiv/', 'Konjunktiv II'],
    [summary.lesson8WrongCount, '/lesson8-passiv/', 'Passiv 被動語態'],
    [summary.lesson9WrongCount, '/lesson9-tenses/', '時態：過去完成式與未來式']
  ] as const;
  const next = lessons.find(([count]) => count > 0);
  return next
    ? { href: `${next[1]}?review=1`, label: `複習${next[2]}（${next[0]} 題）` }
    : { href: '/lesson1-wort/', label: '開始學習練習' };
}

export function isReviewRequested() {
  return typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('review') === '1';
}

export function isLesson2Due(item: any, now = Date.now()) {
  return typeof item?.nextReview === 'number' && item.nextReview <= now;
}

// A quiz miss puts the verb straight into lesson 2's review queue (shown as a flashcard),
// whatever its card was scheduled for. Same record shape as a flashcard rated 'hard'.
export function lesson2Missed(srs: Record<string, any> = {}, id: string | number, now = Date.now()) {
  return { ...srs, [id]: { interval: 1, nextReview: now, updatedAt: new Date(now).toISOString() } };
}

export function getLearningSummary() {
  const lesson1Words = readJSON(PROGRESS_KEYS.lesson1Words, []);
  const lesson2Progress = loadLesson2Progress();
  const lesson3Progress = readJSON(PROGRESS_KEYS.lesson3, {});
  const lesson4Progress = readJSON(PROGRESS_KEYS.lesson4, {});
  const lesson5Progress = readJSON(PROGRESS_KEYS.lesson5, {});
  const lesson6Progress = readJSON(PROGRESS_KEYS.lesson6, {});
  const lesson7Progress = readJSON(PROGRESS_KEYS.lesson7, {});
  const lesson8Progress = readJSON(PROGRESS_KEYS.lesson8, {});
  const lesson9Progress = readJSON(PROGRESS_KEYS.lesson9, {});
  const lesson3Items = lesson3Progress ? Object.values(lesson3Progress) : [];
  const lesson4Items = lesson4Progress ? Object.values(lesson4Progress) : [];
  const lesson6Items = lesson6Progress ? Object.values(lesson6Progress) : [];
  const lesson7Items = lesson7Progress ? Object.values(lesson7Progress) : [];
  const lesson8Items = lesson8Progress ? Object.values(lesson8Progress) : [];
  const lesson9Items = lesson9Progress ? Object.values(lesson9Progress) : [];
  const lesson5Answers = lesson5Progress?.answers || {};
  const lesson5Mistakes = Array.isArray(lesson5Progress?.mistakes) ? lesson5Progress.mistakes : [];
  const lesson5Bookmarks = Array.isArray(lesson5Progress?.bookmarks) ? lesson5Progress.bookmarks : [];

  const lesson1WordCount = Array.isArray(lesson1Words) ? lesson1Words.length : 0;
  // Before lesson 1 has loaded a bank on this device, its synced progress waits in the archive.
  const lesson1Progress = lesson1WordCount ? lesson1Words : [...localRecords({ archive: readJSON(ARCHIVE_KEY, {}) }).values()];
  const lesson1ErrorCount = lesson1Progress.filter((word: any) => (word?.errors || 0) > 0).length;
  const lesson3WrongCount = lesson3Items.filter(
    needsReview
  ).length;
  const lesson3StarredCount = lesson3Items.filter((item: any) => item?.starred).length;
  const lesson4WrongCount = lesson4Items.filter(
    needsReview
  ).length;
  const lesson4StarredCount = lesson4Items.filter((item: any) => item?.starred).length;
  const lesson5AnsweredCount = Object.keys(lesson5Answers).length;
  const lesson5CorrectCount = Object.values(lesson5Answers).filter((item: any) => item?.correct).length;
  const lesson5WrongCount = lesson5Mistakes.length;
  const lesson5StarredCount = lesson5Bookmarks.length;
  const lesson6AnsweredCount = lesson6Items.filter((item: any) => item?.answered).length;
  const lesson6WrongCount = lesson6Items.filter(needsReview).length;
  const lesson6StarredCount = lesson6Items.filter((item: any) => item?.starred).length;
  const lesson7AnsweredCount = lesson7Items.filter((item: any) => item?.answered).length;
  const lesson7WrongCount = lesson7Items.filter(needsReview).length;
  const lesson8AnsweredCount = lesson8Items.filter((item: any) => item?.answered).length;
  const lesson8WrongCount = lesson8Items.filter(needsReview).length;
  const lesson9AnsweredCount = lesson9Items.filter((item: any) => item?.answered).length;
  const lesson9WrongCount = lesson9Items.filter(needsReview).length;
  const lesson1PracticedCount = lesson1Progress.filter((word: any) => (word?.attempts || 0) > 0 || (word?.seen || 0) > 0).length;
  const lesson3PracticedCount = lesson3Items.filter(
    (item: any) => (item?.seenCount || 0) + (item?.correctCount || 0) + (item?.wrongCount || 0) > 0
  ).length;
  const lesson4AnsweredCount = lesson4Items.filter((item: any) => item?.answered).length;

  return {
    lesson1WordCount,
    lesson1ErrorCount,
    lesson1PracticedCount,
    lesson1StarredCount: lesson1Progress.filter((word: any) => word?.starred).length,
    lesson2StarredCount: lesson2Progress.starred.length,
    lesson2ReviewCount: Object.values(lesson2Progress.srs || {}).filter((item) => isLesson2Due(item)).length,
    lesson2PracticedCount: Object.keys(lesson2Progress.srs || {}).length,
    lesson3PracticedCount,
    lesson3WrongCount,
    lesson3StarredCount,
    lesson4WrongCount,
    lesson4StarredCount,
    lesson4AnsweredCount,
    lesson5AnsweredCount,
    lesson5CorrectCount,
    lesson5WrongCount,
    lesson5StarredCount,
    lesson6AnsweredCount,
    lesson6WrongCount,
    lesson6StarredCount,
    lesson7AnsweredCount,
    lesson7WrongCount,
    lesson8AnsweredCount,
    lesson8WrongCount,
    lesson9AnsweredCount,
    lesson9WrongCount,
    totalSavedItems:
      lesson1WordCount +
      lesson2Progress.starred.length +
      Object.keys(lesson2Progress.srs || {}).length +
      lesson3WrongCount +
      lesson3StarredCount +
      lesson4WrongCount +
      lesson4StarredCount +
      lesson5WrongCount +
      lesson5StarredCount +
      lesson6WrongCount +
      lesson6StarredCount +
      lesson7WrongCount +
      lesson8WrongCount +
      lesson9WrongCount
  };
}

function mergeUnique(a: any[] = [], b: any[] = []) {
  return [...new Set([...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])])];
}

// Lists of marks (lesson 2 stars, lesson 5 bookmarks) carry no time per item, so a plain union
// brings back whatever another device removed. `base` is the list as it stood after this
// device's last sync: an item missing on one side but present in base was removed there.
// Without a base (first sync on this device) nothing can be told apart, so the union stays.
export function mergeMarks(local: any, remote: any, base: any[] | null = null) {
  // A side with no list says nothing about removals.
  if (!Array.isArray(remote)) return Array.isArray(local) ? local : [];
  if (!Array.isArray(local)) return remote;
  const a = local;
  const b = remote;
  if (!Array.isArray(base)) return mergeUnique(a, b);
  const inA = new Set(a);
  const inB = new Set(b);
  const before = new Set(base);
  return mergeUnique(a, b).filter((item) => (inA.has(item) && inB.has(item)) || !before.has(item));
}

const stampOf = (item: any) => item?.updatedAt || item?.lastAnsweredAt || item?.answeredAt || '';

// Neither side knows when it changed: keep the larger counts and any flag that is on.
function combineUnstamped(a: any, b: any) {
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) || Array.isArray(b)) return a ?? b;
  const result = { ...b, ...a };
  for (const field of Object.keys(b)) {
    if (typeof a[field] === 'number' && typeof b[field] === 'number') result[field] = Math.max(a[field], b[field]);
    else if (typeof a[field] === 'boolean' && typeof b[field] === 'boolean') result[field] = a[field] || b[field];
  }
  return result;
}

export function mergeObjects(local: any = {}, remote: any = {}, now = syncNow()) {
  const result = { ...(remote || {}), ...(local || {}) };
  for (const key of Object.keys(remote || {})) {
    const a = local?.[key];
    const b = remote[key];
    if (a === undefined) continue;
    const as = stampOf(a);
    const bs = stampOf(b);
    if (!as && !bs) { result[key] = combineUnstamped(a, b); continue; }
    // A stamp from a clock far ahead loses to any believable one (see syncTime.mjs).
    const at = trustedStamp(as, now);
    const bt = trustedStamp(bs, now);
    if (at !== bt ? bt > at : stampMs(bs) > stampMs(as)) result[key] = b;
  }
  return result;
}

type MergeContext = { marks?: Record<string, any[] | null>; now?: number };

function mergeLesson2(local: any = defaultLesson2Progress, remote: any = defaultLesson2Progress, context: MergeContext = {}) {
  return {
    starred: mergeMarks(local?.starred, remote?.starred, context.marks?.lesson2 ?? null),
    srs: mergeObjects(local?.srs, remote?.srs, context.now),
    // Merging runs on every upload, so the same record arriving twice must count once.
    history: [...new Map([...(remote?.history || []), ...(local?.history || [])].map((record) => [JSON.stringify(record), record])).values()].slice(-250)
  };
}

function mergeLesson5(local: any = {}, remote: any = {}, context: MergeContext = {}) {
  const answers = mergeObjects(local?.answers, remote?.answers, context.now);
  return {
    answers,
    mistakes: Object.entries(answers).filter(([, value]: any) => !value?.correct).map(([key]) => key),
    bookmarks: mergeMarks(local?.bookmarks, remote?.bookmarks, context.marks?.lesson5 ?? null)
  };
}

const mergeMap = (local: any, remote: any, context: MergeContext = {}) => mergeObjects(local, remote, context.now);

// The one list of lessons that sync. Reading, uploading and downloading all walk it,
// so a new lesson needs a key in PROGRESS_KEYS and a line here, nothing more.
const LESSON_MERGERS: Record<string, (local: any, remote: any, context?: MergeContext) => any> = {
  lesson2: mergeLesson2, lesson3: mergeMap, lesson4: mergeMap, lesson5: mergeLesson5, lesson6: mergeMap, lesson7: mergeMap, lesson8: mergeMap, lesson9: mergeMap
};

// The mark lists that need a remembered base for mergeMarks, read from synced values.
export function marksOf(progress: any = {}) {
  return {
    lesson2: Array.isArray(progress?.lesson2?.starred) ? progress.lesson2.starred : [],
    lesson5: Array.isArray(progress?.lesson5?.bookmarks) ? progress.lesson5.bookmarks : []
  };
}
export const MERGED_LESSON_KEYS = Object.keys(LESSON_MERGERS);

function storageKey(key: string) {
  return (PROGRESS_KEYS as Record<string, string>)[key];
}

function readLesson(key: string) {
  return key === 'lesson2' ? loadLesson2Progress() : readJSON(storageKey(key), {});
}

function mapLessons(fn: (key: string) => any) {
  return Object.fromEntries(MERGED_LESSON_KEYS.map((key) => [key, fn(key)]));
}

// An upload replaces the cloud copy, so it must first take in what other devices put there.
export function mergeLessonValue(key: string, local: any, remote: any, context: MergeContext = {}) {
  if (remote === undefined || remote === null) return local ?? null;
  if (local === undefined || local === null) return remote;
  return LESSON_MERGERS[key](local, remote, context);
}

// Lesson 1 keeps its words locally in two places: the current bank and the archive of other banks.
export function readLesson1Local() {
  return { words: readJSON(PROGRESS_KEYS.lesson1Words, []), archive: readJSON(ARCHIVE_KEY, {}) };
}

// Merges the cloud copy of lesson 1 into this device; returns the value to upload.
export function mergeLesson1Remote(remote: any, now = syncNow()) {
  const result = mergeLesson1({ ...readLesson1Local(), remote, now });
  if (result.words) writeJSON(PROGRESS_KEYS.lesson1Words, result.words);
  if (result.archive) writeJSON(ARCHIVE_KEY, result.archive);
  return { value: result.value, changed: Boolean(result.words) };
}

// A review record as it is stored on this device; made-up English cards never leave it.
export function readReviewValue(key: string) {
  const value = readJSON(storageKey(key), null);
  if (key !== 'englishReview' || !value) return value;
  const review = decodeReview(value);
  const real = withoutSamples(review);
  return real === review ? value : encodeReview(real);
}

function mergeReviewRecords(local: any, remote: any) {
  return local || remote ? encodeReview(mergeReview(decodeReview(local), decodeReview(remote))) : null;
}

const mapReviews = (fn: (key: string) => any) => Object.fromEntries(REVIEW_KEYS.map((key) => [key, fn(key)]));

// Activity has a distinct local shape; never put its key in PROGRESS_KEYS.
// Without a stored device id (storage full or blocked) activity stays local: null means "do not upload".
function localActivity() {
  try {
    return activityToCloud(readActivity(), getDeviceId());
  } catch {
    return null;
  }
}

export function mergeRemoteActivity(remote: any) {
  let deviceId;
  try {
    deviceId = getDeviceId();
  } catch {
    return remote ?? null;
  }
  const merged = mergeActivityValues(activityToCloud(readActivity(), deviceId), remote);
  writeJSON(ACTIVITY_KEY, activityToLocal(merged, deviceId));
  return merged;
}

export function collectLocalProgress() {
  return {
    // The cloud keeps a compact record per practised word (see lesson1Sync.mjs).
    lesson1Words: encodeLesson1(localRecords(readLesson1Local())),
    lesson1Stats: readJSON(PROGRESS_KEYS.lesson1Stats, null),
    ...mapLessons(readLesson),
    activity: localActivity(),
    ...mapReviews(readReviewValue),
    updatedAt: new Date().toISOString()
  };
}

export function mergeRemoteProgress(remoteProgress: any = {}, context: MergeContext = {}) {
  const local: Record<string, any> = collectLocalProgress();
  const now = context.now ?? syncNow();
  const merged: Record<string, any> = {
    activity: mergeRemoteActivity(remoteProgress.activity),
    lesson1Words: mergeLesson1Remote(remoteProgress.lesson1Words, now).value,
    lesson1Stats: local.lesson1Stats || remoteProgress.lesson1Stats || null,
    ...mapLessons((key) => mergeLessonValue(key, local[key], remoteProgress[key], { ...context, now })),
    ...mapReviews((key) => mergeReviewRecords(local[key], remoteProgress[key])),
    updatedAt: new Date().toISOString()
  };

  if (merged.lesson1Stats) writeJSON(PROGRESS_KEYS.lesson1Stats, merged.lesson1Stats);
  MERGED_LESSON_KEYS.forEach((key) => writeJSON(storageKey(key), merged[key]));
  REVIEW_KEYS.forEach((key) => { if (merged[key]) writeJSON(storageKey(key), merged[key]); });

  return merged;
}
