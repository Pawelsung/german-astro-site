// Lesson 1: which word comes next. A word answered wrong is asked again three questions later, on top of the normal
// order, and a new word that was just introduced is asked for the first time the same way; "重練這幾個字" runs through
// the words missed in one round and then returns to that order. Pure functions.
export const RETRY_GAP = 3;

// `retries` is [{ key, wait, first?, skipped? }]: the words still to be asked and how many cards come before each.
// `first` marks a word that was introduced but never asked: its question is a real one, not a second look. `skipped`
// marks one whose first question was put off once.
export const addRetry = (retries, key, { first = false } = {}) => [...retries.filter(retry => retry.key !== key), { key, wait: RETRY_GAP, ...(first ? { first } : {}) }];
export const dropRetry = (retries, key) => (retries.some(retry => retry.key === key) ? retries.filter(retry => retry.key !== key) : retries);

// `keys` are the words of the range now, `index` the place in it, and `overlay` the word shown over that place, when a
// second look is on screen: the place underneath is then already the next question's.
// `shown` is the word on screen; left unanswered, it is not asked again. Two exceptions put its question off instead: it
// came up with 上一個 (`back`), or it was only introduced and is skipped for the first time. Skipped again it is let go,
// or a few new words would come round for ever; the range introduces it again later.
// `loop` is false for a run that ends. Returns the next { index, overlay, retries }, or { finished: true }.
export function nextQuestion({ keys, index, overlay = null, retries, shown, answered, back = false, loop = true }) {
  const left = answered ? undefined : retries.find(retry => retry.key === shown);
  const others = left ? dropRetry(retries, shown) : retries;
  const waiting = !left ? retries : back ? [...others, { ...left, wait: RETRY_GAP }]
    : left.first && !left.skipped ? [...others, { ...left, wait: RETRY_GAP, skipped: true }] : others;
  // A word that left the range (cleared from the review list) has already made room for the next one.
  const forward = overlay || !keys.includes(shown) ? index : index + 1;
  const place = loop ? forward % Math.max(keys.length, 1) : forward;
  const upNext = keys[place];
  // At the end of a run nothing is left to put in between.
  const due = upNext === undefined ? waiting[0] : waiting.find(retry => retry.wait <= 0);
  if (upNext === undefined && !due) return { finished: true };
  return {
    index: place,
    overlay: due && due.key !== upNext ? due.key : null,
    retries: waiting.map(retry => (retry === due ? retry : { ...retry, wait: Math.max(0, retry.wait - 1) }))
  };
}

// Back to `last`, the word shown just before, wherever it stands: over the normal order, which then goes on with the
// word left behind, or past it when that one was answered.
export function backTo(last, { keys, index, overlay = null, retries, shown, answered, loop = true }) {
  const past = answered && !overlay && keys.includes(shown) ? index + 1 : index;
  const place = loop ? past % Math.max(keys.length, 1) : past;
  return { index: place, overlay: keys[place] === last ? null : last, retries: retries.map(retry => (retry.key === overlay && !answered ? { ...retry, wait: 0 } : retry)) };
}

// One question back in the order, when nothing was shown before: from the word on screen, which after 上一個 stands
// before the place underneath. A run that ends stays at its first card. A second look on screen is only put off: it is
// still due.
export function previousQuestion({ keys, index, overlay = null, retries, loop = true }) {
  const at = overlay ? keys.indexOf(overlay) : index;
  const place = (at < 0 ? index : at) - 1;
  if (!loop && place < 0) return { index, overlay, retries };
  return { index: loop ? (place + keys.length) % Math.max(keys.length, 1) : place, overlay: null, retries: overlay ? retries.map(retry => (retry.key === overlay ? { ...retry, wait: 0 } : retry)) : retries };
}

// After a reload the list of waiting words is gone, and the ones introduced just before stand behind the place in the
// range. Goes back to the first of them, so they are not left out until the range comes round again.
export function resumeIndex(words, index, isUnasked) {
  const place = index % Math.max(words.length, 1);
  const from = Math.max(0, place - RETRY_GAP - 1);
  const first = words.slice(from, place).findIndex(isUnasked);
  return first < 0 ? place : from + first;
}

// Where `key` is in the new range, or the first word after it that is there (`order` lists every word in turn).
export function indexOfWord(keys, order, key) {
  const at = keys.indexOf(key);
  if (at >= 0) return at;
  const places = new Map(keys.map((item, index) => [item, index]));
  const from = order.indexOf(key);
  for (let step = 1; from >= 0 && step < order.length; step += 1) {
    const found = places.get(order[(from + step) % order.length]);
    if (found !== undefined) return found;
  }
  return 0;
}
