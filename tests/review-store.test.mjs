import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RATINGS, TOP_BOX, emptyRecord, emptyReview, isHard, isLeech, isWaiting, rateWord, statusOf, topBoxInterval,
  markArticleWrong, markArticleRight, encodeReview, decodeReview, mergeReview
} from '../src/lib/reviewStore.mjs';

const at = { today: 1000, now: 5000 };

test('knowing a word climbs the boxes on the agreed intervals', () => {
  let record;
  const dueIn = [];
  for (let i = 0; i < 5; i++) {
    record = rateWord('das-buch', record, RATINGS.KNOW, at);
    dueIn.push(record.d - at.today);
  }
  assert.deepEqual(dueIn, [1, 3, 7, 16, 35]);
  assert.equal(record.b, 5);
  assert.equal(record.c, 5);
});

test('the top box spreads over 60 to 90 days and does not overflow', () => {
  let record = { ...emptyRecord(), b: TOP_BOX };
  record = rateWord('das-buch', record, RATINGS.KNOW, at);
  assert.equal(record.b, TOP_BOX);
  for (const id of ['a', 'der-apfel', 'sich-beeilen', 'zurzeit']) {
    assert.ok(topBoxInterval(id) >= 60 && topBoxInterval(id) <= 90, id);
  }
});

test('not knowing returns to box 1, due tomorrow, and counts a meaning error', () => {
  const record = rateWord('das-buch', { ...emptyRecord(), b: 4 }, RATINGS.DONT_KNOW, at);
  assert.equal(record.b, 1);
  assert.equal(record.d, at.today + 1);
  assert.equal(record.me, 1);
});

test('unsure steps back one box from box 2 up, waits that box in full, and is not an error', () => {
  const dropped = [2, 3, 4, 5, 6].map(b => rateWord('das-buch', { ...emptyRecord(), b }, RATINGS.UNSURE, at));
  assert.deepEqual(dropped.map(r => r.b), [1, 2, 3, 4, 5]);
  assert.deepEqual(dropped.map(r => r.d - at.today), [1, 3, 7, 16, 35]);
  assert.ok(dropped.every(r => r.me === 0 && r.c === 0 && r.r === 1));
  for (const b of [0, 1]) {
    const low = rateWord('das-buch', { ...emptyRecord(), b }, RATINGS.UNSURE, at);
    assert.equal(low.b, b);
    assert.equal(low.d, at.today + 1);
  }
});

test('unsure then know no longer skips ahead: box 4 comes back at 7 and 16 days, not 35', () => {
  const unsure = rateWord('das-buch', { ...emptyRecord(), b: 4 }, RATINGS.UNSURE, at);
  const know = rateWord('das-buch', unsure, RATINGS.KNOW, at);
  assert.equal(unsure.d - at.today, 7);
  assert.equal(know.b, 4);
  assert.equal(know.d - at.today, 16);
});

test('a word missed twice gets half intervals until right answers outnumber misses two to one', () => {
  assert.equal(isHard(undefined), false);
  assert.equal(isHard({ ...emptyRecord(), me: 1, c: 0 }), false);
  assert.equal(isHard({ ...emptyRecord(), me: 2, c: 3 }), true);
  assert.equal(isHard({ ...emptyRecord(), me: 2, c: 4 }), false);
  let record = { ...emptyRecord(), b: 1, me: 2, c: 0 };
  const dueIn = [];
  for (let i = 0; i < 6; i++) {
    record = rateWord('das-buch', record, RATINGS.KNOW, at);
    dueIn.push(record.d - at.today);
  }
  // Boxes 2–5 at half (3→2, 7→4, 16→8, 35→18); by then c is 4, so the top box is back to its full 60–90 days.
  assert.deepEqual(dueIn.slice(0, 4), [2, 4, 8, 18]);
  assert.ok(dueIn[4] >= 60 && dueIn[4] <= 90);
  assert.equal(rateWord('x', { ...emptyRecord(), b: 0, me: 3 }, RATINGS.KNOW, at).d, at.today + 1);
  // Unsure on a hard word: one box down and half of that box's interval.
  const unsure = rateWord('x', { ...emptyRecord(), b: 4, me: 2 }, RATINGS.UNSURE, at);
  assert.equal(unsure.b, 3);
  assert.equal(unsure.d, at.today + 4);
});

test('a hard word in the top box waits half of its own top-box interval', () => {
  for (const id of ['das-buch', 'zurzeit']) {
    const record = rateWord(id, { ...emptyRecord(), b: 5, me: 3, c: 4 }, RATINGS.KNOW, at);
    assert.equal(record.b, TOP_BOX);
    assert.equal(record.d - at.today, Math.ceil(topBoxInterval(id) / 2));
  }
});

test('the rule only reads counters every record already has, so stored data needs no migration', () => {
  const stored = encodeReview({ ...emptyReview(), words: { x: { ...emptyRecord(), b: 3, d: 900, t: 1, r: 7, c: 2, me: 3 } } });
  assert.equal(stored.words, 'x,3,900,1,7,2,3,0,0');
  assert.equal(stored.v, 1);
  const record = decodeReview(stored).words.x;
  assert.equal(isHard(record), true);
  assert.deepEqual(Object.keys(rateWord('x', record, RATINGS.KNOW, at)).sort(), Object.keys(emptyRecord()).sort());
});

test('a leech is a word missed four times that is still in the bottom boxes', () => {
  assert.equal(isLeech(undefined), false);
  assert.equal(isLeech({ ...emptyRecord(), me: 4, b: 2 }), true);
  assert.equal(isLeech({ ...emptyRecord(), me: 4, b: 3 }), false);
  assert.equal(isLeech({ ...emptyRecord(), me: 3, b: 1 }), false);
});

test('a waiting word is one that joined the review and was never rated', () => {
  assert.equal(isWaiting(undefined), false);
  assert.equal(isWaiting({ ...emptyRecord(), d: 500 }), true);
  assert.equal(isWaiting({ ...emptyRecord(), ae: 1, aw: 1, t: 9 }), true);
  assert.equal(isWaiting({ ...emptyRecord(), r: 1 }), false);
  assert.equal(isWaiting({ ...emptyRecord(), b: 1 }), false);
});

test('unknown ratings are rejected', () => {
  assert.throws(() => rateWord('das-buch', undefined, 'maybe', at));
});

test('box maps to the three learning states', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(statusOf),
    ['learning', 'learning', 'almost', 'almost', 'learned', 'learned', 'learned']);
});

test('article mistakes are tracked separately and never change the box', () => {
  const wrong = markArticleWrong({ ...emptyRecord(), b: 4, d: 77 }, { now: 9 });
  assert.equal(wrong.b, 4);
  assert.equal(wrong.d, 77);
  assert.equal(wrong.ae, 1);
  assert.equal(wrong.aw, 1);
  assert.equal(wrong.me, 0);
  assert.equal(markArticleRight(wrong, { now: 10 }).aw, 0);
});

function sampleReview() {
  const review = emptyReview();
  review.words['das-buch'] = rateWord('das-buch', undefined, RATINGS.KNOW, at);
  review.words['sich-beeilen'] = markArticleWrong(rateWord('sich-beeilen', undefined, RATINGS.DONT_KNOW, at), { now: 6000 });
  review.stars['der-apfel'] = { on: true, t: 7 };
  review.stars.zurzeit = { on: false, t: 8 };
  review.settings = { dailyGoal: 25, level: 'B1', t: 3 };
  return review;
}

test('encoding round-trips and produces plain strings', () => {
  const review = sampleReview();
  const stored = encodeReview(review);
  assert.equal(typeof stored.words, 'string');
  assert.equal(typeof stored.stars, 'string');
  assert.deepEqual(decodeReview(stored), review);
  assert.deepEqual(decodeReview(JSON.parse(JSON.stringify(stored))), review);
});

test('corrupt stored data does not throw or invent records', () => {
  assert.deepEqual(decodeReview(null), emptyReview());
  const decoded = decodeReview({ words: 'broken\nok,1,2,3,4,5,6,7,8\nbad,x,2,3,4,5,6,7,8', stars: '', settings: '{nope' });
  assert.deepEqual(Object.keys(decoded.words), ['ok']);
  assert.equal(decoded.settings.dailyGoal, 15);
});

test('the newer record wins, while counters keep their highest value', () => {
  const a = emptyReview();
  const b = emptyReview();
  a.words.x = { ...emptyRecord(), b: 4, d: 50, t: 100, r: 9, c: 8, me: 1 };
  b.words.x = { ...emptyRecord(), b: 1, d: 10, t: 200, r: 3, c: 2, me: 4 };
  const merged = mergeReview(a, b).words.x;
  assert.equal(merged.b, 1);
  assert.equal(merged.d, 10);
  assert.equal(merged.r, 9);
  assert.equal(merged.c, 8);
  assert.equal(merged.me, 4);
});

test('equal timestamps resolve to the lower box', () => {
  const a = emptyReview();
  const b = emptyReview();
  a.words.x = { ...emptyRecord(), b: 4, t: 100 };
  b.words.x = { ...emptyRecord(), b: 2, t: 100 };
  assert.equal(mergeReview(a, b).words.x.b, 2);
});

test('merging is order independent and repeatable, so two devices converge', () => {
  const a = sampleReview();
  const b = emptyReview();
  b.words['das-buch'] = { ...emptyRecord(), b: 3, d: 42, t: 9000, r: 1 };
  b.words['der-tisch'] = { ...emptyRecord(), b: 2, t: 1 };
  b.stars['der-apfel'] = { on: false, t: 99 };
  b.settings = { dailyGoal: 15, t: 2 };
  const ab = mergeReview(a, b);
  assert.deepEqual(ab, mergeReview(b, a));
  assert.deepEqual(mergeReview(ab, b), ab);
  assert.deepEqual(mergeReview(ab, a), ab);
  assert.equal(ab.stars['der-apfel'].on, false);
  assert.equal(ab.settings.dailyGoal, 25);
});

test('today\'s count merges the same way from either side, also when the goals differ', () => {
  const side = dayDone => { const review = emptyReview(); review.settings = { dailyGoal: 15, t: 5, dayDone }; return review; };
  const cases = [
    [{ day: 9, done: 4, goal: 4 }, { day: 9, done: 4 }, { day: 9, done: 4, goal: 4 }],
    [{ day: 9, done: 4, goal: 4 }, { day: 9, done: 4, goal: 6 }, { day: 9, done: 4, goal: 4 }],
    [{ day: 9, done: 3, goal: 3 }, { day: 9, done: 5 }, { day: 9, done: 5 }],
    [{ day: 9, done: 5, goal: 9 }, { day: 9, done: 3, goal: 3 }, { day: 9, done: 5, goal: 9 }],
    [{ day: 8, done: 9, goal: 9 }, { day: 9, done: 1 }, { day: 9, done: 1 }]
  ];
  for (const [a, b, expected] of cases) {
    assert.deepEqual(mergeReview(side(a), side(b)).settings.dayDone, expected);
    assert.deepEqual(mergeReview(side(b), side(a)).settings.dayDone, expected);
    const ab = mergeReview(side(a), side(b));
    assert.deepEqual(mergeReview(ab, side(a)), ab);
    assert.deepEqual(mergeReview(ab, side(b)), ab);
  }
});
