// Picks what to study today. Pure functions; `pool` is [{ id, level }] from the lexicon index.
import { DEFAULT_DAILY_GOAL, RATINGS, dayNumber, emptyRecord, hashText, isWaiting, rateWord } from './reviewStore.mjs';

export const TODAY_KEY = 'gw-review-today-v1';
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
export const EXTRA_BATCH = 5;
export const WEEKLY_CHECK_SIZE = 10;
export const PLACEMENT_SIZE = 40;
const MIN_NEW_SLOTS = 3;
// Few new words a day leaves the effort for keeping the old ones; a day with little due simply ends early.
export const DEFAULT_NEW_PER_DAY = 5;
const RETURN_AFTER_DAYS = 30;
// Ten places: seven at the learner's level, two one level up, one from the levels below.
const SLOT_PATTERN = ['main', 'main', 'stretch', 'main', 'main', 'main', 'low', 'main', 'stretch', 'main'];
const KIND_OF_SLOT = { waiting: 'new', main: 'new', stretch: 'stretch', low: 'revisit' };

const dailyOrder = (day, id) => hashText(`${day}:${id}`);
// The local calendar day of the last rating, counted like `today` (dayNumber). Dividing the timestamp by a day
// gave the UTC day, which in Taiwan is the day before for anything rated before 08:00.
export const lastSeenDay = record => (record?.t ? dayNumber(new Date(record.t)) : 0);

function candidates({ pool, review, today, exclude }) {
  const level = review.settings.level || 'B1';
  const rank = LEVELS.indexOf(level);
  const next = LEVELS[rank + 1];
  const baseline = review.settings.baseline || {};
  const groups = { due: [], waiting: [], main: [], stretch: [], low: [] };
  for (const word of pool) {
    if (exclude.has(word.id)) continue;
    const record = review.words[word.id];
    // Words added from a mind map wait as new words; counted as due they would push truly overdue words back.
    if (isWaiting(record)) { groups.waiting.push(word.id); continue; }
    if (record && record.d <= today) { groups.due.push(word.id); continue; }
    const wordRank = LEVELS.indexOf(word.level);
    if (wordRank < rank) {
      if (!record || (record.b >= 4 && today - lastSeenDay(record) >= RETURN_AFTER_DAYS)) groups.low.push(word.id);
    } else if (!record && word.level === level && !baseline[word.level]) groups.main.push(word.id);
    else if (!record && word.level === next) groups.stretch.push(word.id);
  }
  const byDay = (a, b) => dailyOrder(today, a) - dailyOrder(today, b) || (a < b ? -1 : 1);
  groups.waiting.sort(byDay);
  groups.main.sort(byDay);
  groups.stretch.sort(byDay);
  groups.low.sort(byDay);
  // Weakest first, then longest overdue, so a backlog clears from the words most at risk.
  groups.due.sort((a, b) => {
    const ra = review.words[a];
    const rb = review.words[b];
    return ra.b - rb.b || ra.d - rb.d || byDay(a, b);
  });
  return groups;
}

// `newLimit` caps the words that are not due (new, one level up, lower-level revisits); words the learner picked
// from a mind map take those places first. `minNew` is how many places stay open for them when plenty is due.
export function buildDailyQueue({ pool, review, today, goal, exclude = new Set(), slot = 0, newLimit = Infinity, minNew = MIN_NEW_SLOTS }) {
  const groups = candidates({ pool, review, today, exclude });
  const backlog = groups.due.length > goal * 2;
  const reserved = Math.max(0, Math.min(minNew, newLimit));
  // A backlog pauses new words, except the ones the learner picked: those keep the reserved places, or a word
  // added from a mind map would not show up until the backlog is gone.
  const picked = backlog ? Math.min(groups.waiting.length, reserved, goal - 1) : 0;
  const dueLimit = backlog ? goal - picked : Math.max(1, goal - reserved);
  const items = groups.due.splice(0, dueLimit).map(id => ({ id, kind: 'due' }));
  for (let i = 0; i < picked; i++) items.push({ id: groups.waiting.shift(), kind: 'new' });

  let cursor = slot;
  let added = 0;
  if (!backlog) {
    while (items.length < goal && added < newLimit) {
      if (groups.waiting.length) { items.push({ id: groups.waiting.shift(), kind: 'new' }); added++; continue; }
      const wanted = SLOT_PATTERN[cursor % SLOT_PATTERN.length];
      // When a group runs out its place passes on, so the long-run mix stays as close as the words allow.
      const source = [wanted, 'main', 'stretch', 'low'].find(name => groups[name].length);
      if (!source) break;
      items.push({ id: groups[source].shift(), kind: KIND_OF_SLOT[source] });
      cursor++;
      added++;
    }
  }
  while (items.length < goal && groups.due.length) items.push({ id: groups.due.shift(), kind: 'due' });
  return { items, slot: cursor % SLOT_PATTERN.length };
}

// How many of today's places for new words this queue has already used.
export const newWordsToday = state => state.items.filter(item => item.kind !== 'due' && item.kind !== 'weekly' && !item.repeat).length;

// Words that were never reviewed here but come back as known do not start at the bottom.
// A lower-level word in the daily queue starts in the middle: one "會了" is not enough proof to put it away for two
// months, so it reaches the top box only after being recalled at 16 and 35 days.
// The weekly check keeps its high start: ten such words a week starting in the middle would take over half of the
// places for due words (simulated 2026-12-24), and a miss there still sends the word back to box 1.
const START_BOX = { revisit: 3, weekly: 5 };
// The box a word counts as for its question: the one it had before it was answered today (kept in `item.box` for the
// second looks, because a miss has already put the record back to box 1).
export const boxOf = (item, record) => item.box ?? record?.b ?? START_BOX[item.kind] ?? 0;
export function rateQueueItem(item, record, rating, options) {
  const start = START_BOX[item.kind];
  return rateWord(item.id, record || (start ? { ...emptyRecord(), b: start } : undefined), rating, options);
}

export const newTodayState = (today, goal) => ({ day: today, goal, items: [], pos: 0, done: 0 });
export const currentItem = state => state.items[state.pos] || null;

// How the German review brings words back within the same sitting: three other cards in between, at most two more looks.
export const RETRY_GAP = 3;
export const RETRIES = { gap: RETRY_GAP, looks: 2 };

// A missed word comes back in the same sitting; those further looks change no record and do not count.
// By default once, at the end of the queue (the English review); `gap` cards later and up to `looks` times when given.
// `item.repeat` is the number of the look; `true`, as stored by earlier versions, is the first.
export function advanceToday(state, rating, { gap = Infinity, looks = 1, box } = {}) {
  const item = currentItem(state);
  if (!item) return state;
  const items = [...state.items];
  const seen = Number(item.repeat || 0);
  if (rating === RATINGS.DONT_KNOW && seen < looks) {
    const again = { ...item, repeat: looks === 1 ? true : seen + 1, ...(box === undefined ? {} : { box }) };
    items.splice(Math.min(state.pos + 1 + gap, items.length), 0, again);
  }
  const counts = !item.repeat && item.kind !== 'weekly';
  const next = { ...state, items, pos: state.pos + 1, done: state.done + (counts ? 1 : 0) };
  return Number.isFinite(gap) ? meetInTime(next) : next;
}

// A word never learned here is shown with its meaning before it is asked. Being shown is not a card of its own in the
// queue: the word's one entry moves back and is marked as met, so every count sees each new word exactly once.
// Queues stored before this existed have no marks, and their new words are simply shown first as well.
export const needsIntro = item => !!item && (item.kind === 'new' || item.kind === 'stretch') && !item.met && !item.repeat;
export function introduceToday(state) {
  const item = currentItem(state);
  if (!needsIntro(item)) return state;
  const items = state.items.filter((_, index) => index !== state.pos);
  items.splice(Math.min(state.pos + RETRY_GAP, items.length), 0, { ...item, met: true });
  return meetInTime({ ...state, items });
}
// The last new word of the queue would be asked right after its first look, when copying it down proves nothing.
// So once only RETRY_GAP other cards are left, the words not met yet are shown first, ahead of those cards.
export function meetInTime(state) {
  const ahead = state.items.slice(state.pos);
  const at = ahead.findIndex(needsIntro);
  if (at < 1 || ahead.length - 1 > RETRY_GAP) return state;
  return { ...state, items: [...state.items.slice(0, state.pos), ahead[at], ...ahead.filter((_, index) => index !== at)] };
}

// The queue itself belongs to one device; today's count travels with the review record.
export const doneToday = (settings, today) => (settings.dayDone?.day === today ? settings.dayDone.done : 0);
// `goal` is kept only on a day that ran out of words before the set goal (see shortDayGoal).
export const withDayDone = (settings, today, done, now, goal) =>
  ({ ...settings, dayDone: goal ? { day: today, done, goal } : { day: today, done }, t: now });
// The goal that counts today: the set one, or a lower one when today had fewer words to give.
export function goalToday(settings, today) {
  const short = settings.dayDone?.day === today ? settings.dayDone.goal : 0;
  return short > 0 ? Math.min(settings.dailyGoal, short) : settings.dailyGoal;
}
// With few words due and the new-word limit used up, the day is complete at what there was to do.
// Returns that lower goal, or 0 when the queue fills the set goal (or holds nothing at all).
export function shortDayGoal(state, goal) {
  const available = state.done + remainingToday(state);
  return available > 0 && available < goal ? available : 0;
}
// Cards still ahead that count towards the day: not second looks, not the weekly check.
export const remainingToday = state => state.items.slice(state.pos).filter(item => !item.repeat && item.kind !== 'weekly').length;

// What opening the review should do with today's queue: how many words to add and which goal applies.
// Once the day's goal is met it stays met: words asked for afterwards, words that came due later in the day, and
// a second device opening the review do not reopen a finished day or hand out another round of new words.
export function planToday(state, settings, today) {
  const goal = settings.dailyGoal || DEFAULT_DAILY_GOAL;
  const met = Math.min(goal, goalToday({ ...settings, dailyGoal: goal }, today));
  if (state.done > 0 && state.done >= met) return { goal: met, short: met < goal, needed: 0, settled: true };
  return { goal, short: false, needed: Math.max(0, goal - state.done - remainingToday(state)), settled: false };
}

function ratedElsewhere(item, record, today) {
  // A word waiting from a mind map was never rated, whatever its day: added in Taipei in the morning, it is from
  // tomorrow for a device in Germany.
  if (!record || isWaiting(record) || item.repeat || item.kind === 'weekly') return false;
  // A revisit word is scheduled far ahead before it is shown, so only a recent rating counts.
  return item.kind === 'revisit' ? today - lastSeenDay(record) < RETURN_AFTER_DAYS : record.d > today;
}

// Brings this device's queue in line after words were rated on another one.
export function reconcileToday(state, review, today) {
  const ahead = state.items.slice(state.pos);
  const kept = ahead.filter(item => !ratedElsewhere(item, review.words[item.id], today));
  const done = Math.max(state.done, doneToday(review.settings, today));
  if (kept.length === ahead.length && done === state.done) return state;
  return { ...state, items: [...state.items.slice(0, state.pos), ...kept], done };
}

export function getReviewSnapshot(stored, review, today) {
  const done = Math.max(stored?.day === today ? stored.done : 0, doneToday(review.settings, today));
  const set = goalToday(review.settings, today);
  // This device's queue may already know that today is a short day, before the first rating has recorded it.
  const goal = stored?.day === today && stored.short && stored.goal > 0 ? Math.min(set, stored.goal) : set;
  const due = Object.values(review.words).filter(record => record.d <= today && !isWaiting(record)).length;
  // Until today's queue has been built somewhere the goal is only an upper limit: with little due and the new-word
  // limit, the day may turn out shorter.
  const planned = stored?.day === today || review.settings.dayDone?.day === today;
  return { goal, done, due, reached: done >= goal, started: done > 0, planned };
}

export function weeklyCheckDue(settings, today) {
  if (!settings.level || settings.level === 'A1') return false;
  return settings.weeklyDone === undefined || today - settings.weeklyDone >= 7;
}

export function pickWeeklyCheck({ pool, review, today, exclude = new Set(), size = WEEKLY_CHECK_SIZE }) {
  const rank = LEVELS.indexOf(review.settings.level || 'B1');
  return pool
    .filter(word => LEVELS.indexOf(word.level) < rank && !exclude.has(word.id))
    .filter(word => { const r = review.words[word.id]; return !r || (r.b >= 4 && r.d > today && lastSeenDay(r) !== today); })
    .sort((a, b) => dailyOrder(today, a.id) - dailyOrder(today, b.id) || (a.id < b.id ? -1 : 1))
    .slice(0, size)
    .map(word => ({ id: word.id, kind: 'weekly' }));
}

// How today's weekly check went so far: a word missed in it has a second look in the queue. Null when there was none.
export function weeklyResult(state) {
  const weekly = (state?.items || []).filter(item => item.kind === 'weekly');
  const total = weekly.filter(item => !item.repeat).length;
  if (!total) return null;
  const answered = state.items.slice(0, state.pos).filter(item => item.kind === 'weekly' && !item.repeat).length;
  return { total, answered, right: answered - weekly.filter(item => Number(item.repeat) === 1).length };
}

// Stable for a given seed, so reloading mid-check shows the same words.
export function pickPlacement({ pool, review, seed, size = PLACEMENT_SIZE }) {
  return pool
    .filter(word => word.level === 'A2' && !review.words[word.id])
    .map(word => word.id)
    .sort((a, b) => dailyOrder(seed, a) - dailyOrder(seed, b) || (a < b ? -1 : 1))
    .slice(0, size);
}

export const placementPassed = (known, total) => total > 0 && known >= Math.ceil(total * 0.8);

export const withBaseline = (settings, today, now) => ({ ...settings, baseline: { A1: today, A2: today }, placedAt: today, t: now });
export function withoutBaseline(settings, now) {
  const { baseline, ...rest } = settings;
  return { ...rest, t: now };
}
