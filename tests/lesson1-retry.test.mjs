import test from 'node:test';
import assert from 'node:assert/strict';
import { addRetry, indexOfWord, nextQuestion, previousQuestion } from '../src/lib/lessonRetry.mjs';
import * as retry from '../src/lib/lessonRetry.mjs';
import * as practice from '../src/lib/vocabPractice.mjs';
import * as vocabulary from '../src/lib/vocabulary.mjs';
import * as colors from '../src/lib/grammarColors.mjs';
import { createRoundTracker } from '../src/lib/roundTracker.mjs';
import { all, load, mount, ofClass, ofType, settle } from './mount.mjs';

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

test('skipping drops a second look, going back only puts it off', () => {
  const due = { keys: list, index: 4, overlay: 'a', retries: [{ key: 'a', wait: 0 }] };
  assert.deepEqual(nextQuestion({ ...due, shown: 'a', answered: false }), { index: 4, overlay: null, retries: [] });
  const back = previousQuestion(due);
  assert.deepEqual([back.index, back.overlay], [3, null]);
  assert.equal(nextQuestion({ keys: list, ...back, shown: 'd', answered: true }).overlay, 'a');
});

test('another mode stays with the word, or takes the next one it can ask', () => {
  assert.equal(indexOfWord(['a', 'c', 'e'], list, 'c'), 1);
  assert.equal(indexOfWord(['a', 'c', 'e'], list, 'd'), 2);
  assert.equal(indexOfWord(['a', 'c', 'e'], list, 'g'), 0, 'round the end');
  assert.equal(indexOfWord([], list, 'g'), 0);
  assert.equal(indexOfWord(['a'], list, 'unknown'), 0);
});

const word = (id, w, meaning, more = {}) => ({ id, article: '', word: w, meaning, pos: more.article ? 'noun' : 'verb', category: 'Gruppe 1', groupOrder: 0, errors: 0, ...more });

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

const UI_KEY = 'german-vocabulary-workspace-v1';
const LETTERS = [...'abcdefghijklmnop'];
const bankOf = letters => letters.map((letter, i) => word(`id-${letter}`, `${letter}wort`, `意思${letter}`, i % 2 ? { article: 'der' } : {}));

async function lesson(t, { bank = bankOf(LETTERS), ui = {} } = {}) {
  const box = new Map([[UI_KEY, { preset: 'custom', chapter: 'all', mode: 'learn', index: 0, filter: 'all', ...ui }]]);
  const recorded = [];
  const rounds = createRoundTracker();
  globalThis.window = { addEventListener() {}, removeEventListener() {} };
  globalThis.HTMLElement ??= class {};
  globalThis.document = { activeElement: null };
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: true, json: async () => [] });
  t.after(() => { delete globalThis.window; delete globalThis.document; globalThis.fetch = realFetch; });
  const names = ['ArrowLeft', 'ArrowRight', 'Check', 'CheckCircle', 'Download', 'MoreHorizontal', 'RotateCcw', 'Search', 'Settings2', 'Star', 'Upload', 'Volume2', 'X', 'XCircle', 'UmlautKeys', 'VocabPicker', 'SpeakButton', 'RoundPill', 'RoundResult', 'LessonMenu'];
  let words = bank;
  const { default: VocabularyTrainer } = await load('components/VocabularyTrainer.jsx', {
    ...Object.fromEntries(names.map(name => [name, name])), ...retry, ...practice, ...vocabulary, ...colors,
    PROGRESS_KEYS: { lesson1Words: 'words', lesson1Stats: 'stats' }, isReviewRequested: () => false,
    readJSON: (key, fallback) => box.get(key) ?? fallback, writeJSON: (key, value) => box.set(key, value),
    useGermanSpeech: () => ({ voices: [], speak() {}, speechMessage: '' }), useSwipe: () => ({}),
    useStoredProgress: () => [words, next => { words = typeof next === 'function' ? next(words) : next; }],
    archiveProgress: () => ({}), alignSavedWords: async list => list, secondArticles: async () => w => w, loadLevelPresets: async () => [], loadLevelWords: async () => [],
    migrateLessonProgress: async () => {}, mergeImportedReview() {}, readStoredReview: () => null,
    recordLessonPractice: (w, outcome) => recorded.push([w.id, outcome.correct]),
    answerCue: (correct, label) => rounds.record(correct, label), ignorePracticeKey: () => false, playAnswerSound() {}, useAnswerShortcuts() {}, useRevealOnShow: () => ({ current: null })
  });
  const page = mount(() => VocabularyTrainer());
  await settle(); await settle();
  const card = () => all(page.out, element => element.type?.name === 'FlashCard')[0]?.props;
  const text = tree => (Array.isArray(tree) ? tree.map(text).join('') : tree?.props ? text(tree.props.children) : tree === null || tree === undefined || typeof tree === 'boolean' ? '' : String(tree));
  const own = {
    page, recorded, word: id => words.find(w => w.id === `id-${id}`), ui: () => box.get(UI_KEY),
    card, letter: () => card()?.word.id.slice(3),
    rate(known) { if (known && !card().flipped) card().onFlip(); card().onRate(known); },
    mode(label) { all(page.out, ofType('button')).find(b => text(b) === label).props.onClick(); },
    filter(label) { own.mode(label); },
    result: () => all(page.out, ofType('RoundResult'))[0]?.props,
    meta: () => text(all(page.out, ofClass('vocab-card-meta'))[0]),
    title: () => text(all(page.out, ofType('h3'))[0]),
    type(value) { all(page.out, ofType('input')).find(i => i.props.id === 'vocab-answer').props.onChange({ target: { value } }); all(page.out, ofType('form'))[0].props.onSubmit({ preventDefault() {} }); },
    feedback: () => text(all(page.out, ofClass('vocab-feedback'))[0]),
    next() { all(page.out, ofClass('vocab-primary'))[0].props.onClick(); }
  };
  return own;
}

test('page: 還不熟 brings the card back after three others, and knowing it then keeps the review mark', async t => {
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
  page.filter('全部');
  for (let i = 0; i < 6; i++) page.rate(true);
  assert.equal(page.letter(), 'g');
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
  page.mode('字卡');
  page.rate(true);
  assert.equal(page.letter(), 'e'); // no article
  page.mode('冠詞');
  assert.equal(page.title(), 'fwort');
  page.mode('字卡');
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
