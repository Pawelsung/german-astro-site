// Which words the learner took for which other ones in the daily review and in lesson 1, so the same pairs can be asked against each
// other again. Kept on this device only and never synced, like the review statistics (reviewStats.mjs): it helps to
// pick options and holds no progress. Pure functions.
import { dayNumber } from './reviewStore.mjs';

export const CONFUSIONS_KEY = 'gw-confusions-v1';
export const MAX_PAIRS = 500;

const isPair = pair => Array.isArray(pair) && typeof pair[0] === 'string' && typeof pair[1] === 'string' && pair.slice(2, 5).length === 3 && pair.slice(2, 5).every(Number.isFinite);
// Each pair is [word asked, word picked, times, time of the last one, day of the first one].
const pairsOf = stored => (stored?.v === 1 && Array.isArray(stored.pairs) ? stored.pairs.filter(isPair) : []);

// Returns the new record; anything unreadable starts over. The pairs not seen for longest make room.
export function noteConfusion(stored, asked, picked, now = Date.now()) {
  const pairs = pairsOf(stored);
  const old = pairs.find(pair => pair[0] === asked && pair[1] === picked);
  const next = [asked, picked, (old?.[2] || 0) + 1, now, old ? old[4] : dayNumber(new Date(now))];
  return { v: 1, pairs: [next, ...pairs.filter(pair => pair !== old)].sort((a, b) => b[3] - a[3]).slice(0, MAX_PAIRS) };
}

// The words this one was mixed up with, in either direction, the most recently discovered first. Pairs first seen
// today are left out and the order does not depend on the count, so today's options stay as they were first shown.
export function confusedWith(stored, id, today) {
  const first = new Map();
  for (const [asked, picked, , , day] of pairsOf(stored)) {
    const other = asked === id ? picked : picked === id ? asked : null;
    if (other && other !== id && day < today) first.set(other, Math.min(day, first.get(other) ?? Infinity));
  }
  return [...first].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map(([other]) => other);
}
