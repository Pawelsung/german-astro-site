import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_NEW_PER_DAY, PLACEMENT_SIZE, RETRIES, boxOf, introduceToday, needsIntro, meetInTime, weeklyResult, advanceToday, lastSeenDay, buildDailyQueue, currentItem, getReviewSnapshot, goalToday, newTodayState,
  newWordsToday, pickPlacement, pickWeeklyCheck, placementPassed, planToday, rateQueueItem, reconcileToday, remainingToday, shortDayGoal, weeklyCheckDue, withBaseline,
  withDayDone, withoutBaseline
} from '../src/lib/reviewQueue.mjs';
import { RATINGS, dayNumber, emptyRecord, emptyReview, mergeReview, queueNewWords } from '../src/lib/reviewStore.mjs';

const today = 20000;
const DAY = 86400000;
const words = (level, count) => Array.from({ length: count }, (_, i) => ({ id: `${level}-${i}`, level }));
const pool = [...words('A1', 200), ...words('A2', 200), ...words('B1', 600), ...words('B2', 160)];
function reviewWith(extra = {}) {
  const review = emptyReview();
  review.settings = { ...review.settings, level: 'B1', ...extra };
  return review;
}
const due = (review, count, level = 'B1', b = 2) => {
  for (let i = 0; i < count; i++) review.words[`${level}-${i}`] = { ...emptyRecord(), b, d: today - 1, t: 1 };
};
const kinds = items => items.reduce((m, it) => (m[it.kind] = (m[it.kind] || 0) + 1, m), {});

test('with nothing due, a full goal of new words follows the 7:2:1 mix over time', () => {
  const review = reviewWith();
  let slot = 0;
  const total = {};
  for (let i = 0; i < 20; i++) {
    const result = buildDailyQueue({ pool, review, today, goal: 5, slot, exclude: new Set() });
    slot = result.slot;
    for (const it of result.items) {
      total[it.kind] = (total[it.kind] || 0) + 1;
      review.words[it.id] = { ...emptyRecord(), b: 1, d: today + 5, t: today * 86400000 };
    }
  }
  assert.deepEqual(total, { new: 70, stretch: 20, revisit: 10 });
});

test('due words go first but always leave room for three new words', () => {
  const review = reviewWith();
  due(review, 20);
  const { items } = buildDailyQueue({ pool, review, today, goal: 15 });
  assert.equal(items.length, 15);
  assert.equal(kinds(items).due, 12);
  assert.ok(items.slice(0, 12).every(it => it.kind === 'due'));
});

test('a backlog over twice the goal pauses new words', () => {
  const review = reviewWith();
  due(review, 31);
  const { items } = buildDailyQueue({ pool, review, today, goal: 15 });
  assert.deepEqual(kinds(items), { due: 15 });
});

test('due words are ordered weakest box first, then longest overdue', () => {
  const review = reviewWith();
  review.words['B1-1'] = { ...emptyRecord(), b: 3, d: today - 9, t: 1 };
  review.words['B1-2'] = { ...emptyRecord(), b: 1, d: today - 1, t: 1 };
  review.words['B1-3'] = { ...emptyRecord(), b: 1, d: today - 5, t: 1 };
  const { items } = buildDailyQueue({ pool, review, today, goal: 10 });
  assert.deepEqual(items.slice(0, 3).map(it => it.id), ['B1-3', 'B1-2', 'B1-1']);
});

test('an empty group passes its place on instead of shortening the day', () => {
  const small = [...words('B1', 3), ...words('A2', 30)];
  const { items } = buildDailyQueue({ pool: small, review: reviewWith(), today, goal: 10 });
  assert.equal(items.length, 10);
  assert.equal(items.filter(it => it.id.startsWith('B1')).length, 3);
});

test('the queue is the same on two devices and skips excluded words', () => {
  const a = buildDailyQueue({ pool, review: reviewWith(), today, goal: 15 });
  const b = buildDailyQueue({ pool, review: reviewWith(), today, goal: 15 });
  assert.deepEqual(a, b);
  const c = buildDailyQueue({ pool, review: reviewWith(), today, goal: 5, exclude: new Set(a.items.map(it => it.id)) });
  assert.ok(c.items.every(it => !a.items.some(x => x.id === it.id)));
});

test('reaching the goal counts each word once, and more can follow', () => {
  let state = newTodayState(today, 2);
  state.items = [{ id: 'a', kind: 'new' }, { id: 'b', kind: 'due' }];
  state = advanceToday(state, RATINGS.DONT_KNOW);
  state = advanceToday(state, RATINGS.KNOW);
  assert.equal(state.done, 2);
  assert.deepEqual(currentItem(state), { id: 'a', kind: 'new', repeat: true });
  state = advanceToday(state, RATINGS.DONT_KNOW);
  assert.equal(state.done, 2);
  assert.equal(currentItem(state), null);
  state.items = [...state.items, { id: 'c', kind: 'new' }];
  state = advanceToday(state, RATINGS.KNOW);
  assert.equal(state.done, 3);
});

test('home snapshot needs no lexicon and resets with the day', () => {
  const review = reviewWith({ dailyGoal: 15 });
  due(review, 4);
  assert.deepEqual(getReviewSnapshot({ day: today, done: 15 }, review, today), { goal: 15, done: 15, due: 4, reached: true, started: true, planned: true });
  assert.equal(getReviewSnapshot({ day: today - 1, done: 15 }, review, today).done, 0);
  assert.equal(getReviewSnapshot(null, review, today).reached, false);
});

test('the home count and queue follow words rated on another device', () => {
  const review = reviewWith();
  review.settings = withDayDone(review.settings, today, 6, 5);
  assert.equal(getReviewSnapshot(null, review, today).done, 6);
  assert.equal(getReviewSnapshot(null, review, today + 1).done, 0);
  review.words.gone = { ...emptyRecord(), b: 1, d: today + 1, t: today * DAY };
  review.words.waiting = { ...emptyRecord(), b: 2, d: today, t: 1 };
  review.words.old = { ...emptyRecord(), b: 5, d: today + 20, t: (today - 40) * DAY };
  review.words.seen = { ...emptyRecord(), b: 5, d: today + 20, t: today * DAY };
  review.words.again = { ...emptyRecord(), b: 1, d: today + 1, t: today * DAY };
  const items = [
    { id: 'behind', kind: 'new' }, { id: 'gone', kind: 'new' }, { id: 'waiting', kind: 'due' }, { id: 'old', kind: 'revisit' },
    { id: 'seen', kind: 'revisit' }, { id: 'again', kind: 'new', repeat: true }, { id: 'fresh', kind: 'new' }
  ];
  const state = { ...newTodayState(today, 15), items, pos: 1, done: 1 };
  const next = reconcileToday(state, review, today);
  assert.deepEqual(next.items.map(it => it.id), ['behind', 'waiting', 'old', 'again', 'fresh']);
  assert.equal(next.done, 6);
  assert.equal(reconcileToday(next, review, today), next);
});

test('a lower-level word in the daily queue starts in the middle; the weekly check keeps its high start', () => {
  const revisit = { id: 'A1-1', kind: 'revisit' };
  const known = rateQueueItem(revisit, undefined, RATINGS.KNOW, { today, now: 1 });
  assert.equal(known.b, 4);
  assert.equal(known.d, today + 16);
  assert.equal(rateQueueItem(revisit, undefined, RATINGS.UNSURE, { today, now: 1 }).b, 2);
  assert.equal(rateQueueItem(revisit, undefined, RATINGS.DONT_KNOW, { today, now: 1 }).b, 1);
  const weekly = { id: 'A1-1', kind: 'weekly' };
  assert.equal(rateQueueItem(weekly, undefined, RATINGS.KNOW, { today, now: 1 }).b, 6);
  assert.equal(rateQueueItem(weekly, undefined, RATINGS.UNSURE, { today, now: 1 }).b, 4);
  assert.equal(rateQueueItem(weekly, undefined, RATINGS.DONT_KNOW, { today, now: 1 }).b, 1);
  // A record that already exists is never reset to a starting box.
  assert.equal(rateQueueItem(revisit, { ...emptyRecord(), b: 5, t: 1 }, RATINGS.KNOW, { today, now: 1 }).b, 6);
  for (const kind of ['new', 'stretch', 'due']) assert.equal(rateQueueItem({ id: 'x', kind }, undefined, RATINGS.KNOW, { today, now: 1 }).b, 1);
});

test('weekly check comes once a week, only from lower levels and never from words still being learned', () => {
  assert.equal(weeklyCheckDue({ level: 'B1' }, today), true);
  assert.equal(weeklyCheckDue({ level: 'B1', weeklyDone: today - 6 }, today), false);
  assert.equal(weeklyCheckDue({ level: 'B1', weeklyDone: today - 7 }, today), true);
  assert.equal(weeklyCheckDue({ level: 'A1' }, today), false);
  const review = reviewWith();
  review.words['A1-0'] = { ...emptyRecord(), b: 1, d: today + 1, t: 1 };
  const picked = pickWeeklyCheck({ pool: [...words('A1', 40), ...words('B1', 40)], review, today });
  assert.equal(picked.length, 10);
  assert.ok(picked.every(it => it.id.startsWith('A1') && it.id !== 'A1-0'));
});

test('placement is stable, unique, A2 only, and needs 80 percent', () => {
  const a = pickPlacement({ pool, review: reviewWith(), seed: 7 });
  assert.equal(a.length, PLACEMENT_SIZE);
  assert.equal(new Set(a).size, PLACEMENT_SIZE);
  assert.ok(a.every(id => id.startsWith('A2')));
  assert.deepEqual(a, pickPlacement({ pool, review: reviewWith(), seed: 7 }));
  assert.equal(placementPassed(32, 40), true);
  assert.equal(placementPassed(31, 40), false);
  assert.equal(placementPassed(0, 0), false);
});

test('marking lower levels as known can be undone and never touches word records', () => {
  const review = reviewWith();
  review.words['A2-0'] = { ...emptyRecord(), b: 1, d: today, t: 1 };
  const settings = withBaseline(review.settings, today, 99);
  assert.deepEqual(settings.baseline, { A1: today, A2: today });
  assert.equal(settings.t, 99);
  assert.equal(review.words['A2-0'].b, 1);
  assert.equal(withoutBaseline(settings, 100).baseline, undefined);
});

test('at A2 with a baseline, marked words are not offered as new', () => {
  const review = reviewWith({ level: 'A2', baseline: { A1: today, A2: today } });
  const { items } = buildDailyQueue({ pool, review, today, goal: 10 });
  assert.ok(items.every(it => it.kind !== 'new' || it.id.startsWith('B1')));
});

// Node re-reads TZ when it changes, so the same instant can be checked on both sides of UTC midnight.
function inZone(zone, run) {
  const before = process.env.TZ;
  process.env.TZ = zone;
  try { return run(); } finally { if (before === undefined) delete process.env.TZ; else process.env.TZ = before; }
}

test('the day a word was last seen is the local calendar day, the same count as today', () => {
  // 2026-12-06 07:30 in Taipei is still 2026-12-05 in UTC.
  const morning = Date.UTC(2026, 11, 5, 23, 30);
  inZone('Asia/Taipei', () => {
    const local = dayNumber(new Date(morning));
    assert.equal(local, dayNumber(new Date(2026, 11, 6)));
    assert.equal(lastSeenDay({ t: morning }), local);
    assert.notEqual(lastSeenDay({ t: morning }), Math.floor(morning / DAY));
  });
  // Evening in Los Angeles is already the next day in UTC.
  const evening = Date.UTC(2026, 11, 6, 6, 0);
  inZone('America/Los_Angeles', () => assert.equal(lastSeenDay({ t: evening }), dayNumber(new Date(2026, 11, 5))));
  assert.equal(lastSeenDay({ t: 0 }), 0);
  assert.equal(lastSeenDay(undefined), 0);
});

test('a revisit word rated this morning (before 08:00 in Taipei) still counts as rated today on another device', () => {
  inZone('Asia/Taipei', () => {
    const now = Date.UTC(2026, 11, 5, 23, 30);
    const day = dayNumber(new Date(now));
    const review = emptyReview();
    review.settings.level = 'B1';
    // Rated 29 days ago in the morning: not yet back in the low-level pool, which waits 30 days.
    const t = now - 29 * DAY;
    review.words['A1-0'] = { ...emptyRecord(), b: 5, d: day + 40, t };
    const state = { ...newTodayState(day, 10), items: [{ id: 'A1-0', kind: 'revisit' }] };
    assert.equal(reconcileToday(state, review, day).items.length, 0);
    const { items } = buildDailyQueue({ pool, review, today: day, goal: 400 });
    assert.ok(!items.some(item => item.id === 'A1-0'));
  });
});

test('the daily limit caps new words, and a day with little due is simply shorter', () => {
  assert.equal(DEFAULT_NEW_PER_DAY, 5);
  const none = buildDailyQueue({ pool, review: reviewWith(), today, goal: 15, newLimit: 5 });
  assert.equal(none.items.length, 5);
  assert.ok(none.items.every(it => it.kind !== 'due'));
  const some = reviewWith();
  due(some, 4);
  assert.deepEqual(kinds(buildDailyQueue({ pool, review: some, today, goal: 15, newLimit: 5 }).items).due, 4);
  assert.equal(buildDailyQueue({ pool, review: some, today, goal: 15, newLimit: 5 }).items.length, 9);
  // Plenty due: three places stay open for new words, never more than the limit allows.
  const many = reviewWith();
  due(many, 20);
  assert.deepEqual(kinds(buildDailyQueue({ pool, review: many, today, goal: 15, newLimit: 5 }).items), { due: 12, new: 2, stretch: 1 });
  assert.deepEqual(kinds(buildDailyQueue({ pool, review: many, today, goal: 15, newLimit: 1 }).items), { due: 14, new: 1 });
  assert.deepEqual(kinds(buildDailyQueue({ pool, review: many, today, goal: 15, newLimit: 0 }).items), { due: 15 });
});

test('the limit counts every word that is not due, across the whole day', () => {
  const state = { ...newTodayState(today, 15), items: [
    { id: 'a', kind: 'due' }, { id: 'b', kind: 'new' }, { id: 'b', kind: 'new', repeat: true }, { id: 'c', kind: 'stretch' },
    { id: 'd', kind: 'revisit' }, { id: 'e', kind: 'weekly' }
  ] };
  assert.equal(newWordsToday(state), 3);
});

test('asking for more clears what is due first and only then moves on to new words', () => {
  const review = reviewWith();
  due(review, 8);
  assert.deepEqual(kinds(buildDailyQueue({ pool, review, today, goal: 5, minNew: 0 }).items), { due: 5 });
  const few = reviewWith();
  due(few, 2);
  const { items } = buildDailyQueue({ pool, review: few, today, goal: 5, minNew: 0 });
  assert.equal(items.length, 5);
  assert.deepEqual(items.slice(0, 2).map(it => it.kind), ['due', 'due']);
});

test('words waiting from a mind map take the new-word places first and never crowd out overdue words', () => {
  const review = reviewWith();
  due(review, 20);
  const ids = Array.from({ length: 30 }, (_, i) => `B1-${100 + i}`);
  const queued = queueNewWords(review, ids, new Set(pool.map(w => w.id)), { today }).review;
  const { items } = buildDailyQueue({ pool, review: queued, today, goal: 15, newLimit: 5 });
  // 50 records are "due today" by date, yet this is not a backlog: the 20 real ones keep their 12 places.
  assert.deepEqual(kinds(items), { due: 12, new: 3 });
  assert.ok(items.filter(it => it.kind === 'new').every(it => ids.includes(it.id)));
  assert.ok(items.filter(it => it.kind === 'due').every(it => !ids.includes(it.id)));
  // A lower-level word picked from a map is still a new word to learn, not a "known" revisit.
  const low = queueNewWords(reviewWith(), ['A1-7'], new Set(pool.map(w => w.id)), { today }).review;
  assert.deepEqual(buildDailyQueue({ pool, review: low, today, goal: 15, newLimit: 5 }).items[0], { id: 'A1-7', kind: 'new' });
  assert.equal(getReviewSnapshot(null, queued, today).due, 20);
});

test('a short day is complete at what there was to do, here and on the other device', () => {
  const state = { ...newTodayState(today, 15), items: [{ id: 'a', kind: 'due' }, { id: 'b', kind: 'new' }, { id: 'a', kind: 'due', repeat: true }, { id: 'w', kind: 'weekly' }], pos: 1, done: 1 };
  assert.equal(shortDayGoal(state, 15), 2);
  assert.equal(shortDayGoal(state, 2), 0);
  assert.equal(shortDayGoal(newTodayState(today, 15), 15), 0);
  const review = reviewWith({ dailyGoal: 15 });
  const stored = { day: today, done: 1, goal: 2, short: true };
  assert.deepEqual(getReviewSnapshot(stored, review, today), { goal: 2, done: 1, due: 0, reached: false, started: true, planned: true });
  assert.equal(getReviewSnapshot({ ...stored, done: 2 }, review, today).reached, true);
  // Yesterday's short day says nothing about today.
  assert.equal(getReviewSnapshot({ ...stored, day: today - 1 }, review, today).goal, 15);
  // The lower goal travels with the day's count, so the other device also sees the day as done.
  const there = reviewWith({ dailyGoal: 15 });
  review.settings = withDayDone(review.settings, today, 2, 50, 2);
  const merged = mergeReview(there, review);
  assert.equal(goalToday(merged.settings, today), 2);
  assert.equal(getReviewSnapshot(null, merged, today).reached, true);
  assert.equal(goalToday(merged.settings, today + 1), 15);
  assert.deepEqual(withDayDone(there.settings, today, 3, 60).dayDone, { day: today, done: 3 });
});

test('words waiting from a map keep to the new-word limit, and keep a few places even in a backlog', () => {
  const known = new Set(pool.map(w => w.id));
  const ids = Array.from({ length: 40 }, (_, i) => `B1-${100 + i}`);
  const waiting = queueNewWords(reviewWith(), ids, known, { today }).review;
  assert.deepEqual(kinds(buildDailyQueue({ pool, review: waiting, today, goal: 15, newLimit: 5 }).items), { new: 5 });
  // 31 due is a backlog at goal 15: no new words, except three the learner picked.
  const behind = reviewWith();
  due(behind, 31);
  const picked = queueNewWords(behind, ids, known, { today }).review;
  const { items } = buildDailyQueue({ pool, review: picked, today, goal: 15, newLimit: 5 });
  assert.deepEqual(kinds(items), { due: 12, new: 3 });
  assert.ok(items.filter(it => it.kind === 'new').every(it => ids.includes(it.id)));
  assert.deepEqual(kinds(buildDailyQueue({ pool, review: picked, today, goal: 15, newLimit: 0 }).items), { due: 15 });
  // Asking for more clears what is due first.
  assert.deepEqual(kinds(buildDailyQueue({ pool, review: picked, today, goal: 5, minNew: 0 }).items), { due: 5 });
  assert.deepEqual(kinds(buildDailyQueue({ pool, review: behind, today, goal: 15, newLimit: 5 }).items), { due: 15 });
});

// The steps ReviewApp takes when the page opens (startSession) and when a card is rated, with the pure functions.
function openReview(stored, review, { perDay = 5, goalSet = 15 } = {}) {
  let state = reconcileToday(stored || newTodayState(today, goalSet), review, today);
  const plan = planToday(state, review.settings, today);
  if (plan.needed > 0) {
    const { items } = buildDailyQueue({
      pool, review, today, goal: plan.needed, exclude: new Set(state.items.map(it => it.id)), newLimit: Math.max(0, perDay - newWordsToday(state))
    });
    state = { ...state, items: [...state.items, ...items] };
  }
  const short = plan.settled ? (plan.short ? plan.goal : 0) : shortDayGoal(state, goalSet);
  return { ...state, goal: short || goalSet, short: !!short };
}
function rateNext(state, review, rating = RATINGS.KNOW) {
  const item = currentItem(state);
  const next = advanceToday(state, rating);
  if (!item.repeat) {
    review.words[item.id] = rateQueueItem(item, review.words[item.id], rating, { today, now: today * DAY });
    if (next.done !== state.done) review.settings = withDayDone(review.settings, today, next.done, today * DAY + next.done, state.short ? state.goal : 0);
  }
  return next;
}
const more = (state, review) => ({ ...state, items: [...state.items, ...buildDailyQueue({ pool, review, today, goal: 5, exclude: new Set(state.items.map(it => it.id)), minNew: 0 }).items] });
const copy = review => ({ words: { ...review.words }, stars: {}, settings: { ...review.settings } });

test('a short day that was finished stays finished after more words and a reload', () => {
  const review = reviewWith({ dailyGoal: 15 });
  due(review, 2);
  let state = openReview(null, review);
  assert.equal(state.goal, 7);
  assert.equal(state.short, true);
  while (currentItem(state)) state = rateNext(state, review);
  assert.deepEqual(review.settings.dayDone, { day: today, done: 7, goal: 7 });
  state = more(state, review);
  state = rateNext(rateNext(state, review), review);
  // Reloading, or coming back from settings, plans the day again.
  state = openReview(state, review);
  assert.equal(state.goal, 7);
  assert.equal(remainingToday(state), 3);
  state = rateNext(state, review);
  assert.deepEqual(review.settings.dayDone, { day: today, done: 10, goal: 7 });
  assert.equal(getReviewSnapshot(state, review, today).reached, true);
});

test('words that come due after a finished short day wait for "more" instead of reopening the day', () => {
  const review = reviewWith({ dailyGoal: 15 });
  let state = openReview(null, review, { perDay: 3 });
  while (currentItem(state)) state = rateNext(state, review);
  assert.equal(review.settings.dayDone.goal, 3);
  due(review, 10, 'B1', 1);
  state = openReview(state, review, { perDay: 3 });
  assert.equal(state.goal, 3);
  assert.equal(currentItem(state), null);
  assert.equal(getReviewSnapshot(state, review, today).reached, true);
  assert.deepEqual(kinds(more(state, review).items.slice(state.pos)), { due: 5 });
});

test('a second device does not reopen a day finished elsewhere or hand out more new words', () => {
  const review = reviewWith({ dailyGoal: 15 });
  due(review, 2);
  let state = openReview(null, review);
  while (currentItem(state)) state = rateNext(state, review);
  const other = openReview(null, mergeReview(reviewWith({ dailyGoal: 15 }), copy(review)));
  assert.equal(currentItem(other), null);
  assert.equal(other.goal, 7);
  assert.equal(other.done, 7);
  assert.equal(newWordsToday(other), 0);
});

test('an unfinished day still fills up when cards left the queue, second looks or not', () => {
  const review = reviewWith({ dailyGoal: 15 });
  due(review, 25);
  let state = openReview(null, review);
  assert.equal(state.short, false);
  state = rateNext(rateNext(state, review, RATINGS.DONT_KNOW), review, RATINGS.DONT_KNOW);
  for (let i = 0; i < 3; i++) state = rateNext(state, review);
  // Two words still ahead were practised in lesson 1 and are no longer due.
  for (const item of state.items.slice(state.pos).filter(it => it.kind === 'due' && !it.repeat).slice(0, 2)) review.words[item.id] = { ...review.words[item.id], d: today + 8 };
  state = openReview(state, review);
  assert.equal(state.done + remainingToday(state), 15);
  assert.equal(state.short, false);
  assert.equal(state.goal, 15);
});

test('planToday: nothing done is never settled, and a full goal met needs nothing more', () => {
  const settings = { dailyGoal: 15 };
  assert.deepEqual(planToday(newTodayState(today, 15), settings, today), { goal: 15, short: false, needed: 15, settled: false });
  assert.deepEqual(planToday({ ...newTodayState(today, 15), done: 15 }, settings, today), { goal: 15, short: false, needed: 0, settled: true });
  // Yesterday's short goal does not settle today.
  const old = withDayDone(settings, today - 1, 4, 1, 4);
  assert.equal(planToday({ ...newTodayState(today, 15), done: 4 }, old, today).settled, false);
  assert.deepEqual(withDayDone(old, today, 1, 2).dayDone, { day: today, done: 1 });
  assert.equal(planToday({ ...newTodayState(today, 15), done: 2 }, {}, today).needed, 13);
});

test('before today\'s queue exists the home page only knows an upper limit', () => {
  const review = reviewWith({ dailyGoal: 15 });
  assert.equal(getReviewSnapshot(null, review, today).planned, false);
  assert.equal(getReviewSnapshot({ ...newTodayState(today - 1, 15), done: 3 }, review, today).planned, false);
  assert.equal(getReviewSnapshot(newTodayState(today, 15), review, today).planned, true);
  // Another device already started today.
  review.settings = withDayDone(review.settings, today, 2, 1, 6);
  assert.equal(getReviewSnapshot(null, review, today).planned, true);
});

/* ---------- First look at a new word, and second looks (German review) ---------- */

const queueOf = (...items) => ({ ...newTodayState(today, items.length), items: items.map(([id, kind, more]) => ({ id, kind, ...more })) });
const ids = state => state.items.slice(state.pos).map(item => item.id);
// Everything that counts words, as the pages read it.
const counts = state => ({
  new: newWordsToday(state), left: remainingToday(state), done: state.done, short: shortDayGoal(state, 15),
  needed: planToday(state, { dailyGoal: 15 }, today).needed, home: getReviewSnapshot(state, emptyReview(), today).done
});

test('only words never learned here are shown before they are asked', () => {
  const asked = ['new', 'stretch', 'revisit', 'due', 'weekly'].filter(kind => needsIntro({ id: 'a', kind }));
  assert.deepEqual(asked, ['new', 'stretch']);
  assert.equal(needsIntro({ id: 'a', kind: 'new', met: true }), false);
  assert.equal(needsIntro({ id: 'a', kind: 'new', repeat: 1 }), false);
  assert.equal(needsIntro(null), false);
});

test('a word just shown is asked after three other cards, or at the end when fewer are left', () => {
  const state = introduceToday(queueOf(['n', 'new'], ['a', 'due'], ['b', 'due'], ['c', 'due'], ['d', 'due']));
  assert.deepEqual(ids(state), ['a', 'b', 'c', 'n', 'd']);
  assert.equal(needsIntro(state.items[3]), false);
  assert.deepEqual(ids(introduceToday(queueOf(['n', 'new'], ['a', 'due']))), ['a', 'n']);
  assert.deepEqual(ids(introduceToday(queueOf(['n', 'new']))), ['n'], 'the only card left is asked right away');
  const due = queueOf(['a', 'due']);
  assert.equal(introduceToday(due), due, 'anything else is left alone');
});

test('one new word counts as one word through its first look, its question and both second looks', () => {
  let state = queueOf(['n', 'new'], ['a', 'due'], ['s', 'stretch']);
  const before = counts(state);
  assert.deepEqual({ new: before.new, left: before.left, done: before.done }, { new: 2, left: 3, done: 0 });
  const play = rating => { state = needsIntro(currentItem(state)) ? introduceToday(state) : advanceToday(state, rating, RETRIES); return currentItem(state)?.id; };
  play(); // n is shown
  assert.deepEqual(counts(state), before);
  play(RATINGS.KNOW); // a
  play(); // s is shown
  assert.equal(currentItem(state).id, 'n');
  assert.deepEqual({ ...counts(state), home: 1, done: 1 }, { ...before, left: 2, home: 1, done: 1 });
  play(RATINGS.DONT_KNOW); // n asked and missed: done, whatever follows
  assert.equal(counts(state).done, 2);
  play(RATINGS.KNOW); // s
  const after = counts(state);
  assert.deepEqual({ new: after.new, left: after.left, done: after.done, short: after.short }, { new: 2, left: 0, done: 3, short: 3 });
  play(RATINGS.DONT_KNOW);
  play(RATINGS.DONT_KNOW);
  assert.equal(currentItem(state), null, 'no third second look');
  assert.deepEqual(counts(state), after);
  assert.equal(state.items.filter(item => item.id === 'n' && !item.repeat).length, 1);
});

test('a missed word comes back three cards later, twice at most, and not after a right answer', () => {
  const others = Array.from({ length: 9 }, (_, i) => [`x${i}`, 'due']);
  const seen = answers => {
    let state = queueOf(['m', 'due'], ...others);
    const at = [];
    for (let i = 0; currentItem(state); i++) {
      const item = currentItem(state);
      if (item.id === 'm') at.push(i);
      state = advanceToday(state, item.id === 'm' ? answers[at.length - 1] : RATINGS.KNOW, { ...RETRIES, box: 4 });
    }
    assert.equal(state.done, 10);
    return at;
  };
  const { KNOW, UNSURE, DONT_KNOW } = RATINGS;
  assert.deepEqual(seen([DONT_KNOW, DONT_KNOW, DONT_KNOW]), [0, 4, 8]);
  assert.deepEqual(seen([DONT_KNOW, KNOW]), [0, 4]);
  assert.deepEqual(seen([DONT_KNOW, UNSURE]), [0, 4]);
  assert.deepEqual(seen([UNSURE]), [0]);
});

test('a second look keeps the box the word had before the miss, so its options stay the same', () => {
  const state = advanceToday(queueOf(['m', 'due']), RATINGS.DONT_KNOW, { ...RETRIES, box: 4 });
  assert.equal(boxOf(currentItem(state), { ...emptyRecord(), b: 1 }), 4);
  assert.equal(boxOf({ id: 'm', kind: 'due' }, { ...emptyRecord(), b: 2 }), 2);
  assert.deepEqual(['new', 'revisit', 'weekly'].map(kind => boxOf({ id: 'm', kind })), [0, 3, 5]);
});

test('without options a missed word returns once at the end, as the English review has it', () => {
  let state = advanceToday(queueOf(['m', 'due'], ['a', 'due'], ['b', 'due'], ['c', 'due'], ['d', 'due']), RATINGS.DONT_KNOW);
  assert.deepEqual(state.items.at(-1), { id: 'm', kind: 'due', repeat: true });
  while (currentItem(state)) state = advanceToday(state, RATINGS.DONT_KNOW);
  assert.deepEqual(state.items.filter(item => item.id === 'm').length, 2);
});

test('a queue stored by the version before goes on: old second looks count as the first, new words are shown first', () => {
  let state = queueOf(['r', 'due', { repeat: true }], ['n', 'new']);
  assert.equal(remainingToday(state), 1);
  state = advanceToday(state, RATINGS.DONT_KNOW, RETRIES);
  assert.equal(state.items.at(-1).repeat, 2);
  assert.equal(state.done, 0);
  assert.equal(needsIntro(currentItem(state)), true);
  state = advanceToday(introduceToday(state), RATINGS.DONT_KNOW, RETRIES);
  assert.equal(state.items.filter(item => item.id === 'r').length, 2, 'two looks in all');
});

test('a word shown here and then learned on another device leaves the queue and is not counted twice', () => {
  const shown = introduceToday(queueOf(['n', 'new'], ['a', 'due'], ['b', 'due']));
  const review = emptyReview();
  review.words.n = { ...emptyRecord(), b: 1, d: today + 1, r: 1, t: 1 };
  review.settings = withDayDone(review.settings, today, 1, 1);
  const state = reconcileToday(shown, review, today);
  assert.deepEqual(ids(state), ['a', 'b']);
  assert.equal(state.done, 1);
  assert.equal(state.done + remainingToday(state), 3);
});

// Plays a queue to its end and gives the number of other cards between a word's first look and its question.
function gaps(items, rating = () => RATINGS.KNOW) {
  let state = meetInTime({ ...newTodayState(today, items.length), items });
  const met = new Map();
  const found = [];
  for (let at = 0; currentItem(state); at++) {
    assert.ok(at < 100);
    const item = currentItem(state);
    if (needsIntro(item)) { met.set(item.id, at); state = introduceToday(state); continue; }
    if (met.has(item.id) && !item.repeat) found.push(at - met.get(item.id) - 1);
    state = advanceToday(state, rating(item), RETRIES);
  }
  assert.equal(state.done, items.length);
  return found;
}

test('every new word has three other cards between its first look and its question, wherever it stands', () => {
  const old = count => Array.from({ length: count }, (_, i) => ({ id: `d${i}`, kind: 'due' }));
  const fresh = count => Array.from({ length: count }, (_, i) => ({ id: `n${i}`, kind: 'new' }));
  for (const [due, count] of [[14, 1], [10, 5], [0, 5], [3, 1], [12, 3], [1, 4]]) {
    const found = gaps([...old(due), ...fresh(count)]);
    assert.equal(found.length, count);
    assert.ok(found.every(gap => gap >= 3), `${due} due, ${count} new: ${found}`);
    assert.equal(gaps([...old(due), ...fresh(count)], item => (item.repeat ? RATINGS.KNOW : RATINGS.DONT_KNOW)).length, count, 'all missed once');
  }
  assert.deepEqual(gaps(fresh(1)), [0], 'one word alone cannot be kept apart');
  // Nothing moves while enough cards are left, or once every word has been met.
  const early = { ...newTodayState(today, 5), items: [...old(4), ...fresh(1)] };
  assert.equal(meetInTime(early), early);
  const met = { ...newTodayState(today, 2), items: [...old(1), { ...fresh(1)[0], met: true }] };
  assert.equal(meetInTime(met), met);
});

test('the English review keeps its order: no card moves ahead without the options of the German one', () => {
  const state = { ...newTodayState(today, 3), items: [{ id: 'a', kind: 'due' }, { id: 'b', kind: 'due' }, { id: 'c', kind: 'new' }] };
  assert.deepEqual(advanceToday(state, RATINGS.KNOW).items, state.items);
  assert.equal(advanceToday(state, RATINGS.KNOW, RETRIES).items[1].id, 'c');
});

test('the result of the weekly check counts each word once, second looks not at all', () => {
  assert.equal(weeklyResult(newTodayState(today, 5)), null);
  assert.equal(weeklyResult(null), null);
  let state = { ...newTodayState(today, 1), items: [{ id: 'd', kind: 'due' }, ...['a', 'b', 'c'].map(id => ({ id, kind: 'weekly' }))] };
  state = advanceToday(state, RATINGS.DONT_KNOW, RETRIES); // a due word missed on the way
  state = advanceToday(state, RATINGS.DONT_KNOW, RETRIES);
  assert.deepEqual(weeklyResult(state), { total: 3, answered: 1, right: 0 });
  while (currentItem(state)) state = advanceToday(state, currentItem(state).id === 'a' ? RATINGS.DONT_KNOW : RATINGS.KNOW, RETRIES);
  assert.deepEqual(weeklyResult(state), { total: 3, answered: 3, right: 2 });
});

test('a word waiting from a map stays in the queue whatever day it was added for', () => {
  const { review } = queueNewWords(reviewWith(), ['B1-0'], new Set(['B1-0']), { today: today + 1 }); // added on a device that is a day ahead
  const { items } = buildDailyQueue({ pool, review, today, goal: 5 });
  const state = { ...newTodayState(today, 5), items };
  assert.equal(items[0].id, 'B1-0');
  assert.equal(reconcileToday(state, review, today), state);
  review.words['B1-0'] = rateQueueItem(items[0], review.words['B1-0'], RATINGS.KNOW, { today });
  assert.ok(!reconcileToday(state, review, today).items.some(item => item.id === 'B1-0'), 'rated elsewhere it goes');
});

test('the weekly check leaves out what was rated today', () => {
  const review = reviewWith();
  const t = Date.now();
  const now = dayNumber(new Date(t));
  const small = [{ id: 'a', level: 'A2' }, { id: 'b', level: 'A2' }];
  review.words.a = { ...emptyRecord(), b: 5, d: now + 30, r: 5, t };
  review.words.b = { ...emptyRecord(), b: 5, d: now + 30, r: 5, t: t - 3 * DAY };
  assert.deepEqual(pickWeeklyCheck({ pool: small, review, today: now }).map(item => item.id), ['b']);
});
