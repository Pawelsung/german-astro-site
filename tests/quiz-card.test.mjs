// The question card on its own: what counts as an answer, and what may close the explanation.
import test from 'node:test';
import assert from 'node:assert/strict';
import { optionText } from '../src/lib/confusables.mjs';
import { nounGender } from '../src/lib/grammarColors.mjs';
import { wordSize } from '../src/lib/wordSize.mjs';
import { all, load, mount, ofClass, ofType } from './mount.mjs';

const PAUSE = 350;
const parts = Object.fromEntries(['CheckCircle', 'XCircle', 'ChoiceOptions', 'SpeakButton', 'RatingButtons', 'WordArticle', 'WordExample', 'WordFacts', 'WordParts'].map(name => [name, name]));
// [id, article, word, level, topic, pos]
const rows = new Map([
  ['tisch', 'der', 'Tisch', 'noun'], ['leute', 'die', 'Leute', 'noun'], ['weil', '', 'weil', 'conjunction'], ['gehen', '', 'gehen', 'verb']
].map(([id, article, word, pos]) => [id, [id, article, word, 'A1', '', pos]]));
const details = { tisch: ['Tische', '桌子'], leute: ['(只有複數)', '人們'], weil: ['', '因為（引導從句）'], gehen: ['', '去'] };

async function card(t, id, again = false) {
  let keys;
  const clock = { now: 1_000_000 };
  t.mock.method(Date, 'now', () => clock.now);
  const calls = [];
  const { default: QuizCard } = await load('components/review/QuizCard.jsx', {
    ...parts, KEY_PAUSE: PAUSE, CONFIRM_BUTTONS: ['confirm'], POS_LABELS: { noun: '名詞' }, optionText, nounGender, wordSize,
    useAnswerShortcuts: options => { keys = options; }, useRevealOnShow: () => ({ current: null })
  });
  let picked = null;
  const render = () => QuizCard({
    id, options: [...rows.keys()], picked, again, rows, details, families: 'families', speak() {}, misses: 0, articleNoted: false,
    onChoose: option => { calls.push(['choose', option]); picked = option; page.render(); },
    onRate: rating => calls.push(['rate', rating]), onNext: () => calls.push(['next']), onNoteArticle() {}
  });
  const page = mount(render);
  const text = type => all(page.out, ofClass(type)).map(node => JSON.stringify(node.props.children)).join();
  return {
    clock, calls, keys: () => keys, text, parts: () => all(page.out, ofType('WordParts')).map(node => [node.props.data, node.props.id]), choices: () => all(page.out, ofType('ChoiceOptions'))[0].props,
    rating: () => all(page.out, ofType('RatingButtons'))[0]?.props, next: () => all(page.out, ofClass('calm-primary'))[0]?.props,
    article: () => all(page.out, ofClass('calm-link'))[0]
  };
}

test('a tap meant for the card before is not an answer', async t => {
  const page = await card(t, 'tisch');
  page.choices().onChoose('gehen');
  page.clock.now += PAUSE - 1;
  page.keys().onSelect('gehen');
  assert.deepEqual(page.calls, []);
  page.clock.now += 1;
  page.choices().onChoose('gehen');
  page.choices().onChoose('tisch');
  assert.deepEqual(page.calls, [['choose', 'gehen']]);
});

test('the second half of a double tap or key press leaves the explanation open', async t => {
  for (const [option, close] of [['gehen', page => page.next().onClick()], ['gehen', page => page.keys().onNext()], ['tisch', page => page.rating().onRate(1)]]) {
    const page = await card(t, 'tisch');
    page.clock.now += PAUSE;
    page.choices().onChoose(option);
    page.clock.now += PAUSE - 1;
    close(page);
    assert.equal(page.calls.length, 1);
    page.clock.now += 1;
    close(page);
    assert.equal(page.calls.length, 2);
  }
});

test('what the word is made of comes with the explanation, not with the question', async t => {
  const page = await card(t, 'gehen');
  assert.deepEqual(page.parts(), []);
  page.clock.now += PAUSE;
  page.choices().onChoose('tisch');
  assert.deepEqual(page.parts(), [['families', 'gehen']]);
});

test('a right answer asks whether it was known, a second look simply goes on', async t => {
  const first = await card(t, 'tisch');
  first.clock.now += PAUSE;
  first.choices().onChoose('tisch');
  assert.ok(first.rating());
  assert.equal(first.next(), undefined);
  assert.equal(first.keys().onNext, undefined, 'Enter must not choose between 會了 and 猜的');
  assert.match(first.text('calm-hint'), /還是猜的/);
  const second = await card(t, 'tisch', true);
  second.clock.now += PAUSE;
  second.choices().onChoose('tisch');
  assert.equal(second.rating(), undefined);
  second.clock.now += PAUSE;
  second.keys().onNext();
  assert.deepEqual(second.calls.at(-1), ['next']);
  assert.doesNotMatch(second.text('calm-hint'), /還是猜的/);
});

test('the article is only asked for where there is one to know', async t => {
  for (const [id, expected] of [['tisch', true], ['leute', false], ['weil', false]]) {
    const page = await card(t, id);
    assert.equal(/順便想一下冠詞/.test(page.text('calm-hint')), expected, id);
    page.clock.now += PAUSE;
    page.choices().onChoose(id);
    assert.equal(!!page.article(), expected, id);
  }
  const page = await card(t, 'weil');
  assert.equal(page.choices().formatOption('weil'), '因為');
});
