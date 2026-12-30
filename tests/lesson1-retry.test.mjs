import test from 'node:test';
import assert from 'node:assert/strict';
import { addRetry, indexOfWord, nextQuestion, previousQuestion } from '../src/lib/lessonRetry.mjs';
import * as retry from '../src/lib/lessonRetry.mjs';
import * as practice from '../src/lib/vocabPractice.mjs';
import * as vocabulary from '../src/lib/vocabulary.mjs';
import { LETTERS, lesson, word } from './lesson-page.mjs';

/* ---------- The rules ---------- */

// Goes through `keys` answering `wrong` words wrong the first time; returns what was asked.
function play(keys, wrong, { steps = 12, loop = true, start = 0 } = {}) {
  let place = { index: start, overlay: null, retries: [] };
  const asked = [];
  const missed = new Set();
  while (asked.length < steps && !place.finished) {
    const shown = place.overlay || keys[place.index];
    asked.push(place.overlay ? `${shown}!` : shown);
    const bad = wrong.includes(shown) && !missed.has(shown);
    if (bad) missed.add(shown);
    const retries = bad ? addRetry(place.retries, shown) : retry.dropRetry(place.retries, shown);
    place = nextQuestion({ keys, ...place, retries, shown, answered: true, loop });
  }
  return asked.join(' ');
}
const list = [...'abcdefgh'];

test('a missed word is asked again after three others, and the order goes on where it was', () => {
  assert.equal(play(list, ['a'], { steps: 7 }), 'a b c d a! e f');
  assert.equal(play(list, ['a', 'b'], { steps: 8 }), 'a b c d a! b! e f');
  assert.equal(play(list, ['h'], { steps: 6, start: 6 }), 'g h a b c h!');
});

test('in a short list the word simply comes round again and is not asked twice in a row', () => {
  assert.equal(play(['a', 'b'], ['a'], { steps: 5 }), 'a b a b a');
  assert.equal(play(['a'], ['a'], { steps: 3 }), 'a a a');
});

test('a run that ends asks what is still open before it finishes', () => {
  assert.equal(play(['a', 'b'], ['a', 'b'], { loop: false }), 'a b a! b!');
  assert.equal(play(['a', 'b', 'c'], [], { loop: false }), 'a b c');
});

test('skipping drops a second look, unless the word came up with 上一個', () => {
  const due = { keys: list, index: 4, overlay: 'a', retries: [{ key: 'a', wait: 0 }], shown: 'a', answered: false };
  assert.deepEqual(nextQuestion(due), { index: 4, overlay: null, retries: [] });
  assert.deepEqual(nextQuestion({ ...due, back: true }), { index: 4, overlay: null, retries: [{ key: 'a', wait: 2 }] });
});

test('skipping a word that was only introduced puts its first question off once', () => {
  const skip = { keys: list, index: 4, overlay: 'a', retries: [{ key: 'a', wait: 0, first: true }], shown: 'a', answered: false };
  const next = nextQuestion(skip);
  assert.deepEqual(next, { index: 4, overlay: null, retries: [{ key: 'a', wait: 2, first: true, skipped: true }] });
  assert.deepEqual(nextQuestion({ ...skip, retries: next.retries }).retries, []);
});

test('going back with nothing shown before takes the word that stands before the one on screen', () => {
  const back = state => { const { index, overlay } = previousQuestion({ keys: list, retries: [], ...state }); return [index, overlay]; };
  assert.deepEqual(back({ index: 4 }), [3, null]);
  assert.deepEqual(back({ index: 0 }), [7, null], 'round the start');
  assert.deepEqual(back({ index: 6, overlay: 'c' }), [1, null]);
  assert.deepEqual(back({ index: 6, overlay: 'gone' }), [5, null], 'a word that left the range');
  assert.deepEqual([back({ index: 0, loop: false }), back({ index: 3, overlay: 'a', loop: false })], [[0, null], [3, 'a']], 'a run stays at its first card');
  // The second look left behind is due again on the way forward.
  const left = previousQuestion({ keys: list, index: 6, overlay: 'c', retries: [{ key: 'c', wait: 2 }] });
  assert.deepEqual(left.retries, [{ key: 'c', wait: 0 }]);
});

test('going back shows the word seen last, and the order goes on where it was', () => {
  const at = { keys: list, index: 4, retries: [], shown: 'e', answered: false };
  const back = retry.backTo('a', at);
  assert.deepEqual(back, { index: 4, overlay: 'a', retries: [] });
  assert.deepEqual(nextQuestion({ keys: list, ...back, shown: 'a', answered: true }), { index: 4, overlay: null, retries: [] });
  assert.equal(retry.backTo('d', { ...at, answered: true }).index, 5, 'an answered word is not asked again on the way forward');
  assert.equal(retry.backTo('h', { ...at, index: 7, shown: 'h', answered: true }).index, 0, 'round the end');
  assert.deepEqual(retry.backTo('b', { keys: ['a', 'b'], index: 1, retries: [], shown: 'b', answered: true, loop: false }), { index: 2, overlay: 'b', retries: [] });
  // The second look left behind is still due; one that was answered wrong just now waits its three cards.
  const over = { ...at, overlay: 'a', retries: [{ key: 'a', wait: 3 }], shown: 'a' };
  assert.deepEqual([false, true].map(answered => retry.backTo('d', { ...over, answered }).retries[0].wait), [0, 3]);
});

test('another mode stays with the word, or takes the next one it can ask', () => {
  assert.equal(indexOfWord(['a', 'c', 'e'], list, 'c'), 1);
  assert.equal(indexOfWord(['a', 'c', 'e'], list, 'd'), 2);
  assert.equal(indexOfWord(['a', 'c', 'e'], list, 'g'), 0, 'round the end');
  assert.equal(indexOfWord([], list, 'g'), 0);
  assert.equal(indexOfWord(['a'], list, 'unknown'), 0);
});

test('graded banks are practised in a fixed mixed order inside unchanged groups; the dictionary keeps the alphabet', () => {
  const bank = [...'abcdefghijkl'].map((letter, i) => word(`id-${letter}`, letter, letter, { category: i < 6 ? '居家 1' : '飲食', groupOrder: i < 6 ? 0 : 1 }));
  const mixed = vocabulary.practiceOrder(bank, { preset: 'level-A1', mode: 'learn' });
  assert.notDeepEqual(mixed, bank);
  assert.deepEqual(mixed, vocabulary.practiceOrder(bank, { preset: 'level-A1', mode: 'spell' }));
  assert.deepEqual(vocabulary.chaptersFor(mixed), vocabulary.chaptersFor(bank));
  assert.deepEqual(mixed.slice(0, 6).map(w => w.id).sort(), bank.slice(0, 6).map(w => w.id));
  assert.equal(vocabulary.practiceOrder(bank, { preset: 'level-A1', mode: 'list' }), bank);
  assert.equal(vocabulary.practiceOrder(bank, { preset: 'schritte-b1-1', mode: 'learn' }), bank);
});

test('a wrong answer that is another word of the bank is named', () => {
  const bank = [word('1', 'Tisch', '桌子', { article: 'der' }), word('2', 'Stuhl', '椅子', { article: 'der' }), word('3', 'Band', '冊', { article: 'der' }),
    word('4', 'Band', '樂團', { article: 'die' }), word('5', 'schon', '已經'), word('6', 'schön', '漂亮'), word('7', 'essen', '吃'), word('8', 'Essen', '食物', { article: 'das' })];
  const by = id => bank.find(w => w.id === id);
  const typed = (text, id, expected = practice.productionAnswer(by(id))) => practice.typedOtherWord(bank, text, by(id), practice.checkTyped(expected, text).reason)?.id ?? null;
  assert.equal(typed('der Stuhl', '1'), '2');
  assert.equal(typed('Stuhl', '1'), '2');
  assert.equal(typed('die stuhl', '1'), '2');
  assert.equal(typed('die Band', '3'), '4', 'the article tells them apart');
  assert.equal(typed('schon', '6'), '5', 'the umlaut makes it another word');
  assert.equal(typed('essen', '8'), '7');
  assert.equal(typed('Tisch', '1'), null, 'only the article is missing');
  assert.equal(typed('die Tisch', '1'), null);
  assert.equal(typed('tisch', '1'), null);
  assert.equal(typed('Quatsch', '1'), null);
  assert.equal(typed('Stuhl', '1', 'Tische'), '2', 'the gap of a sentence');
  assert.equal(typed('Tisch', '1', 'Tische'), null, 'the word asked for, only not in the right form');
});

/* ---------- The page ---------- */

test('page: a wrong choice brings the word back after three others, and knowing it then keeps the review mark', async t => {
  const page = await lesson(t);
  const seen = [];
  for (const known of [false, true, true, true]) { seen.push(page.letter()); page.rate(known); }
  assert.deepEqual(seen, ['a', 'b', 'c', 'd']);
  assert.equal(page.letter(), 'a');
  assert.match(page.meta(), /再考一次/);
  page.rate(true);
  assert.equal(page.word('a').errors, 1);
  assert.equal(page.letter(), 'e');
  assert.deepEqual(page.recorded, [['id-a', false], ['id-b', true], ['id-c', true], ['id-d', true]], 'the second look is not recorded for the daily review');
});

test('page: another filter forgets the words waiting for a second look', async t => {
  const page = await lesson(t);
  page.rate(false);
  page.filter('待複習');
  assert.equal(page.letter(), 'a');
  page.filter('全部');
  assert.equal(page.play(6), 'b c d e f g');
});

test('page: the text under a second look says what really happens to the mark', async t => {
  const page = await lesson(t, { ui: { mode: 'produce' } });
  page.type('falsch');
  assert.match(page.feedback(), /已加入待複習清單，等一下會再考一次/);
  page.next();
  for (const letter of ['b', 'c', 'd']) {
    page.type(practice.productionAnswer(page.word(letter)));
    assert.doesNotMatch(page.feedback(), /待複習/);
    page.next();
  }
  assert.equal(page.title(), '意思a');
  page.type('awort');
  assert.match(page.feedback(), /先留在待複習清單/);
  assert.equal(page.word('a').errors, 1);
});

test('page: 重練這幾個字 takes the round\'s missed words, then returns to the place it left', async t => {
  const page = await lesson(t);
  for (let i = 0; i < 10; i++) page.rate(page.letter() !== 'a' && page.letter() !== 'c');
  const result = page.result();
  assert.equal(result.missed, 2);
  const place = page.ui().index;
  result.onRetry();
  assert.match(page.meta(), /重練這幾個字 · 1 \/ 2/);
  assert.equal(page.letter(), 'a');
  page.rate(true);
  assert.equal(page.letter(), 'c');
  page.rate(true);
  assert.equal(page.ui().index, place);
  assert.equal(page.letter(), LETTERS[place]);
  assert.ok(page.word('a').errors > 0);
});

test('page: a round without mistakes offers nothing to repeat', async t => {
  const page = await lesson(t);
  for (let i = 0; i < 10; i++) page.rate(true);
  assert.equal(page.result().missed, 0);
});

test('page: changing the mode keeps the word, or goes to the next one the mode can ask', async t => {
  const page = await lesson(t, { ui: { index: 3 } });
  assert.equal(page.letter(), 'd');
  page.mode('中→德');
  assert.equal(page.title(), '意思d');
  page.mode('四選一');
  page.rate(true);
  assert.equal(page.letter(), 'e'); // no article
  page.mode('冠詞');
  assert.equal(page.title(), 'fwort');
  page.mode('四選一');
  assert.equal(page.letter(), 'f');
});

test('page: a wrong answer that is another word of the bank is explained', async t => {
  const page = await lesson(t, { ui: { mode: 'produce', index: 1 } });
  page.type('der dwort');
  assert.match(page.feedback(), /你打的是 der dwort，意思是「意思d」。/);
});

test('page: a graded bank already stored on this device is mixed at once', async t => {
  const page = await lesson(t, { ui: { preset: 'level-A1' } });
  const order = [];
  for (let i = 0; i < 9; i++) { order.push(page.letter()); page.rate(true); }
  assert.notDeepEqual(order, LETTERS.slice(0, 9));
  assert.equal(new Set(order).size, 9);
});
