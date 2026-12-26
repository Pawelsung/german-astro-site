// Today's review for cards the learner saved (savedCards.mjs). The spacing rules and the queue are the German
// review's own (reviewStore.mjs, reviewQueue.mjs); this only fits them to a small, ungraded collection.
// Pure functions: the caller reads and writes storage.
import { DEFAULT_DAILY_GOAL } from './reviewStore.mjs';
import { ALL_KINDS, ofKind } from './savedCards.mjs';
import { advanceToday, buildDailyQueue, currentItem, doneToday, newTodayState, rateQueueItem, reconcileToday, withDayDone } from './reviewQueue.mjs';

// The queue picks new words by level. Saved cards have none, so they all sit at the level it falls back to.
const poolOf = cards => cards.map(card => ({ id: card.id, level: 'B1' }));

// Adds up to `count` cards that are due or new; the same state comes back when there are none.
export function extendToday(state, cards, review, count) {
  const exclude = new Set(state.items.map(item => item.id));
  const { items } = buildDailyQueue({ pool: poolOf(cards), review: { ...review, settings: {} }, today: state.day, goal: count, exclude });
  return items.length ? { ...state, items: [...state.items, ...items] } : state;
}

// Today's queue: what this device already had, without cards deleted in LangLoop or rated elsewhere, topped up to the goal.
// With a type filter only that type is queued. The second look at a missed card of another type waits in `aside`
// until the filter is off; other cards need no place kept, because they are still due.
export function planToday({ cards, review, stored, today, kind = ALL_KINDS }) {
  const goal = review.settings.dailyGoal || DEFAULT_DAILY_GOAL;
  const known = new Set(cards.map(card => card.id));
  const pool = ofKind(cards, kind);
  const wanted = new Set(pool.map(card => card.id));
  const saved = stored?.day === today && Array.isArray(stored.items) ? stored : newTodayState(today, goal);
  const { aside = [], ...queue } = reconcileToday({ ...saved, goal }, review, today);
  const ahead = [...queue.items.slice(queue.pos), ...aside].filter(item => known.has(item.id));
  const state = {
    ...queue,
    items: [...queue.items.slice(0, queue.pos), ...ahead.filter(item => wanted.has(item.id))],
    aside: ahead.filter(item => item.repeat && !wanted.has(item.id))
  };
  const needed = goal - state.done - remaining(state);
  return needed > 0 ? extendToday(state, pool, review, needed) : state;
}

// Cards still to do; the second look at a missed card is not counted.
export const remaining = state => state.items.slice(state.pos).filter(item => !item.repeat).length;

export const canExtend = (state, cards, review) => extendToday(state, cards, review, 1) !== state;

// Rates the current card. `today` is read again by the caller: past midnight the rating counts for the new day,
// and the state comes back null so the caller plans that day afresh.
export function rateCurrent({ state, review, rating, today, now = Date.now() }) {
  const item = currentItem(state);
  if (!item) return { state, review };
  const sameDay = state.day === today;
  const next = sameDay ? advanceToday(state, rating) : null;
  if (item.repeat) return { state: next, review };
  const words = { ...review.words, [item.id]: rateQueueItem(item, review.words[item.id], rating, { today, now }) };
  const done = sameDay ? next.done : doneToday(review.settings, today) + 1;
  return { state: next, review: { ...review, words, settings: withDayDone(review.settings, today, done, now) } };
}

// Days until the next card is due, or null when nothing is waiting.
export function daysUntilNext(cards, review, today) {
  const days = cards.map(card => review.words[card.id]?.d).filter(day => day > today);
  return days.length ? Math.min(...days) - today : null;
}

export const nextDueText = days => (days === null ? '' : days === 1 ? '下一張明天到期。' : `下一張 ${days} 天後到期。`);

// cards: how many there are to review with this filter on. done counts every type, because the daily goal is one number.
export function todaySnapshot({ cards, review, stored, today, kind = ALL_KINDS }) {
  const pool = ofKind(cards, kind);
  const state = planToday({ cards, review, stored, today, kind });
  const left = remaining(state);
  return {
    cards: pool.length,
    done: state.done,
    left,
    again: state.items.length - state.pos - left,
    total: state.done + left,
    more: left > 0 || canExtend(state, pool, review),
    nextIn: daysUntilNext(pool, review, today)
  };
}
