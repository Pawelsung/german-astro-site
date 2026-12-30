// 「字的組成」: the family file against the lexicon, the rules it is built by, and the block on the cards.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildFamilies, readMorph } from '../tools/lexicon/build-families.mjs';
import { familyIndex, wordParts } from '../src/lib/wordParts.mjs';
import { all, load, mount, ofType } from './mount.mjs';

const json = path => JSON.parse(readFileSync(new URL(`../src/data/lexicon/${path}`, import.meta.url), 'utf8'));
const data = json('site/families.json');
const { entries } = json('lexicon.graded.json');
const rows = new Map(json('site/index.json').map(row => [row[0], row]));
const details = Object.assign({}, ...['A1', 'A2', 'B1', 'B2', 'C1'].map(level => json(`site/${level}.json`)));
const morph = readMorph();

test('every id in the family file is a word of the lexicon, worded as there', () => {
  const members = Object.values(data.families).flatMap(([, list]) => list);
  assert.ok(Object.keys(data.verbs).length > 200 && members.length > 300);
  for (const id of Object.keys(data.verbs)) assert.equal(rows.get(id)?.[5], 'verb', id);
  for (const [id, word, meaning] of members) {
    assert.equal(rows.get(id)?.[2], word, id);
    assert.equal(details[id][1], meaning, id);
  }
  const ids = members.map(([id]) => id);
  assert.equal(new Set(ids).size, ids.length, 'a word belongs to one family only');
  for (const id of Object.keys(data.verbs)) assert.ok(ids.includes(id), `${id} is shown but in no family`);
});

test('the family file is what the builder makes of the lexicon now, and no verb is left unjudged', () => {
  const { site, unjudged } = buildFamilies(entries, morph);
  assert.deepEqual(data, site, 'run node tools/lexicon/build-families.mjs');
  assert.deepEqual(unjudged, [], 'add them to tools/lexicon/morph/verbs.json');
});

test('verbs whose meaning went its own way show nothing', () => {
  const familyOf = familyIndex(data);
  for (const id of Object.values(morph.excluded).flat()) {
    assert.equal(data.verbs[id], undefined, id);
    if (!morph.families[rows.get(id)[2]]) assert.equal(familyOf.has(id), false, id);
  }
  for (const id of ['bekommen', 'gefallen', 'aufhoeren']) assert.equal(wordParts(data, id), null, id);
});

test('what is shown can be read: every prefix has short meanings, all of them used, and every base one', () => {
  const used = new Set(Object.values(data.verbs).map(([prefix, at]) => `${prefix}:${at}`));
  for (const [prefix, senses] of Object.entries(data.prefixes)) {
    assert.equal(new Set(senses).size, senses.length, prefix);
    senses.forEach((sense, at) => {
      assert.match(sense, /^[^；。\s]{1,10}$/, `${prefix}: ${sense}`);
      assert.ok(used.has(`${prefix}:${at}`), `${prefix}: ${sense} belongs to no verb`);
    });
  }
  // Shown in brackets itself: nehmen（拿）.
  for (const [base, [meaning]] of Object.entries(data.families)) assert.match(meaning, /^[^（）()]+$/, base);
});

test('a mistake in the judgements stops the build', () => {
  const lexicon = [
    { id: 'machen', pos: 'verb', word: 'machen', level: 'A1', meanings: ['做'] },
    { id: 'aufmachen', pos: 'verb', word: 'aufmachen', level: 'A1', meanings: ['打開'] },
    { id: 'zumachen', pos: 'verb', word: 'zumachen', level: 'A2', meanings: ['關上'] },
    { id: 'der-macher', pos: 'noun', word: 'Macher', level: 'B1', meanings: ['實踐者'] }
  ];
  const good = { prefixes: { auf: ['打開'], zu: ['關上'] }, bases: {}, families: { machen: { aufmachen: ['auf', '打開'] } }, excluded: { 分家: ['zumachen'] } };
  assert.deepEqual(buildFamilies(lexicon, good).site.families, { machen: ['做', [['machen', 'machen', '做'], ['aufmachen', 'aufmachen', '打開']]] });
  assert.deepEqual(buildFamilies(lexicon, { ...good, excluded: {} }).unjudged, ['zumachen']);
  const fails = (change, message) => assert.throws(() => buildFamilies(lexicon, { ...good, ...change }), message);
  fails({ families: { machen: { gone: ['auf', '打開'] } } }, /gone: no such verb/);
  fails({ families: { machen: { 'der-macher': ['auf', '打開'] } } }, /der-macher: no such verb/);
  fails({ families: { machen: { zumachen: ['auf', '打開'] } }, excluded: {} }, /zumachen is not auf \+ machen/);
  fails({ families: { machen: { aufmachen: ['auf', '往上'] } } }, /auf has no sense 往上/);
  fails({ families: { machen: { aufmachen: ['auf', '打開', '關上'] } } }, /關上 is not in 打開/);
  fails({ excluded: { 分家: ['aufmachen', 'zumachen'] } }, /aufmachen: judged twice/);
  fails({ excluded: { 分家: ['zumachen', 'gone'] } }, /gone: excluded, but not in the lexicon/);
  fails({ bases: { gehen: '走' } }, /gehen: has a meaning but no family/);
  assert.throws(() => buildFamilies(lexicon.slice(1), good), /machen: no meaning in the lexicon/);
});

test('a prefixed verb gives its parts, a base only its family, any other word nothing', () => {
  const opened = wordParts(data, 'aufmachen');
  assert.deepEqual([opened.prefix, opened.sense, opened.base, opened.baseMeaning, opened.part], ['auf', '打開', 'machen', '做', '']);
  assert.ok(opened.others.includes('往上、起來') && !opened.others.includes('打開'));
  assert.ok(opened.family.some(verb => verb.word === 'zumachen' && verb.meaning === '關上') && !opened.family.some(verb => verb.id === 'aufmachen'));
  // The base stands in the line above, so the list leaves it out; a verb may then have no list at all.
  assert.ok(!opened.family.some(verb => verb.word === 'machen'));
  assert.deepEqual(wordParts(data, 'beachten').family, []);
  for (const id of Object.keys(data.verbs)) assert.ok(wordParts(data, id).family.every(verb => verb.word !== wordParts(data, id).base), id);
  assert.deepEqual(Object.keys(wordParts(data, 'machen')), ['family']);
  // Its base is itself a prefixed verb: the family is the one of zahlen.
  assert.deepEqual([wordParts(data, 'abbezahlen').base, wordParts(data, 'abbezahlen').baseMeaning], ['bezahlen', '付款']);
  assert.ok(wordParts(data, 'abbezahlen').family.some(verb => verb.id === 'zahlen'));
  for (const none of [wordParts(data, 'der-tisch'), wordParts(data, 'own word|import'), wordParts(null, 'aufmachen'), wordParts(undefined, 'machen')]) assert.equal(none, null);
  assert.equal(familyIndex(null).size, 0);
});

test('the block is closed at first, and its keys and clicks do not turn the card', async () => {
  const { default: WordParts } = await load('components/review/WordParts.jsx', { wordParts });
  const show = id => mount(() => WordParts({ data, id })).out;
  assert.equal(show('der-tisch'), null);
  const block = show('aufmachen');
  const [details] = all(block, ofType('details'));
  assert.ok(!details.props.open);
  assert.equal(all(block, ofType('dl')).length, 1);
  assert.equal(all(show('beachten'), ofType('dl')).length, 0, 'no heading over an empty list');
  let stopped = 0;
  details.props.onKeyDown({ key: 'Enter', stopPropagation() { stopped++; } });
  details.props.onKeyDown({ key: '1', stopPropagation() { stopped++; } });
  assert.equal(stopped, 1);
  let blurred = 0;
  const [summary] = all(block, ofType('summary'));
  for (const detail of [0, 1]) summary.props.onClick({ detail, currentTarget: { blur() { blurred++; } } });
  assert.equal(blurred, 1, 'opened with the keyboard it keeps the focus');
  assert.equal(all(show('machen'), ofType('summary'))[0].props.children[0], '同家族的字', 'a base is not made of parts');
});

test('a new word is introduced with its parts, before what lesson 1 adds', async () => {
  const { default: IntroCard } = await load('components/review/IntroCard.jsx', { KEY_PAUSE: 350, useAnswerShortcuts() {}, WordCard: 'WordCard', WordParts: 'WordParts' });
  const page = mount(() => IntroCard({ row: rows.get('aufmachen'), detail: details.aufmachen, families: data, speak() {}, onNext() {}, extra: 'extra' }));
  const [parts, extra] = all(page.out, ofType('WordCard'))[0].props.extra.props.children;
  assert.deepEqual([parts.type, parts.props.data, parts.props.id, extra], ['WordParts', data, 'aufmachen', 'extra']);
});

async function openBridge() {
  const names = ['readJSON', 'writeJSON', 'applyLessonAnswer', 'decodeReview', 'encodeReview', 'mergeReview', 'queueNewWords', 'migrateLegacyWords', 'importLangLoopWords',
    'alignSavedWords', 'levelPresets', 'levelWords'];
  return load('lib/reviewBridge.js', {
    ...Object.fromEntries(names.map(name => [name, () => ({ review: {}, added: [] })])), buildResolver: () => () => null, familyIndex, PROGRESS_KEYS: {},
    indexUrl: 'index', a1Url: 'A1', a2Url: 'A2', b1Url: 'B1', b2Url: 'B2', c1Url: 'C1', familiesUrl: 'families'
  });
}

test('without the family file the review still opens; pages that only need the words never ask for it', async t => {
  const asked = [];
  let broken = true;
  t.mock.method(console, 'error', () => {});
  t.mock.method(globalThis, 'fetch', async url => {
    asked.push(url);
    if (url === 'families' && broken) throw new Error('offline');
    return { ok: true, json: async () => (url === 'families' ? data : [...rows.values()]) };
  });
  const bridge = await openBridge();
  await bridge.learnFromMap([]);
  assert.deepEqual(asked, ['index']);
  const first = await bridge.loadLessonLexicon();
  assert.deepEqual([first.families, first.familyOf.size, first.rows.size], [null, 0, rows.size]);
  assert.equal(await bridge.loadLessonLexicon(), first, 'the same object while nothing new has arrived');
  broken = false;
  const second = await bridge.loadLessonLexicon();
  assert.equal(second.familyOf.get('aufmachen'), 'machen');
  assert.equal(await bridge.loadLessonLexicon(), second);
  assert.equal((await bridge.loadLexicon()).families, data);
});

test('a family file that never comes holds the review up once, for three seconds; when it does come it is used', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let arrive;
  t.mock.method(globalThis, 'fetch', url => (url === 'families'
    ? new Promise(resolve => { arrive = () => resolve({ ok: true, json: async () => data }); })
    : Promise.resolve({ ok: true, json: async () => [...rows.values()] })));
  const turns = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };
  const bridge = await openBridge();
  const after = async ms => {
    let found;
    bridge.loadLessonLexicon().then(result => { found = result; });
    await turns();
    if (ms) { t.mock.timers.tick(ms - 1); await turns(); assert.equal(found, undefined); }
    t.mock.timers.tick(1);
    await turns();
    return found;
  };
  const first = await after(3000);
  assert.deepEqual([first.families, first.rows.size], [null, rows.size]);
  assert.equal(await after(0), first, 'the next word does not wait again');
  arrive();
  await turns();
  assert.equal((await bridge.loadLessonLexicon()).families, data);
  assert.equal(globalThis.fetch.mock.calls.filter(call => call.arguments[0] === 'families').length, 1, 'asked for once');
});
