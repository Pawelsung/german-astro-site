// The English side's own storage. Its record has the same format as the German one but lives under its own
// keys, and nothing here reads or writes a German key.
import { readJSON, writeJSON } from './progressStorage.ts';
import { dayNumber, decodeReview, encodeReview, mergeReview } from './reviewStore.mjs';
import { todaySnapshot } from './savedReview.mjs';

export const EN_REVIEW_KEY = 'gw-en-review-v1';
export const EN_TODAY_KEY = 'gw-en-review-today-v1';

// The first version was tried out with made-up cards (ids sample-…) on the development server. Anything rated
// then is dropped here, together with that day's count, so it can never be synced as if it were real.
const isSample = id => String(id).startsWith('sample-');

export function readEnglishReview() {
  const review = decodeReview(readJSON(EN_REVIEW_KEY, null));
  const real = Object.entries(review.words).filter(([id]) => !isSample(id));
  if (real.length === Object.keys(review.words).length) return review;
  const { dayDone, ...settings } = review.settings;
  return { ...review, words: Object.fromEntries(real), settings };
}

export function readEnglishToday() {
  const stored = readJSON(EN_TODAY_KEY, null);
  return Array.isArray(stored?.items) && stored.items.some(item => isSample(item?.id)) ? null : stored;
}
export const saveEnglishToday = state => writeJSON(EN_TODAY_KEY, state);

// Another tab or device may have saved since this page read the record, so saving merges; returns the result.
export function saveEnglishReview(review) {
  const merged = mergeReview(review, readEnglishReview());
  writeJSON(EN_REVIEW_KEY, encodeReview(merged));
  return merged;
}

export const readEnglishSnapshot = (cards, kind) =>
  todaySnapshot({ cards, kind, review: readEnglishReview(), stored: readEnglishToday(), today: dayNumber() });
