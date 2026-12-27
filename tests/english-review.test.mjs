import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clock, kindIn, ofKind, toSavedCard, toSavedCards } from '../src/lib/savedCards.mjs';
import { canExtend, daysUntilNext, extendToday, planToday, rateCurrent, remaining, todaySnapshot } from '../src/lib/savedReview.mjs';
import { currentItem } from '../src/lib/reviewQueue.mjs';
import { cardsNotice } from '../src/lib/englishNotices.mjs';
import { EN_REVIEW_KEY, RATINGS, decodeReview, emptyReview, encodeReview, rateWord } from '../src/lib/reviewStore.mjs';
import { PROGRESS_KEYS } from '../src/lib/progressStorage.ts';
import { ACTIVITY_KEY } from '../src/lib/dailyActivity.mjs';
import { TODAY_KEY } from '../src/lib/reviewQueue.mjs';
import { VOICE_STORE } from '../src/lib/voiceClips.mjs';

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

const KINDS_OF = ['word', 'word', 'phrase', 'slang', 'slang'];
const mixed = toSavedCards(KINDS_OF.map((kind, i) => raw(`id-${i}`, { kind })), 'en');
const kindsAhead = state => state.items.slice(state.pos).map(item => mixed.find(card => card.id === item.id).kind);

test('the type filter queues only that type and counts it apart', () => {
  const state = planToday({ cards: mixed, kind: 'slang', review: emptyReview(), stored: null, today: DAY });
  assert.deepEqual(kindsAhead(state), ['slang', 'slang']);
  const snapshot = kind => todaySnapshot({ cards: mixed, kind, review: emptyReview(), stored: null, today: DAY });
  assert.deepEqual(['all', 'word', 'phrase', 'slang'].map(kind => [snapshot(kind).cards, snapshot(kind).left]), [[5, 5], [2, 2], [1, 1], [2, 2]]);
  assert.equal(kindIn(mixed, 'slang'), 'slang');
  assert.deepEqual([kindIn(mixed, 'nonsense'), kindIn(mixed, null), kindIn(cardsOf(2), 'slang')], ['all', 'all', 'all']);
  assert.equal(ofKind(mixed, 'all'), mixed);
});

test('after a few cards a reload leaves the rest of the goal, not a new one', () => {
  const cards = cardsOf(40);
  let review = emptyReview();
  let state = planToday({ cards, review, stored: null, today: DAY });
  for (const rating of [RATINGS.DONT_KNOW, RATINGS.KNOW, RATINGS.KNOW]) ({ state, review } = rateCurrent({ state, review, rating, today: DAY }));
  const reloaded = planToday({ cards, review, stored: JSON.parse(JSON.stringify(state)), today: DAY });
  // The missed card's second look is on top of the 12, not one of them.
  assert.deepEqual([reloaded.done, remaining(reloaded), reloaded.items.length - reloaded.pos], [3, 12, 13]);
});

test('more cards and the next due day follow the type filter', () => {
  const cards = toSavedCards([raw('w1'), raw('s1', { kind: 'slang' }), raw('s2', { kind: 'slang' })], 'en');
  const review = emptyReview();
  review.settings.dailyGoal = 1;
  const rated = (id, day) => { review.words[id] = { ...rateWord(id, undefined, RATINGS.KNOW, { today: DAY, now: 1 }), d: day }; };
  rated('w1', DAY + 1);
  rated('s1', DAY + 5);
  review.settings.dayDone = { day: DAY, done: 2 };
  const snapshot = kind => { const { left, more, nextIn } = todaySnapshot({ cards, kind, review, stored: null, today: DAY }); return [left, more, nextIn]; };
  assert.deepEqual(snapshot('word'), [0, false, 1]);
  assert.deepEqual(snapshot('slang'), [0, true, 5]);
});

test('switching the filter midway loses nothing: other types stay due and a second look waits', () => {
  let review = emptyReview();
  let state = planToday({ cards: mixed, review, stored: null, today: DAY });
  // Misses a word, so it has a second look waiting, then turns the filter to slang.
  state = { ...state, items: [...state.items].sort((a, b) => a.id.localeCompare(b.id)) };
  ({ state, review } = rateCurrent({ state, review, rating: RATINGS.DONT_KNOW, today: DAY }));
  state = JSON.parse(JSON.stringify(planToday({ cards: mixed, kind: 'slang', review, stored: state, today: DAY })));
  assert.deepEqual(kindsAhead(state), ['slang', 'slang']);
  assert.equal(state.done, 1);
  while (currentItem(state)) {
    ({ state, review } = rateCurrent({ state, review, rating: RATINGS.KNOW, today: DAY }));
    state = planToday({ cards: mixed, kind: 'slang', review, stored: state, today: DAY });
  }
  const all = planToday({ cards: mixed, review, stored: state, today: DAY });
  assert.deepEqual(kindsAhead(all).sort(), ['phrase', 'word', 'word']);
  assert.deepEqual(all.items.slice(all.pos).filter(item => item.repeat).map(item => item.id), ['id-0']);
  assert.equal(all.done, 3);
  assert.deepEqual(all.aside, []);
});

test('a newer list keeps the card on screen where it is', () => {
  const first = planToday({ cards: mixed.slice(0, 3), review: emptyReview(), stored: null, today: DAY });
  const next = planToday({ cards: mixed, review: emptyReview(), stored: first, today: DAY });
  assert.equal(currentItem(next).id, currentItem(first).id);
  assert.equal(remaining(next), 5);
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

// Just enough of a browser for the English side's storage.
function fakeBrowser(t) {
  const store = new Map();
  const copies = new Map();
  const events = [];
  const marks = new Set();
  globalThis.window = {
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, String(value)), removeItem: key => store.delete(key) },
    dispatchEvent: event => { events.push(event); }
  };
  globalThis.document = { documentElement: { toggleAttribute: (name, on) => (on ? marks.add(name) : marks.delete(name)) } };
  globalThis.CustomEvent = class { constructor(type, options) { this.type = type; this.detail = options?.detail; } };
  globalThis.caches = {
    open: async name => ({ put: async (path, response) => { copies.set(`${name} ${path}`, response); } }),
    match: async (path, { cacheName }) => copies.get(`${cacheName} ${path}`)?.clone(),
    delete: async name => [...copies.keys()].filter(key => key.startsWith(`${name} `)).map(key => copies.delete(key)).length > 0
  };
  t.after(() => { for (const name of ['window', 'document', 'CustomEvent', 'caches']) delete globalThis[name]; });
  return { store, copies, events, marks };
}

const { englishReview, ...GERMAN_PROGRESS } = PROGRESS_KEYS;
const germanKeys = [...Object.values(GERMAN_PROGRESS), ACTIVITY_KEY, TODAY_KEY, 'german-vocabulary-library-v1', 'gw-last-lesson-v1'];

test('signing out takes the clips of the saved sentences off the device too', async t => {
  const { copies } = fakeBrowser(t);
  const { keepEnglishCards, forgetEnglishCards } = await import('../src/lib/englishCards.js');
  await keepEnglishCards('me', [raw('a')]);
  await (await caches.open(VOICE_STORE)).put('/voice/en/word%20a', new Response('clip'));
  assert.equal(copies.size, 2);
  await forgetEnglishCards();
  assert.equal(copies.size, 0);
});

test('English practice leaves every German key byte for byte as it was', async t => {
  const { store } = fakeBrowser(t);
  const { keepEnglishCards, readEnglishCards, forgetEnglishCards } = await import('../src/lib/englishCards.js');
  const english = await import('../src/lib/englishReview.js');

  const german = emptyReview();
  german.words['haus-1'] = rateWord('haus-1', undefined, RATINGS.KNOW, { today: DAY, now: 1 });
  german.stars['haus-1'] = { on: true, t: 5 };
  for (const key of germanKeys) store.set(key, JSON.stringify({ marker: key }));
  store.set(PROGRESS_KEYS.review, JSON.stringify(encodeReview(german)));
  const before = new Map(germanKeys.map(key => [key, store.get(key)]));

  await keepEnglishCards('me', Array.from({ length: 6 }, (_, i) => raw(`id-${i}`)));
  const cards = await readEnglishCards('me');
  let review = english.readEnglishReview();
  let state = planToday({ cards, review, stored: english.readEnglishToday(), today: DAY });
  for (let i = 0; currentItem(state); i++) {
    const result = rateCurrent({ state, review, rating: Object.values(RATINGS)[i % 3], today: DAY });
    review = english.saveEnglishReview(result.review);
    state = result.state;
    english.saveEnglishToday(state);
  }
  english.readEnglishSnapshot(cards, 'word');
  await forgetEnglishCards();

  for (const [key, value] of before) assert.equal(store.get(key), value, key);
  assert.deepEqual([...store.keys()].filter(key => !before.has(key)).sort(), [EN_REVIEW_KEY, english.EN_TODAY_KEY].sort());
  assert.equal(Object.keys(english.readEnglishReview().words).length, 6);
  assert.ok(!germanKeys.includes(EN_REVIEW_KEY) && !germanKeys.includes(english.EN_TODAY_KEY));
});

// Runs loadEnglishCards the way useEnglishCards does and returns every state it went through.
async function load(englishCards, { user = { uid: 'me', email: 'me@x.test' }, list, start = englishCards.CARDS_LOADING, isCurrent }) {
  const seen = [];
  let state = start;
  await englishCards.loadEnglishCards({ user, list, isCurrent, update: change => { state = change(state); seen.push(state); } });
  return { seen, state };
}
const refuse = status => async () => { throw Object.assign(new Error('no'), { status }); };
const brief = state => [state.status, state.cards.length, state.stale, state.busy];

test('saved words are kept on this device and used when LangLoop cannot be reached', async t => {
  const { copies, marks, store } = fakeBrowser(t);
  const englishCards = await import('../src/lib/englishCards.js');
  const words = [raw('a'), raw('b', { kind: 'slang' }), raw('c', { language: 'de' })];

  const offline = await load(englishCards, { list: refuse(0) });
  assert.deepEqual(brief(offline.state), ['error', 0, false, false], 'nothing to fall back on yet');
  assert.equal(marks.size, 0);

  const first = await load(englishCards, { list: async () => words });
  assert.deepEqual(brief(first.state), ['ok', 2, false, false]);
  assert.doesNotMatch(await [...copies.values()][0].clone().text(), /"language":"de"/, 'only English is kept');
  assert.ok(marks.has('data-english'));
  assert.equal(store.size, 1, 'the cards stay out of localStorage, which the German progress needs');

  const later = await load(englishCards, { list: refuse(500) });
  assert.deepEqual(later.seen.map(brief), [['loading', 0, false, true], ['ok', 2, false, true], ['ok', 2, true, false]]);
  const back = await load(englishCards, { list: async () => [...words, raw('d')], start: later.state });
  assert.deepEqual(brief(back.state), ['ok', 3, false, false]);
  assert.deepEqual((await englishCards.readEnglishCards('me')).map(card => card.id), ['a', 'b', 'd']);
});

test('a copy belongs to one account and goes when that account is refused', async t => {
  const { copies, marks } = fakeBrowser(t);
  const englishCards = await import('../src/lib/englishCards.js');
  await englishCards.keepEnglishCards('me', [raw('a')]);
  assert.equal(await englishCards.readEnglishCards('someone-else'), null);
  const other = await load(englishCards, { user: { uid: 'someone-else', email: 'o@x.test' }, list: refuse(500) });
  assert.deepEqual(brief(other.state), ['error', 0, false, false]);

  // LangLoop answers 401 to an account that is not invited.
  const refused = await load(englishCards, { list: refuse(401) });
  assert.deepEqual(brief(refused.state), ['denied', 0, false, false]);
  assert.equal(refused.state.email, 'me@x.test');
  assert.deepEqual([copies.size, marks.size], [0, 0]);
});

test('an answer that arrives after signing out is not kept', async t => {
  const { copies, marks } = fakeBrowser(t);
  const englishCards = await import('../src/lib/englishCards.js');
  await load(englishCards, { list: async () => [raw('a')], isCurrent: () => false });
  assert.deepEqual([copies.size, marks.size], [0, 0]);
});

test('without Cache Storage reviewing still works', async t => {
  fakeBrowser(t);
  delete globalThis.caches;
  const englishCards = await import('../src/lib/englishCards.js');
  const { state } = await load(englishCards, { list: async () => [raw('a')] });
  assert.deepEqual(brief(state), ['ok', 1, false, false]);
  const again = await load(englishCards, { list: refuse(0), start: state });
  assert.deepEqual(brief(again.state), ['ok', 1, true, false], 'cards already on screen stay');
});

test('records of the made-up cards from the first version are dropped', async t => {
  const { store } = fakeBrowser(t);
  const english = await import('../src/lib/englishReview.js');
  const review = emptyReview();
  for (const id of ['sample-01', 'real-1']) review.words[id] = rateWord(id, undefined, RATINGS.KNOW, { today: DAY, now: 1 });
  review.settings.dayDone = { day: DAY, done: 2 };
  store.set(EN_REVIEW_KEY, JSON.stringify(encodeReview(review)));
  store.set(english.EN_TODAY_KEY, JSON.stringify({ day: DAY, goal: 15, items: [{ id: 'sample-01', kind: 'new' }], pos: 1, done: 1 }));
  assert.deepEqual(Object.keys(english.readEnglishReview().words), ['real-1']);
  assert.equal(english.readEnglishReview().settings.dayDone, undefined);
  assert.equal(english.readEnglishToday(), null);
  english.saveEnglishReview(english.readEnglishReview());
  assert.doesNotMatch(store.get(EN_REVIEW_KEY), /sample-/);
});

test('every way of having no cards is explained, and the empty page says how to start', () => {
  const notice = (status, cards = []) => cardsNotice({ status, cards, email: 'a@b.c' });
  assert.deepEqual(['signed-out', 'denied', 'error', 'ok'].map(status => notice(status).action), ['sign-in', 'switch', 'retry', 'open']);
  assert.match(notice('denied').body, /a@b\.c/);
  assert.equal(notice('ok').steps.length, 3);
  assert.equal(notice('ok', [{}]), null);
  assert.equal(notice('loading'), null);
});

test('the English page never records German activity', () => {
  for (const file of ['components/EnglishReviewApp.jsx', 'components/EnglishDashboard.jsx', 'components/review/SavedCard.jsx', 'components/review/ReviewParts.jsx', 'components/KindFilter.jsx', 'hooks/useEnglishCards.js', 'lib/englishCards.js', 'lib/englishReview.js', 'lib/savedReview.mjs']) {
    const source = readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
    assert.doesNotMatch(source, /answerCue|recordAnswer|recordLessonVisit|reviewBridge|PROGRESS_KEYS/, file);
  }
});
