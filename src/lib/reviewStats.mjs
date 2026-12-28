// How due words were answered, per box. The review record cannot tell how often a word is still known when it
// comes due, and without that the intervals cannot be tuned. Kept on this device only; never synced.
import { RATINGS } from './reviewStore.mjs';

export const STATS_KEY = 'gw-review-stats-v1';
const FIELD = { [RATINGS.KNOW]: 'know', [RATINGS.UNSURE]: 'unsure', [RATINGS.DONT_KNOW]: 'miss' };

// `box` is the word's box before the rating. Returns new stats; anything unreadable starts over.
export function tallyOutcome(stats, box, rating, today) {
  const field = FIELD[rating];
  const valid = stats && typeof stats === 'object' && stats.v === 1 && stats.boxes && typeof stats.boxes === 'object';
  const base = valid ? stats : { v: 1, since: today, boxes: {} };
  if (!field || !Number.isInteger(box) || box < 0) return base;
  const old = base.boxes[box] || {};
  const row = { know: old.know || 0, unsure: old.unsure || 0, miss: old.miss || 0 };
  row[field] += 1;
  return { ...base, boxes: { ...base.boxes, [box]: row } };
}
