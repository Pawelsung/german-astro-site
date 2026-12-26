import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clock, toSavedCard, toSavedCards } from '../src/lib/savedCards.mjs';
import { canExtend, daysUntilNext, extendToday, planToday, rateCurrent, remaining, todaySnapshot } from '../src/lib/savedReview.mjs';
import { currentItem } from '../src/lib/reviewQueue.mjs';
import { RATINGS, decodeReview, emptyReview, encodeReview, rateWord } from '../src/lib/reviewStore.mjs';
import { PROGRESS_KEYS } from '../src/lib/progressStorage.ts';
import { ACTIVITY_KEY } from '../src/lib/dailyActivity.mjs';
import { TODAY_KEY } from '../src/lib/reviewQueue.mjs';

const raw = (id, more = {}) => ({ id, language: 'en', lemma: `word ${id}`, sentence: 'A sentence.', entry: { lemma: `word ${id}`, meaning: '意思' }, ...more });
const cardsOf = count => toSavedCards(Array.from({ length: count }, (_, i) => raw(`id-${i}`)), 'en');
const DAY = 20000;

test('kind and source are optional, and other languages are left out', () => {
  const cards = toSavedCards([raw('a'), raw('b', { kind: 'slang' }), raw('c', { kind: 'nonsense' }), raw('d', { language: 'de' }), raw('a')], 'en');
  assert.deepEqual(cards.map(card => [card.id, card.kind]), [['a', 'word'], ['b', 'slang'], ['c', 'word']]);
  assert.equal(cards[0].source, null);
  assert.deepEqual(toSavedCards(null, 'en'), []);
  assert.equal(cards[0].word, 'word a');
});

test('malformed entries never break the page or the record', () => {
  assert.equal(toSavedCard(null), null);
  assert.equal(toSavedCard({ id: 'x', language: 'en' }), null, 'no word');
  assert.equal(toSavedCard(raw('a,b')), null, 'a comma would split the stored line');
  assert.equal(toSavedCard(raw('a\nb')), null);
  const odd = toSavedCard({ id: 'x', lemma: 'odd', entry: { meaning: 5, examples: 'no' }, sentence: 7, source: 'video' });
  assert.deepEqual([odd.meaning, odd.examples, odd.sentence, odd.source], ['', [], '', null]);
});

test('a source link must be https and opens YouTube at the right second', () => {
  const link = source => toSavedCard(raw('a', { source })).source;
  assert.equal(link({ url: 'javascript:alert(1)' }), null);
  assert.equal(link({ url: 'http://x.test' }), null);
  assert.equal(link({ title: 'T', url: 'https://www.youtube.com/watch?v=abc', seconds: 92.7 }).url, 'https://www.youtube.com/watch?v=abc&t=92s');
  assert.equal(link({ url: 'https://www.netflix.com/watch/1', seconds: 92 }).url, 'https://www.netflix.com/watch/1');
  assert.equal(link({ url: 'https://www.netflix.com/watch/1' }).title, 'netflix.com');
  assert.deepEqual([45, 754, 3725].map(clock), ['0:45', '12:34', '1:02:05']);
});

test('today never holds more cards than exist, nor more than the goal', () => {
  assert.equal(remaining(planToday({ cards: cardsOf(4), review: emptyReview(), stored: null, today: DAY })), 4);
  const state = planToday({ cards: cardsOf(40), review: emptyReview(), stored: null, today: DAY });
  assert.equal(remaining(state), 15);
  assert.equal(remaining(extendToday(state, cardsOf(40), emptyReview(), 5)), 20);
  assert.deepEqual(todaySnapshot({ cards: [], review: emptyReview(), stored: null, today: DAY }), { cards: 0, done: 0, left: 0, again: 0, total: 0, more: false, nextIn: null });
});

function playRound(cards, ratingFor, today = DAY) {
  let review = emptyReview();
  let state = planToday({ cards, review, stored: null, today });
  let steps = 0;
  for (; currentItem(state); steps++) {
    ({ state, review } = rateCurrent({ state, review, rating: ratingFor(currentItem(state), steps), today }));
    // Every step survives a reload: stored, read back, planned again.
    review = decodeReview(encodeReview(review));
    state = planToday({ cards, review, stored: JSON.parse(JSON.stringify(state)), today });
  }
  return { review, state, steps };
}

test('a whole round uses the German intervals; a missed card comes back once', () => {
  const cards = cardsOf(3);
  const { review, state, steps } = playRound(cards, item => (item.id === 'id-0' ? RATINGS.DONT_KNOW : item.id === 'id-1' ? RATINGS.UNSURE : RATINGS.KNOW));
  assert.equal(steps, 4);
  assert.equal(state.done, 3);
  assert.equal(canExtend(state, cards, review), false);
  const expected = rating => rateWord('id-2', undefined, rating, { today: DAY }).d;
  assert.equal(review.words['id-0'].d, expected(RATINGS.DONT_KNOW));
  assert.equal(review.words['id-0'].r, 1, 'the second look changes no record');
  assert.equal(review.words['id-2'].d, expected(RATINGS.KNOW));
  assert.equal(daysUntilNext(cards, review, DAY), 1);
  assert.equal(remaining(planToday({ cards, review, stored: state, today: DAY + 1 })), 3, 'all due again tomorrow');
});

test('a missed card still waiting for its second look is not reported as finished', () => {
  const cards = cardsOf(1);
  const { state, review } = rateCurrent({ state: planToday({ cards, review: emptyReview(), stored: null, today: DAY }), review: emptyReview(), rating: RATINGS.DONT_KNOW, today: DAY });
  const snapshot = todaySnapshot({ cards, review, stored: state, today: DAY });
  assert.deepEqual([snapshot.left, snapshot.again, snapshot.done], [0, 1, 1]);
});

test('a card deleted in LangLoop disappears while its record stays', () => {
  const cards = cardsOf(3);
  const { state, review } = rateCurrent({ state: planToday({ cards, review: emptyReview(), stored: null, today: DAY }), review: emptyReview(), rating: RATINGS.KNOW, today: DAY });
  const next = currentItem(state).id;
  const left = cards.filter(card => card.id !== next);
  const after = planToday({ cards: left, review, stored: state, today: DAY });
  assert.ok(!after.items.slice(after.pos).some(item => item.id === next));
  const rated = Object.keys(review.words)[0];
  const gone = todaySnapshot({ cards: cards.filter(card => card.id !== rated), review, stored: null, today: DAY + 60 });
  assert.equal(gone.cards, 2);
  assert.ok(review.words[rated]);
});

test('a card rated after midnight counts for the new day', () => {
  const cards = cardsOf(2);
  const state = planToday({ cards, review: emptyReview(), stored: null, today: DAY });
  const result = rateCurrent({ state, review: emptyReview(), rating: RATINGS.KNOW, today: DAY + 1 });
  assert.equal(result.state, null);
  assert.deepEqual(result.review.settings.dayDone, { day: DAY + 1, done: 1 });
  assert.equal(remaining(planToday({ cards, review: result.review, stored: state, today: DAY + 1 })), 1);
});

test('English practice leaves every German key byte for byte as it was', async t => {
  const store = new Map();
  globalThis.window = {
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, String(value)) },
    dispatchEvent() {}
  };
  globalThis.CustomEvent = class { constructor(type, options) { this.type = type; this.detail = options?.detail; } };
  t.after(() => { delete globalThis.window; delete globalThis.CustomEvent; });
  const english = await import('../src/lib/englishReview.js');

  const german = emptyReview();
  german.words['haus-1'] = rateWord('haus-1', undefined, RATINGS.KNOW, { today: DAY, now: 1 });
  german.stars['haus-1'] = { on: true, t: 5 };
  const germanKeys = [...Object.values(PROGRESS_KEYS), ACTIVITY_KEY, TODAY_KEY, 'german-vocabulary-library-v1', 'gw-last-lesson-v1'];
  for (const key of germanKeys) store.set(key, JSON.stringify({ marker: key }));
  store.set(PROGRESS_KEYS.review, JSON.stringify(encodeReview(german)));
  const before = new Map(germanKeys.map(key => [key, store.get(key)]));

  const cards = cardsOf(6);
  let review = english.readEnglishReview();
  let state = planToday({ cards, review, stored: english.readEnglishToday(), today: DAY });
  for (let i = 0; currentItem(state); i++) {
    const result = rateCurrent({ state, review, rating: Object.values(RATINGS)[i % 3], today: DAY });
    review = english.saveEnglishReview(result.review);
    state = result.state;
    english.saveEnglishToday(state);
  }
  english.readEnglishSnapshot(cards);

  for (const [key, value] of before) assert.equal(store.get(key), value, key);
  assert.deepEqual([...store.keys()].filter(key => !before.has(key)).sort(), [english.EN_REVIEW_KEY, english.EN_TODAY_KEY].sort());
  assert.equal(Object.keys(english.readEnglishReview().words).length, 6);
  assert.ok(!germanKeys.includes(english.EN_REVIEW_KEY) && !germanKeys.includes(english.EN_TODAY_KEY));
});

test('the English page never records German activity', () => {
  for (const file of ['components/EnglishReviewApp.jsx', 'components/EnglishDashboard.jsx', 'components/review/SavedCard.jsx', 'components/review/ReviewParts.jsx', 'lib/englishReview.js']) {
    const source = readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(source, /answerCue|recordAnswer|recordLessonVisit|reviewBridge|PROGRESS_KEYS/, file);
  }
});
