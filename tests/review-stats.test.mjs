import test from 'node:test';
import assert from 'node:assert/strict';
import { tallyOutcome } from '../src/lib/reviewStats.mjs';
import { RATINGS } from '../src/lib/reviewStore.mjs';

test('outcomes of due words are counted per box', () => {
  let stats = tallyOutcome(null, 3, RATINGS.KNOW, 500);
  stats = tallyOutcome(stats, 3, RATINGS.DONT_KNOW, 501);
  stats = tallyOutcome(stats, 3, RATINGS.KNOW, 502);
  stats = tallyOutcome(stats, 6, RATINGS.UNSURE, 502);
  assert.deepEqual(stats, { v: 1, since: 500, boxes: { 3: { know: 2, unsure: 0, miss: 1 }, 6: { know: 0, unsure: 1, miss: 0 } } });
  assert.deepEqual(JSON.parse(JSON.stringify(stats)), stats);
  assert.deepEqual(tallyOutcome(null, 0, RATINGS.UNSURE, 5).boxes[0], { know: 0, unsure: 1, miss: 0 });
});

test('unreadable stats start over and bad input changes nothing', () => {
  assert.deepEqual(tallyOutcome('broken', 1, RATINGS.KNOW, 7), { v: 1, since: 7, boxes: { 1: { know: 1, unsure: 0, miss: 0 } } });
  assert.deepEqual(tallyOutcome({ v: 2, boxes: {} }, 1, RATINGS.KNOW, 7).since, 7);
  const stats = tallyOutcome(null, 2, RATINGS.KNOW, 7);
  assert.equal(tallyOutcome(stats, 2, 'maybe', 8), stats);
  assert.equal(tallyOutcome(stats, -1, RATINGS.KNOW, 8), stats);
  assert.equal(tallyOutcome(stats, undefined, RATINGS.KNOW, 8), stats);
});
