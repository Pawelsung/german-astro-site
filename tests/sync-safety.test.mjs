import test from 'node:test';
import assert from 'node:assert/strict';
import { ARCHIVE_KEY, archiveProgress, decodeLesson1, encodeLesson1, localRecords, mergeLesson1, recordsFromWords } from '../src/lib/lesson1Sync.mjs';
import { CLOCK_SKEW_MS, serverTimeFrom, setClockOffset, syncNow, trustedStamp } from '../src/lib/syncTime.mjs';
import { PROGRESS_KEYS, collectLocalProgress, getLearningSummary, marksOf, mergeLessonValue, mergeMarks, mergeObjects, mergeRemoteProgress } from '../src/lib/progressStorage.ts';
import { MAX_VALUE_BYTES, newerFormat, readMarks, readOwner, tooLarge, unknownSchema, withTimeout, writeMarks, writeOwner } from '../src/lib/cloudSync.mjs';
import { mergeVocabularyProgress } from '../src/lib/vocabulary.mjs';
import { decodeReview, encodeReview, mergeReview } from '../src/lib/reviewStore.mjs';

const data = new Map();
globalThis.CustomEvent = class { constructor(type, options) { this.type = type; this.detail = options?.detail; } };
const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, String(value)) };
globalThis.window = { localStorage: storage, dispatchEvent: () => {} };
const read = key => JSON.parse(data.get(key) || 'null');

const NOW = Date.parse('2026-12-06T12:00:00.000Z');
const iso = ms => new Date(ms).toISOString();
const word = (id, extra = {}) => ({ id, article: 'der', word: id, meaning: `釋義 ${id}`, example: 'Ein langer Beispielsatz für den Test.', exampleZh: '測試用的例句。', errors: 0, attempts: 0, correct: 0, seen: 0, starred: false, ...extra });

test('lesson 1 cloud copy: one short line per practised word, round trip and old arrays', () => {
  const words = [word('a', { errors: 2, attempts: 3, correct: 1, updatedAt: iso(NOW - 1000) }), word('b'), word('c', { starred: true })];
  const records = recordsFromWords(words, NOW);
  assert.deepEqual([...records.keys()], ['a', 'c'], 'untouched words are not uploaded');
  const value = encodeLesson1(records);
  assert.equal(value.v, 2);
  assert.deepEqual(decodeLesson1(value, NOW), records);
  assert.deepEqual(decodeLesson1(words, NOW), records, 'the old full-array format still reads');
  assert.equal(decodeLesson1({ v: 2, words: 'broken\tline' }, NOW).size, 0);
});

test('lesson 1 cloud copy of a large history stays far under the Firestore limit', () => {
  const many = Array.from({ length: 6000 }, (_, i) => word(`die-ziemlich-lange-wortkennung-${i}`, { errors: 3, attempts: 12, correct: 9, seen: 4, starred: i % 2 === 0, updatedAt: iso(NOW - i) }));
  const value = encodeLesson1(recordsFromWords(many, NOW));
  assert.equal(tooLarge(value), false);
  assert.ok(JSON.stringify(value).length < MAX_VALUE_BYTES / 2);
  assert.equal(tooLarge({ text: '字'.repeat(400000) }), true, 'Firestore counts UTF-8 bytes, not characters');
});

test('merging two devices on different banks keeps both, without mixing the banks', () => {
  const phoneBank = [word('a', { errors: 1, attempts: 1, updatedAt: iso(NOW - 5000) }), word('b')];
  // The cloud still holds the old format: a laptop's whole bank, with a newer answer for "a".
  const laptopBank = [word('a', { errors: 0, attempts: 2, correct: 1, updatedAt: iso(NOW - 1000) }), word('x', { errors: 4, attempts: 4, updatedAt: iso(NOW - 2000) })];
  const result = mergeLesson1({ words: phoneBank, archive: {}, remote: laptopBank, now: NOW });
  assert.equal(result.words.length, 2, 'the current bank keeps its own words');
  assert.equal(result.words[0].attempts, 2, 'the newer answer from the other device wins');
  assert.equal(result.words[0].example, phoneBank[0].example, 'word content is untouched');
  const stub = Object.values(result.archive).find(entry => entry.id === 'x');
  assert.equal(stub.errors, 4, "the other bank's progress waits in the archive");
  assert.deepEqual([...decodeLesson1(result.value, NOW).keys()].sort(), ['a', 'x']);
  // When the other bank loads later, its word picks the progress up by id.
  const [loaded] = mergeVocabularyProgress([{ id: 'x', article: 'der', word: 'x', meaning: '新字庫的釋義' }], Object.values(result.archive));
  assert.equal(loaded.errors, 4);
});

test('a device with no bank yet still takes an old-format cloud bank whole', () => {
  const remote = [word('a', { errors: 1, updatedAt: iso(NOW) })];
  const result = mergeLesson1({ words: [], archive: {}, remote, now: NOW });
  assert.deepEqual(result.words, remote);
});

test('unstarring on another device wins when it is newer; unstamped records keep the larger counts', () => {
  const local = [word('a', { starred: true, updatedAt: iso(NOW - 60000) }), word('u', { errors: 2, attempts: 2, starred: true })];
  const remote = encodeLesson1(recordsFromWords([word('a', { starred: false, updatedAt: iso(NOW - 1000) }), word('u', { errors: 1, attempts: 5 })], NOW));
  const result = mergeLesson1({ words: local, archive: {}, remote, now: NOW });
  assert.equal(result.words[0].starred, false);
  assert.deepEqual([result.words[1].errors, result.words[1].attempts, result.words[1].starred], [2, 5, true]);
});

test('a stamp from a clock far ahead loses to a believable newer one', () => {
  const ahead = NOW + 24 * 3600 * 1000;
  const local = [word('a', { errors: 0, correct: 1, attempts: 2, updatedAt: iso(NOW - 1000) })];
  const remote = encodeLesson1(recordsFromWords([word('a', { errors: 3, attempts: 1, updatedAt: iso(ahead) })], ahead));
  assert.equal(mergeLesson1({ words: local, archive: {}, remote, now: NOW }).words, null, 'local stays as it is');
  assert.equal(trustedStamp(iso(NOW + CLOCK_SKEW_MS - 1000), NOW) > 0, true, 'small differences are trusted');
});

test('the archive keeps only progress, slimmed, and the current bank decides its own words', () => {
  const archive = {
    old: { id: 'o', article: 'die', word: 'Alt', meaning: '舊', example: '很長的例句', errors: 1, updatedAt: iso(NOW) },
    untouched: { id: 'n', article: 'das', word: 'Neu', meaning: '新', example: '例句' },
    'id:a': { id: 'a', errors: 5, updatedAt: iso(NOW - 9000) },
    'der|a|釋義 a': { id: 'a', article: 'der', word: 'a', meaning: '釋義 a', errors: 2, updatedAt: iso(NOW - 8000) }
  };
  const next = archiveProgress(archive, [word('a')]);
  assert.deepEqual(Object.keys(next), ['die|Alt|舊']);
  assert.equal(next['die|Alt|舊'].example, undefined);
  assert.equal(next['die|Alt|舊'].errors, 1);
});

test('collected lesson 1 progress is the compact value and covers other banks', () => {
  data.clear();
  data.set(PROGRESS_KEYS.lesson1Words, JSON.stringify([word('a', { errors: 1, updatedAt: iso(NOW) })]));
  data.set(ARCHIVE_KEY, JSON.stringify({ 'der|z|z': { id: 'z', article: 'der', word: 'z', meaning: 'z', errors: 2, updatedAt: iso(NOW) } }));
  const value = collectLocalProgress().lesson1Words;
  assert.equal(value.v, 2);
  assert.deepEqual([...decodeLesson1(value).keys()].sort(), ['a', 'z']);
  assert.deepEqual(decodeLesson1(value), localRecords({ words: read(PROGRESS_KEYS.lesson1Words), archive: read(ARCHIVE_KEY) }));
});

test('pulling an old-format cloud bank writes the archive, not a mixed bank, and uploads the compact value', () => {
  data.clear();
  data.set(PROGRESS_KEYS.lesson1Words, JSON.stringify([word('a')]));
  const merged = mergeRemoteProgress({ lesson1Words: [word('x', { errors: 2, updatedAt: iso(NOW) })] }, { now: NOW });
  assert.equal(read(PROGRESS_KEYS.lesson1Words).length, 1);
  assert.equal(Object.values(read(ARCHIVE_KEY))[0].id, 'x');
  assert.equal(merged.lesson1Words.v, 2);
});

test('marks: a removal on either side sticks once a base is known; additions always stay', () => {
  assert.deepEqual(mergeMarks([1, 2, 3], [1, 2], [1, 2, 3]), [1, 2], 'removed on the other device');
  assert.deepEqual(mergeMarks([1, 2], [1, 2, 3], [1, 2, 3]), [1, 2], 'removed here');
  assert.deepEqual(mergeMarks([1, 2, 4], [1, 2, 5], [1, 2]), [1, 2, 4, 5], 'added on both');
  assert.deepEqual(mergeMarks([1], [2], null), [1, 2], 'no base: keep everything, as before');
  assert.deepEqual(mergeMarks([1, 2], undefined, [1, 2, 3]), [1, 2], 'no remote list says nothing');
  const merged = mergeLessonValue('lesson2', { starred: ['v1', 'v2'], srs: {}, history: [] }, { starred: ['v1'], srs: {}, history: [] }, { marks: { lesson2: ['v1', 'v2'] } });
  assert.deepEqual(merged.starred, ['v1']);
  const lesson5 = mergeLessonValue('lesson5', { answers: {}, bookmarks: ['q1'] }, { answers: {}, bookmarks: [] }, { marks: { lesson5: ['q1'] } });
  assert.deepEqual(lesson5.bookmarks, []);
  assert.deepEqual(marksOf({ lesson2: { starred: ['v1'] }, lesson5: { bookmarks: ['q1'] } }), { lesson2: ['v1'], lesson5: ['q1'] });
});

test('marks base and owner are remembered per account', () => {
  data.clear();
  writeMarks('u1', { lesson2: ['v1'], lesson5: [] });
  assert.deepEqual(readMarks('u1'), { lesson2: ['v1'], lesson5: [] });
  assert.deepEqual(readMarks('u2'), { lesson2: null, lesson5: null });
  assert.equal(readOwner(), '');
  writeOwner('u1');
  assert.equal(readOwner(), 'u1');
});

test('lesson records: clock skew guard and unstamped records combine', () => {
  const ahead = iso(NOW + 24 * 3600 * 1000);
  const merged = mergeObjects({ q1: { wrong: 0, lastCorrect: true, updatedAt: iso(NOW - 1000) } }, { q1: { wrong: 2, lastCorrect: false, updatedAt: ahead } }, NOW);
  assert.equal(merged.q1.lastCorrect, true);
  const newer = mergeObjects({ q1: { wrong: 0, updatedAt: iso(NOW - 5000) } }, { q1: { wrong: 1, updatedAt: iso(NOW - 1000) } }, NOW);
  assert.equal(newer.q1.wrong, 1, 'a believable newer stamp still wins');
  const unstamped = mergeObjects({ q2: { wrongCount: 1, correctCount: 4, starred: false, answered: true } }, { q2: { wrongCount: 3, correctCount: 2, starred: true } }, NOW);
  assert.deepEqual(unstamped.q2, { wrongCount: 3, correctCount: 4, starred: true, answered: true });
});

test('review records: a stamp from a clock far ahead loses', () => {
  const now = Date.now();
  const base = decodeReview(null);
  const a = { ...base, words: { w1: { b: 3, d: 10, t: now - 1000, r: 1, c: 1, me: 0, ae: 0, aw: 0 } } };
  const b = { ...base, words: { w1: { b: 1, d: 5, t: now + 2 * 24 * 3600 * 1000, r: 1, c: 0, me: 1, ae: 0, aw: 0 } } };
  assert.equal(mergeReview(a, b).words.w1.b, 3);
  assert.equal(decodeReview(encodeReview(mergeReview(a, b))).words.w1.b, 3);
});

test('format guard: newer cloud formats and schemas are left alone', () => {
  assert.equal(newerFormat('lesson1Words', { v: 3, words: '' }), true);
  assert.equal(newerFormat('lesson1Words', { v: 2, words: '' }), false);
  assert.equal(newerFormat('lesson1Words', [word('a')]), false);
  assert.equal(newerFormat('review', { v: 2 }), true);
  assert.equal(newerFormat('lesson3', { v: 9 }), false, 'lessons without a format number are not judged');
  assert.equal(unknownSchema('split-progress-v1'), false);
  assert.equal(unknownSchema(''), false);
  assert.equal(unknownSchema('split-progress-v2'), true);
});

test('clock offset from the server Date header, and timeouts reject as unavailable', async () => {
  const headers = new Map([['date', 'Sun, 06 Dec 2026 12:00:00 GMT'], ['age', '30']]);
  assert.equal(serverTimeFrom({ get: key => headers.get(key) }), Date.parse('2026-12-06T12:00:30Z'));
  assert.equal(serverTimeFrom({ get: () => null }), null);
  assert.equal(setClockOffset(60 * 1000), 0, 'a minute is noise');
  assert.equal(setClockOffset(-3 * 3600 * 1000), -3 * 3600 * 1000);
  setClockOffset(0);
  await assert.rejects(withTimeout(new Promise(() => {}), 10), error => error.code === 'unavailable');
  assert.equal(await withTimeout(Promise.resolve(7), 10), 7);
});

test('imported words and words without an id stay whole in the archive, even untouched', () => {
  const custom = { id: 'c1', article: 'der', word: 'Eigen1', meaning: '自訂一', example: '自訂例句', note: '補充', custom: true };
  const plain = { article: 'die', word: 'Eigen2', meaning: '自訂二', example: '另一句' };
  const next = archiveProgress({}, [custom, plain]);
  assert.deepEqual(next['der|Eigen1|自訂一'], custom);
  assert.deepEqual(next['die|Eigen2|自訂二'], plain);
  const synced = mergeLesson1({ words: [word('a')], archive: next, remote: encodeLesson1(recordsFromWords([{ ...custom, errors: 2, updatedAt: iso(NOW) }], NOW)), now: NOW });
  const kept = (synced.archive || next)['der|Eigen1|自訂一'];
  assert.equal(kept.example, '自訂例句');
  assert.equal(kept.errors, 2, 'progress from the cloud lands on the whole entry');
});

test('a device whose clock runs ahead still trusts its own stamps', () => {
  setClockOffset(-24 * 3600 * 1000);
  const own = Date.now();
  assert.equal(trustedStamp(own), own);
  assert.ok(Math.abs(syncNow() - Date.now()) < 1000);
  setClockOffset(3 * 3600 * 1000);
  assert.ok(syncNow() > Date.now() + 2 * 3600 * 1000, 'a slow device takes the server time');
  setClockOffset(0);
});

test('home stats count synced lesson 1 progress before a bank is loaded on this device', () => {
  data.clear();
  data.set(ARCHIVE_KEY, JSON.stringify({ 'id:x': { id: 'x', errors: 2, attempts: 3, starred: true, updatedAt: iso(NOW) } }));
  const summary = getLearningSummary();
  assert.deepEqual([summary.lesson1WordCount, summary.lesson1ErrorCount, summary.lesson1PracticedCount, summary.lesson1StarredCount], [0, 1, 1, 1]);
});
