// The English side's own storage. Its record has the same format as the German one but lives under its own
// keys, and nothing here reads or writes a German key.
import { readJSON, writeJSON } from './progressStorage.ts';
import { dayNumber, decodeReview, encodeReview, mergeReview } from './reviewStore.mjs';
import { todaySnapshot } from './savedReview.mjs';

export const EN_REVIEW_KEY = 'gw-en-review-v1';
export const EN_TODAY_KEY = 'gw-en-review-today-v1';

export const readEnglishReview = () => decodeReview(readJSON(EN_REVIEW_KEY, null));
export const readEnglishToday = () => readJSON(EN_TODAY_KEY, null);
export const saveEnglishToday = state => writeJSON(EN_TODAY_KEY, state);

// Another tab or device may have saved since this page read the record, so saving merges; returns the result.
export function saveEnglishReview(review) {
  const merged = mergeReview(review, readEnglishReview());
  writeJSON(EN_REVIEW_KEY, encodeReview(merged));
  return merged;
}

export const readEnglishSnapshot = cards =>
  todaySnapshot({ cards, review: readEnglishReview(), stored: readEnglishToday(), today: dayNumber() });
