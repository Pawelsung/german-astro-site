// Plays the daily review for many days with the real queue and rating rules, to see what a rule change does to
// the daily load. Deterministic: the same options always give the same numbers, in any time zone.
import { RATINGS, emptyReview, queueNewWords } from '../../src/lib/reviewStore.mjs';
import { RETRIES, buildDailyQueue, needsIntro, newTodayState, newWordsToday, pickWeeklyCheck, rateQueueItem, withBaseline } from '../../src/lib/reviewQueue.mjs';

// Roughly the real pool: words that can be reviewed, per level.
const SIZES = { A1: 780, A2: 1190, B1: 1750, B2: 170 };
export const simulatedPool = () => Object.entries(SIZES).flatMap(([level, count]) => Array.from({ length: count }, (_, i) => ({ id: `${level}-${i}`, level })));

function random(seed) {
  let state = seed >>> 0;
  return () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
}

// `known` and `unsure` are the chances of each rating; the rest are misses. `skip` is the chance of missing a day.
// `weekly` also takes the weekly check of lower-level words every seventh day, on top of the day's queue.
export function simulateReview({ days = 180, goal = 15, newPerDay = 5, known = 0.8, unsure = 0.1, skip = 0, level = 'B1', baseline = false, weekly = false, queuedOnDay = {}, seed = 1 } = {}) {
  const pool = simulatedPool();
  const ids = new Set(pool.map(word => word.id));
  const next = random(seed);
  const again = random(seed + 77); // its own numbers, so counting second looks changes none of the results above
  const start = 20000;
  let review = emptyReview();
  review.settings = { ...review.settings, level, dailyGoal: goal };
  if (baseline) review.settings = withBaseline(review.settings, start, 1);
  let slot = 0;
  const late = {};
  const perDay = [];
  const shownPerDay = [];
  const introduced = new Set();
  const levels = {};
  let studied = 0;
  let missesAfterBox4 = 0;
  for (let n = 0; n < days; n++) {
    const today = start + n;
    if (queuedOnDay[n]) review = queueNewWords(review, queuedOnDay[n], ids, { today }).review;
    if (next() < skip) { perDay.push(0); continue; }
    const state = newTodayState(today, goal);
    const built = buildDailyQueue({ pool, review, today, goal, slot, newLimit: Math.max(0, newPerDay - newWordsToday(state)) });
    slot = built.slot;
    let cards = 0;
    let shown = 0;
    const checked = weekly && n % 7 === 6 ? pickWeeklyCheck({ pool, review, today, exclude: new Set(built.items.map(it => it.id)) }) : [];
    for (const item of [...built.items, ...checked]) {
      const record = review.words[item.id];
      if (item.kind === 'due') {
        const row = (late[record.b] ||= { total: 0, count: 0, max: 0 });
        row.total += today - record.d; row.count++; row.max = Math.max(row.max, today - record.d);
      } else if (item.kind !== 'weekly') { introduced.add(item.id); levels[item.id.split('-')[0]] = (levels[item.id.split('-')[0]] || 0) + 1; }
      const roll = next();
      const rating = roll < known ? RATINGS.KNOW : roll < known + unsure ? RATINGS.UNSURE : RATINGS.DONT_KNOW;
      if (rating === RATINGS.DONT_KNOW) { cards++; if (record && record.b >= 4) missesAfterBox4++; }
      review.words[item.id] = rateQueueItem(item, record, rating, { today, now: new Date(1970, 0, 1 + today, 12).getTime() });
      cards++;
      // What the learner goes through on screen: the first look at a new word, the question, and the second looks.
      shown += needsIntro(item) ? 2 : 1;
      if (rating === RATINGS.DONT_KNOW) for (let look = 1; look <= RETRIES.looks; look++) { shown++; if (again() < known + unsure) break; }
    }
    studied++;
    perDay.push(cards);
    shownPerDay.push(shown);
  }
  const end = start + days;
  const records = Object.values(review.words);
  const boxes = Array.from({ length: 7 }, (_, b) => records.filter(r => r.b === b).length);
  const lateness = Object.fromEntries(Object.entries(late).map(([b, row]) => [b, { average: +(row.total / row.count).toFixed(1), max: row.max, count: row.count }]));
  const active = perDay.filter(Boolean);
  const lowBoxes = Object.entries(late).filter(([b]) => b >= 1 && b <= 5).reduce((sum, [, row]) => ({ total: sum.total + row.total, count: sum.count + row.count }), { total: 0, count: 0 });
  return {
    studied,
    introduced: introduced.size,
    introducedByLevel: levels,
    cardsPerDay: +(active.reduce((a, b) => a + b, 0) / Math.max(active.length, 1)).toFixed(1),
    maxCards: Math.max(0, ...active),
    shownPerDay: +(shownPerDay.reduce((a, b) => a + b, 0) / Math.max(studied, 1)).toFixed(1),
    maxShown: Math.max(0, ...shownPerDay),
    lateness,
    lateBoxes1to5: lowBoxes.count ? +(lowBoxes.total / lowBoxes.count).toFixed(1) : 0,
    boxes,
    overdueAtEnd: records.filter(r => r.d <= end && (r.r > 0 || r.b > 0)).length,
    missesAfterBox4
  };
}
