// Lesson 1: which word comes next. A word answered wrong is asked again three questions later, on top of the normal
// order; "重練這幾個字" runs through the words missed in one round and then returns to that order. Pure functions.
export const RETRY_GAP = 3;

// `retries` is [{ key, wait }]: the words still to be asked again and how many questions come before each.
export const addRetry = (retries, key) => [...retries.filter(retry => retry.key !== key), { key, wait: RETRY_GAP }];
export const dropRetry = (retries, key) => (retries.some(retry => retry.key === key) ? retries.filter(retry => retry.key !== key) : retries);

// `keys` are the words of the range now, `index` the place in it, and `overlay` the word shown over that place, when a
// second look is on screen: the place underneath is then already the next question's.
// `shown` is the word on screen; left unanswered, it is not asked again. `loop` is false for a run that ends.
// Returns the next { index, overlay, retries }, or { finished: true }.
export function nextQuestion({ keys, index, overlay = null, retries, shown, answered, loop = true }) {
  const waiting = answered ? retries : dropRetry(retries, shown);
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

// One question back. A second look on screen is only put off: it is still due.
export function previousQuestion({ keys, index, overlay = null, retries, loop = true }) {
  const place = index - 1;
  return { index: loop ? (place + keys.length) % Math.max(keys.length, 1) : Math.max(0, place), overlay: null, retries: overlay ? retries.map(retry => (retry.key === overlay ? { ...retry, wait: 0 } : retry)) : retries };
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
