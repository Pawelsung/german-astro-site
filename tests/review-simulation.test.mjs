import test from 'node:test';
import assert from 'node:assert/strict';
import { simulateReview } from './helpers/simulateReview.mjs';

// What the scheduling rules cost per day. If a rule change makes these fail, the daily load or the delay of due
// words has moved; read the numbers (node --test prints them) before adjusting a limit.
// The limits are the measured numbers of 2026-12-24 plus some room, per box: an average over boxes 1–5 hides the
// high boxes, where nearly all of the delay is.
const average = (run, box) => run.lateness[box]?.average ?? 0;

test('180 days at goal 15 and 80 percent right: low boxes on time, high boxes a few days late, the day near the goal', t => {
  const run = simulateReview();
  t.diagnostic(JSON.stringify(run));
  assert.equal(run.studied, 180);
  for (const box of [1, 2, 3]) assert.ok(average(run, box) <= 1, `box ${box} is late by ${average(run, box)} days on average`);
  assert.ok(average(run, 4) <= 3, `box 4 is late by ${average(run, 4)} days on average`);
  assert.ok(average(run, 5) <= 8, `box 5 is late by ${average(run, 5)} days on average`);
  assert.ok(average(run, 6) <= 16, `box 6 is late by ${average(run, 6)} days on average`);
  assert.ok(run.lateness[3].max <= 7 && run.lateness[4].max <= 18, 'no word in boxes 3–4 waits weeks');
  assert.ok(run.overdueAtEnd <= 45, `${run.overdueAtEnd} words overdue at the end`);
  assert.ok(run.cardsPerDay <= 15 * 1.2, `${run.cardsPerDay} cards a day`);
  assert.ok(run.introduced >= 250, `${run.introduced} new words in 180 days`);
});

test('the cards actually gone through a day: questions, first looks at new words and second looks', t => {
  const run = simulateReview();
  t.diagnostic(`每天實際要點過的卡（考題＋認識卡＋重考）：平均 ${run.shownPerDay}，最多 ${run.maxShown}`);
  assert.ok(run.shownPerDay > 15 && run.shownPerDay <= 15 * 1.4, `${run.shownPerDay} cards on average`);
  assert.ok(run.maxShown <= 15 * 2, `${run.maxShown} cards on the longest day`);
  // The very first day is five new words: each is shown once and asked once, plus whatever was missed.
  assert.ok(simulateReview({ days: 1, known: 1, unsure: 0 }).shownPerDay === 10);
});

test('the first days hold to the new-word limit instead of fifteen new words at once', () => {
  assert.equal(simulateReview({ days: 1 }).maxCards <= 6, true);
  assert.equal(simulateReview({ days: 1 }).introduced, 5);
  assert.equal(simulateReview({ days: 1, newPerDay: 3 }).introduced, 3);
});

test('a weaker learner, another level, missed days and a lower goal keep the low boxes on time and the day near the goal', t => {
  for (const [name, options, goal = 15] of [
    ['60 percent right', { known: 0.6, unsure: 0.2 }],
    ['A2 with A1–A2 marked as known', { level: 'A2', baseline: true }],
    ['three days in ten missed', { skip: 0.3 }],
    ['goal 10', { goal: 10 }, 10]
  ]) {
    const run = simulateReview(options);
    t.diagnostic(`${name}: ${JSON.stringify(run)}`);
    for (const box of [1, 2, 3]) assert.ok(average(run, box) <= 2, `${name}: box ${box} late by ${average(run, box)} days`);
    assert.ok(average(run, 4) <= 5, `${name}: box 4 late by ${average(run, 4)} days`);
    assert.ok(average(run, 5) <= 16, `${name}: box 5 late by ${average(run, 5)} days`);
    assert.ok(run.overdueAtEnd <= 70, `${name}: ${run.overdueAtEnd} overdue at the end`);
    assert.ok(run.cardsPerDay <= goal * 1.2, `${name}: ${run.cardsPerDay} cards a day`);
    assert.ok(run.introduced > 100, `${name}: ${run.introduced} new words`);
  }
  // A learner who marked the lower levels as known gets no new words from their own level's basics.
  assert.equal(simulateReview({ level: 'A2', baseline: true }).introducedByLevel.A2, undefined);
});

test('taking the weekly check every week still leaves room for new words', t => {
  for (const seed of [1, 2, 3]) {
    const run = simulateReview({ weekly: true, seed });
    t.diagnostic(`seed ${seed}: ${JSON.stringify(run)}`);
    assert.ok(run.introduced >= 250, `${run.introduced} new words in 180 days with the weekly check`);
    assert.ok(average(run, 4) <= 3 && average(run, 5) <= 8, 'the check does not push due words back');
  }
});

test('the rules are what keeps the load down: a learner who misses everything does not pass these limits', () => {
  const run = simulateReview({ known: 0, unsure: 0 });
  assert.ok(run.cardsPerDay > 15 * 1.2);
  assert.ok(run.introduced < 100);
});

test('forty words added from a mind map are learned within the new-word limit and delay nothing else', () => {
  const ids = Array.from({ length: 40 }, (_, i) => `B1-${900 + i}`);
  const plain = simulateReview();
  const withMap = simulateReview({ queuedOnDay: { 10: ids } });
  assert.ok(withMap.lateBoxes1to5 <= plain.lateBoxes1to5 + 1);
  assert.ok(withMap.maxCards <= plain.maxCards + 2);
  assert.ok(withMap.introduced >= plain.introduced - 10);
});

test('the numbers do not depend on the time zone the tests run in', () => {
  const zone = process.env.TZ;
  const results = ['Asia/Taipei', 'America/Los_Angeles', 'Pacific/Kiritimati'].map(tz => { process.env.TZ = tz; return JSON.stringify(simulateReview({ days: 60 })); });
  if (zone === undefined) delete process.env.TZ; else process.env.TZ = zone;
  assert.equal(new Set(results).size, 1);
});
