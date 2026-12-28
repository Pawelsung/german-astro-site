import test from 'node:test';
import assert from 'node:assert/strict';
import { changedKeys, hashProgress, newerFormat, hashValue, readSyncState, mergeReviewValues, shouldDownload, stableStringify, writeSyncState } from '../src/lib/cloudSync.mjs';
import { RATINGS, applyLessonAnswer, dayNumber, decodeReview, emptyRecord, emptyReview, encodeReview, mergeReview } from '../src/lib/reviewStore.mjs';
import { MERGED_LESSON_KEYS, PROGRESS_KEYS, collectLocalProgress, mergeRemoteProgress, readReviewValue } from '../src/lib/progressStorage.ts';

const data = new Map();
const localStorage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
globalThis.CustomEvent = class { constructor(type, options) { this.type = type; this.detail = options?.detail; } };
globalThis.window = { localStorage, dispatchEvent() {} };

test('hashes ignore key order and treat missing values as empty', () => {
  assert.equal(stableStringify({ b: 1, a: [{ d: 2, c: 3 }] }), stableStringify({ a: [{ c: 3, d: 2 }], b: 1 }));
  assert.equal(hashValue(undefined), hashValue(null));
  assert.notEqual(hashValue({ a: 1 }), hashValue({ a: 2 }));
});

test('only documents that changed are written', () => {
  const keys = ['lesson1Words', 'review'];
  const hashes = hashProgress({ lesson1Words: [1], review: { words: 'a' } }, keys);
  assert.deepEqual(changedKeys({ lesson1Words: [1], review: { words: 'a' } }, keys, hashes), []);
  assert.deepEqual(changedKeys({ lesson1Words: [1], review: { words: 'b' } }, keys, hashes), ['review']);
  assert.deepEqual(changedKeys({ lesson1Words: [], review: null }, keys), ['lesson1Words', 'review']);
});

test('a tab downloads only when another device has uploaded, per user', () => {
  assert.equal(shouldDownload({ downloadedAt: 0 }, ''), true);
  assert.equal(shouldDownload({ downloadedAt: 1000, remoteAt: 'x' }, 'x'), false);
  assert.equal(shouldDownload({ downloadedAt: 1000, remoteAt: 'x' }, 'y'), true);
  assert.equal(shouldDownload({ downloadedAt: 1000 }, ''), false);
  const session = new Map();
  const store = { getItem: k => session.get(k) ?? null, setItem: (k, v) => session.set(k, v) };
  writeSyncState('me', { downloadedAt: 5, remoteAt: 'r', hashes: { a: 'x' } }, store);
  assert.deepEqual(readSyncState('me', store), { downloadedAt: 5, remoteAt: 'r', hashes: { a: 'x' } });
  assert.deepEqual(readSyncState('other', store), { downloadedAt: 0, remoteAt: '', hashes: {} });
});

test('sign-in merge combines the review record without losing the newer side', () => {
  data.clear();
  const local = emptyReview();
  local.words.a = { ...emptyRecord(), b: 4, t: 200 };
  local.words.b = { ...emptyRecord(), b: 1, t: 50 };
  const remote = emptyReview();
  remote.words.a = { ...emptyRecord(), b: 2, t: 100 };
  remote.words.c = { ...emptyRecord(), b: 3, t: 70 };
  data.set(PROGRESS_KEYS.review, JSON.stringify(encodeReview(local)));
  const merged = mergeRemoteProgress({ review: encodeReview(remote) });
  const words = decodeReview(merged.review).words;
  assert.equal(words.a.b, 4);
  assert.equal(words.b.b, 1);
  assert.equal(words.c.b, 3);
  assert.deepEqual(decodeReview(JSON.parse(data.get(PROGRESS_KEYS.review))).words, words);
});

test('uploads from two devices that never reloaded keep both sets of words', () => {
  const phone = emptyReview();
  phone.words.a = { ...emptyRecord(), b: 1, t: 100 };
  const laptop = emptyReview();
  laptop.words.b = { ...emptyRecord(), b: 2, t: 200 };
  let cloud = mergeReviewValues(encodeReview(phone), null);
  cloud = mergeReviewValues(encodeReview(laptop), cloud);
  assert.deepEqual(Object.keys(decodeReview(cloud).words).sort(), ['a', 'b']);
  assert.equal(mergeReviewValues(null, null), null);
});

test('today\'s count takes the later day, then the higher count, whichever side saved last', () => {
  const a = emptyReview();
  const b = emptyReview();
  a.settings = { ...a.settings, t: 9, dayDone: { day: 5, done: 3 } };
  b.settings = { ...b.settings, t: 1, dayDone: { day: 5, done: 8 } };
  assert.deepEqual(mergeReview(a, b).settings.dayDone, { day: 5, done: 8 });
  assert.deepEqual(mergeReview(b, a).settings.dayDone, { day: 5, done: 8 });
  a.settings.dayDone = { day: 6, done: 1 };
  assert.deepEqual(mergeReview(b, a).settings.dayDone, { day: 6, done: 1 });
  assert.equal(mergeReview(emptyReview(), emptyReview()).settings.dayDone, undefined);
});

test('accounts without a review record stay empty', () => {
  data.clear();
  assert.equal(collectLocalProgress().review, null);
  assert.equal(mergeRemoteProgress({}).review, null);
  assert.equal(data.has(PROGRESS_KEYS.review), false);
});

const opts = { today: 100, now: 9 };
test('lesson practice feeds the record by mode', () => {
  assert.equal(applyLessonAnswer('x', undefined, { mode: 'pos', correct: true }, opts), undefined);
  const card = applyLessonAnswer('x', undefined, { mode: 'card', correct: true }, opts);
  assert.equal(card.b, 1);
  const wrong = applyLessonAnswer('x', { ...emptyRecord(), b: 4, d: 500 }, { mode: 'card', correct: false }, opts);
  assert.equal(wrong.b, 1);
  assert.equal(wrong.me, 1);
});

test('a correct answer on a word not yet due does not advance it', () => {
  const later = { ...emptyRecord(), b: 2, d: 150 };
  assert.equal(applyLessonAnswer('x', later, { mode: 'card', correct: true }, opts), later);
  const due = { ...emptyRecord(), b: 2, d: 100 };
  assert.equal(applyLessonAnswer('x', due, { mode: 'dictation', correct: true }, opts).b, 3);
});

test('dictation and hinted answers do not count as knowing the meaning', () => {
  const due = { ...emptyRecord(), b: 2, d: 100 };
  assert.equal(applyLessonAnswer('x', due, { mode: 'spell', correct: true }, opts), due);
  assert.equal(applyLessonAnswer('x', due, { mode: 'spell', correct: false }, opts), due);
  assert.equal(applyLessonAnswer('x', undefined, { mode: 'spell', correct: true }, opts), undefined);
  assert.equal(applyLessonAnswer('x', due, { mode: 'cloze', correct: true, hinted: true }, opts), due);
  assert.equal(applyLessonAnswer('x', undefined, { mode: 'produce', correct: true, hinted: true }, opts), undefined);
  // A wrong answer still counts, hint or not.
  assert.equal(applyLessonAnswer('x', due, { mode: 'cloze', correct: false, reason: 'wrong', hinted: true }, opts).b, 1);
  assert.equal(applyLessonAnswer('x', due, { mode: 'cloze', correct: true, hinted: false }, opts).b, 3);
});

test('a capital or umlaut slip is half-remembered: no miss, and a word not yet due is left alone', () => {
  for (const reason of ['capitalization', 'umlaut']) {
    const due = { ...emptyRecord(), b: 4, d: 100 };
    const slipped = applyLessonAnswer('x', due, { mode: 'produce', correct: false, reason }, opts);
    assert.equal(slipped.b, 3);
    assert.equal(slipped.me, 0);
    assert.equal(slipped.d, 107);
    // Not due for another 400 days: neither pushed down nor pushed further away.
    const later = { ...emptyRecord(), b: 5, d: 500 };
    assert.equal(applyLessonAnswer('x', later, { mode: 'produce', correct: false, reason }, opts), later);
    const fresh = applyLessonAnswer('x', undefined, { mode: 'produce', correct: false, reason }, opts);
    assert.equal(fresh.b, 0);
    assert.equal(fresh.me, 0);
    assert.equal(fresh.d, 101);
  }
  assert.equal(applyLessonAnswer('x', { ...emptyRecord(), b: 5, d: 500 }, { mode: 'produce', correct: false, reason: 'wrong' }, opts).b, 1);
});

test('missing the same word again in one sitting counts as forgotten once', () => {
  const now = new Date(2026, 11, 24, 10).getTime();
  const today = dayNumber(new Date(now));
  const first = applyLessonAnswer('x', { ...emptyRecord(), b: 4, d: today + 9, t: 1 }, { mode: 'produce', correct: false, reason: 'wrong' }, { today, now });
  assert.equal(first.me, 1);
  assert.equal(first.b, 1);
  for (const mode of ['produce', 'cloze', 'card']) {
    assert.equal(applyLessonAnswer('x', first, { mode, correct: false, reason: 'wrong' }, { today, now: now + 60000 }), first);
  }
  // The next day it is a new miss.
  const DAY = 86400000;
  const again = applyLessonAnswer('x', first, { mode: 'produce', correct: false, reason: 'wrong' }, { today: today + 1, now: now + DAY });
  assert.equal(again.me, 2);
  // A word that reached box 1 by being known today has not been missed yet, so its miss counts.
  const learned = applyLessonAnswer('y', undefined, { mode: 'card', correct: true }, { today, now });
  assert.equal(applyLessonAnswer('y', learned, { mode: 'card', correct: false }, { today, now: now + 1 }).me, 1);
});

test('article mistakes never lower the box', () => {
  const record = { ...emptyRecord(), b: 4, d: 500 };
  const modeWrong = applyLessonAnswer('x', record, { mode: 'article', correct: false }, opts);
  assert.equal(modeWrong.b, 4);
  assert.equal(modeWrong.ae, 1);
  const typed = applyLessonAnswer('x', record, { mode: 'produce', correct: false, reason: 'wrong-article' }, opts);
  assert.equal(typed.b, 4);
  assert.equal(typed.me, 0);
  assert.equal(applyLessonAnswer('x', modeWrong, { mode: 'article', correct: true }, opts).aw, 0);
  assert.equal(RATINGS.KNOW, 'know');
});

// lesson1Words, lesson1Stats and the review records have their own merge rules; every other key is a lesson.
const OWN_RULES = ['lesson1Words', 'lesson1Stats', 'review', 'englishReview'];

test('every lesson with a progress key is merged on sync', () => {
  const lessons = Object.keys(PROGRESS_KEYS).filter((key) => !OWN_RULES.includes(key));
  assert.deepEqual([...MERGED_LESSON_KEYS].sort(), lessons.sort());
});

test('sign-in keeps what only the other device has, for every lesson', () => {
  data.clear();
  const at = '2026-11-17T00:00:00.000Z';
  const remote = {};
  for (const key of MERGED_LESSON_KEYS) {
    data.set(PROGRESS_KEYS[key], JSON.stringify(key === 'lesson2'
      ? { starred: ['local'], srs: {}, history: [] }
      : key === 'lesson5' ? { answers: { local: { correct: true, updatedAt: at } } } : { local: { updatedAt: at } }));
    remote[key] = key === 'lesson2'
      ? { starred: ['remote'], srs: {}, history: [] }
      : key === 'lesson5' ? { answers: { remote: { correct: false, updatedAt: at } } } : { remote: { updatedAt: at } };
  }
  const merged = mergeRemoteProgress(remote);
  for (const key of MERGED_LESSON_KEYS) {
    const stored = JSON.parse(data.get(PROGRESS_KEYS[key]));
    assert.deepEqual(stored, merged[key], key);
    const ids = key === 'lesson2' ? stored.starred : Object.keys(key === 'lesson5' ? stored.answers : stored);
    assert.deepEqual([...ids].sort(), ['local', 'remote'], key);
    assert.deepEqual(collectLocalProgress()[key], stored, key);
  }
});

const record = (words, settings = {}) => {
  const review = emptyReview();
  for (const [id, more] of Object.entries(words)) review.words[id] = { ...emptyRecord(), ...more };
  return encodeReview({ ...review, settings: { ...review.settings, ...settings } });
};
const put = (key, value) => data.set(PROGRESS_KEYS[key], JSON.stringify(value));
const idsOf = value => Object.keys(decodeReview(value).words).sort();

test('English and German records sync side by side and never into each other', () => {
  data.clear();
  put('review', record({ haus: { b: 3, t: 10 } }));
  put('englishReview', record({ 'en-1': { b: 1, t: 10 }, 'en-2': { b: 1, t: 10 } }));
  const merged = mergeRemoteProgress({
    review: record({ baum: { b: 2, t: 20 } }),
    englishReview: record({ 'en-2': { b: 4, t: 20 }, 'en-3': { b: 2, t: 20 } })
  });
  assert.deepEqual([idsOf(merged.review), idsOf(merged.englishReview)], [['baum', 'haus'], ['en-1', 'en-2', 'en-3']]);
  assert.equal(decodeReview(merged.englishReview).words['en-2'].b, 4, 'the later rating wins');
  for (const key of ['review', 'englishReview']) assert.deepEqual(JSON.parse(data.get(PROGRESS_KEYS[key])), merged[key], key);
  assert.deepEqual(collectLocalProgress().englishReview, merged.englishReview);
});

// The cloud of someone who has only used the site before the English side existed, or whose other device still does.
test('a sync without any English record changes nothing German, and writes no English one', () => {
  data.clear();
  put('review', record({ haus: { b: 3, t: 10 } }, { dailyGoal: 20, t: 5 }));
  put('lesson3', { gehen: { updatedAt: '2026-11-17T00:00:00.000Z', correctCount: 2 } });
  const before = new Map(data);
  const remote = { review: JSON.parse(data.get(PROGRESS_KEYS.review)), lesson3: JSON.parse(data.get(PROGRESS_KEYS.lesson3)) };
  const merged = mergeRemoteProgress(remote);
  for (const key of ['review', 'lesson3']) assert.equal(data.get(PROGRESS_KEYS[key]), before.get(PROGRESS_KEYS[key]), key);
  assert.equal(merged.englishReview, null);
  assert.equal(data.has(PROGRESS_KEYS.englishReview), false);
  assert.deepEqual(changedKeys(merged, ['englishReview'], hashProgress(remote, ['englishReview'])), [], 'nothing to upload');
});

test('a device without English cards yet takes the record from the cloud', () => {
  data.clear();
  const cloud = record({ 'en-1': { b: 2, d: 300, t: 10 } }, { t: 9, dayDone: { day: 7, done: 4 } });
  mergeRemoteProgress({ englishReview: cloud });
  assert.deepEqual(readReviewValue('englishReview'), cloud);
});

test('made-up cards from the first version are never uploaded', () => {
  data.clear();
  put('englishReview', record({ 'sample-01': { b: 1, t: 10 }, real: { b: 2, t: 10 } }, { dayDone: { day: 7, done: 2 } }));
  const mine = collectLocalProgress().englishReview;
  assert.deepEqual([idsOf(mine), decodeReview(mine).settings.dayDone], [['real'], undefined]);
  assert.deepEqual(idsOf(mergeRemoteProgress({}).englishReview), ['real']);
});

test('an English record from a newer version of the site is recognised', () => {
  assert.equal(newerFormat('englishReview', { v: 2 }), true);
  assert.equal(newerFormat('englishReview', record({})), false);
});
