// Today's review goal, the one daily target the whole site shows: { goal, done, due, reached, started }.
import { PROGRESS_KEYS, readJSON } from './progressStorage';
import { dayNumber, decodeReview } from './reviewStore.mjs';
import { TODAY_KEY, getReviewSnapshot } from './reviewQueue.mjs';

export const readTodayReview = () => getReviewSnapshot(readJSON(TODAY_KEY, null), decodeReview(readJSON(PROGRESS_KEYS.review, null)), dayNumber());
