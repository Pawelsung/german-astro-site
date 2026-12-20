// Reads the review record once and answers how well each word is known.
import { decodeReview, statusOf } from './reviewStore.mjs';
import { readStoredReview } from './reviewBridge.js';

export const MASTERY_LABELS = { new: '還沒學', queued: '已加入複習', learning: '學習中', almost: '快記住了', learned: '已熟' };
export const MASTERY_STEPS = { new: 0, queued: 0, learning: 1, almost: 2, learned: 3 };
// Fired by progressStorage whenever stored progress changes, including when cloud data arrives.
export const PROGRESS_EVENT = 'learning-progress-updated';

// id → 'new' | 'queued' (added from a map, not practised yet) | 'learning' | 'almost' | 'learned'
export function readMastery() {
  const words = decodeReview(readStoredReview()).words;
  return id => {
    const record = words[id];
    if (!record) return 'new';
    return record.r > 0 || record.b > 0 ? statusOf(record.b) : 'queued';
  };
}
