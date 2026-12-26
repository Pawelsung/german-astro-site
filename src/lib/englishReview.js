// The English side's own storage. Its record has the same format as the German one but lives under its own
// keys, and nothing here reads or writes a German key. The record syncs like the German one (PROGRESS_KEYS);
// the queue below stays on this device.
import { readJSON, writeJSON } from './progressStorage.ts';
import { EN_REVIEW_KEY, dayNumber, decodeReview, encodeReview, mergeReview, withoutSamples } from './reviewStore.mjs';
import { todaySnapshot } from './savedReview.mjs';

export const EN_TODAY_KEY = 'gw-en-review-today-v1';

export const readEnglishReview = () => withoutSamples(decodeReview(readJSON(EN_REVIEW_KEY, null)));

// null when it still holds made-up cards from the first version (withoutSamples).
export function readEnglishToday() {
  const stored = readJSON(EN_TODAY_KEY, null);
  return Array.isArray(stored?.items) && stored.items.some(item => String(item?.id).startsWith('sample-')) ? null : stored;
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
