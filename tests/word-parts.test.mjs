// 「字的組成」: the family file against the lexicon, the rules it is built by, and the block on the cards.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildFamilies, readMorph, readNouns } from '../tools/lexicon/build-families.mjs';
import { buildCompounds, compoundNouns } from '../tools/lexicon/compounds.mjs';
import { familyIndex, wordParts } from '../src/lib/wordParts.mjs';
import { all, load, mount, ofType } from './mount.mjs';

const json = path => JSON.parse(readFileSync(new URL(`../src/data/lexicon/${path}`, import.meta.url), 'utf8'));
const data = json('site/families.json');
const { entries } = json('lexicon.graded.json');
const rows = new Map(json('site/index.json').map(row => [row[0], row]));
const details = Object.assign({}, ...['A1', 'A2', 'B1', 'B2', 'C1'].map(level => json(`site/${level}.json`)));
const morph = readMorph();
const nouns = readNouns();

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
  assert.ok(Object.keys(data.nouns).length > 400);
  for (const [id, [word, meaning, first, atFirst, second, atSecond]] of Object.entries(data.nouns)) {
    const [, article, bare, , , pos] = rows.get(id);
    assert.deepEqual([word, meaning, pos], [[article, bare].filter(Boolean).join(' '), details[id][1], 'noun'], id);
    assert.ok(data.parts[first][1][atFirst] && data.parts[second][1][atSecond], id);
  }
  for (const [id, [word]] of Object.entries(data.parts)) assert.equal(rows.get(id)?.[2], word, id);
  assert.deepEqual(data.unlisted, Object.keys(data.nouns).filter(id => !rows.get(id)[6]));
});

test('the family file is what the builder makes of the lexicon now, and no word is left unjudged', () => {
  const verbs = buildFamilies(entries, morph);
  const compounds = buildCompounds(entries, nouns);
  assert.deepEqual(data, { ...verbs.site, ...compounds.site }, 'run node tools/lexicon/build-families.mjs');
  assert.deepEqual(Object.keys(data.nouns), Object.keys(compounds.site.nouns), 'in the order they are listed');
  assert.deepEqual(verbs.unjudged, [], 'add them to tools/lexicon/morph/verbs.json');
  assert.deepEqual(compounds.unjudged, [], 'add them to tools/lexicon/morph/nouns.json');
});

test('verbs whose meaning went its own way show nothing', () => {
  const familyOf = familyIndex(data);
  for (const id of Object.values(morph.excluded).flat()) {
    assert.equal(data.verbs[id], undefined, id);
    if (!morph.families[rows.get(id)[2]]) assert.equal(familyOf.has(id), false, id);
  }
  for (const id of ['bekommen', 'gefallen', 'aufhoeren']) assert.equal(wordParts(data, id), null, id);
});

test('what is shown can be read: every part of a compound and every prefix has short meanings, all of them used, and every base one', () => {
  const used = new Set(Object.values(data.verbs).map(([prefix, at]) => `${prefix}:${at}`));
  for (const [prefix, senses] of Object.entries(data.prefixes)) {
    assert.equal(new Set(senses).size, senses.length, prefix);
    senses.forEach((sense, at) => {
      assert.match(sense, /^[^；。\s]{1,10}$/, `${prefix}: ${sense}`);
      assert.ok(used.has(`${prefix}:${at}`), `${prefix}: ${sense} belongs to no verb`);
    });
  }
  for (const [id, [, senses]] of Object.entries(data.parts)) {
    assert.equal(new Set(senses).size, senses.length, id);
    for (const sense of senses) assert.match(sense, /^[^（）()；;/。\s]{1,10}$/, `${id}: ${sense}`);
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

test('nouns whose meaning went its own way, or that are no compounds, show no parts', () => {
  for (const id of Object.values(nouns.excluded).flat()) assert.equal(data.nouns[id], undefined, id);
  for (const id of ['der-feierabend', 'der-buergersteig', 'die-badehose']) assert.equal(wordParts(data, id), null, id);
  assert.equal(wordParts(data, 'die-hochzeit').compound, null, 'only what is made with it: Hochzeitstag');
});

test('a noun is read as two words of the lexicon by its spelling', () => {
  const noun = (id, word, plural) => ({ id, pos: 'noun', word, plural });
  const readings = (compound, ...others) => compoundNouns([noun('x', compound), ...others]).x || [];
  const [time, book] = [noun('zeit', 'Zeit', 'die Zeiten'), noun('buch', 'Buch', 'die Bücher')];
  for (const [compound, first, second] of [
    ['Uhrzeit', noun('a', 'Uhr'), time], ['Arbeitszeit', noun('a', 'Arbeit'), time], ['Jahreszeit', noun('a', 'Jahr'), time],
    ['Kinderbuch', noun('a', 'Kind'), book], ['Wörterbuch', noun('a', 'Wort', 'die Wörter'), book], ['Schulbücher', noun('a', 'Schule'), book],
    ['Studienzeit', noun('a', 'Studium'), time], ['Wartezeit', { id: 'a', pos: 'verb', word: 'warten' }, time], ['Treffzeit', { id: 'a', pos: 'verb', word: 'sich treffen' }, time],
    ['Krankenzeit', { id: 'a', pos: 'adjective', word: 'krank' }, time], ['Online-Zeit', { id: 'a', pos: 'adverb', word: 'online' }, time]
  ]) assert.deepEqual(readings(compound, first, second), [['a', second.id]], compound);
  assert.deepEqual(readings('Uhrzeit', time), [], 'one of the two is missing');
  assert.deepEqual(readings('Uhrzeit', noun('a', 'Uhr'), { ...time, pos: 'verb' }), [], 'the second part is a noun');
});

test('a mistake in the judgements of the nouns stops the build', () => {
  const entry = (id, article, word, meaning, more) => ({ id, article, word, pos: 'noun', level: 'A1', meanings: [meaning], push: true, kind: 'word', ...more });
  const lexicon = [
    entry('die-fahrkarte', 'die', 'Fahrkarte', '車票', { level: 'A2' }), entry('die-landkarte', 'die', 'Landkarte', '地圖'), entry('der-landtag', 'der', 'Landtag', '邦議會'),
    entry('die-karte', 'die', 'Karte', '卡片；票'), entry('das-land', 'das', 'Land', '國家'), entry('der-tag', 'der', 'Tag', '日子'),
    entry('fahren', '', 'fahren', '搭車', { pos: 'verb' })
  ];
  const good = {
    parts: { 'die-karte': ['票', '地圖'] }, excluded: { 分家: ['der-landtag'] },
    compounds: { 'die-fahrkarte': ['fahren', ['die-karte', '票']], 'die-landkarte': ['das-land', ['die-karte', '地圖']] }
  };
  const { site, unjudged } = buildCompounds(lexicon, good);
  assert.deepEqual(buildCompounds(lexicon, { ...good, hints: { 'die-fahrkarte': '搭車用的票' } }).site.hints, { 'die-fahrkarte': '搭車用的票' });
  assert.deepEqual(site, {
    parts: { fahren: ['fahren', ['搭車']], 'die-karte': ['Karte', ['票', '地圖']], 'das-land': ['Land', ['國家']] },
    nouns: { 'die-landkarte': ['die Landkarte', '地圖', 'das-land', 0, 'die-karte', 1, ''], 'die-fahrkarte': ['die Fahrkarte', '車票', 'fahren', 0, 'die-karte', 0, 'Fahr-'] },
    hints: {}, unlisted: []
  });
  assert.deepEqual(Object.keys(site.nouns), ['die-landkarte', 'die-fahrkarte'], 'A1 before A2');
  assert.deepEqual(unjudged, []);
  assert.deepEqual(buildCompounds(lexicon, { ...good, excluded: {} }).unjudged, ['der-landtag']);
  const fails = (change, message, words = lexicon) => assert.throws(() => buildCompounds(words, { ...good, ...change }), message);
  const judge = change => ({ compounds: { ...good.compounds, ...change } });
  fails(judge({ gone: ['fahren', 'der-tag'] }), /gone: no such noun/);
  fails(judge({ 'die-fahrkarte': ['fahren', 'gone'] }), /die-fahrkarte: gone is not in the lexicon/);
  fails(judge({ 'die-fahrkarte': ['das-land', ['die-karte', '票']] }), /Fahrkarte is not Land \+ Karte/);
  fails(judge({ 'die-fahrkarte': ['fahren', 'die-karte'] }), /which sense of die-karte, 票 or 地圖/);
  fails(judge({ 'die-fahrkarte': ['fahren', ['die-karte', '菜單']] }), /die-karte has no sense 菜單/);
  fails({ excluded: { 分家: ['der-landtag', 'die-fahrkarte'] } }, /die-fahrkarte: judged twice/);
  fails({ excluded: { 分家: ['der-landtag', 'gone'] } }, /gone: excluded, but not in the lexicon/);
  fails({ parts: { ...good.parts, 'der-tag': ['天'] } }, /der-tag: has meanings but is part of no compound/);
  fails({ parts: {} }, /die-karte: word its meaning in parts/);
  fails({ hints: { 'der-landtag': '各邦的議會' } }, /der-landtag: has a hint but is no compound/);
  fails({ forms: { 'das-land': '鄉下' } }, /das-land: is in forms but never changes/);
  // Krankenkarte is no card that is ill.
  const ill = [...lexicon, entry('krank', '', 'krank', '生病的', { pos: 'adjective' }), entry('die-krankenkarte', 'die', 'Krankenkarte', '健保卡')];
  const [people, judged] = [{ krank: '病人' }, judge({ 'die-krankenkarte': ['krank', ['die-karte', '票']] })];
  fails(judged, /die-krankenkarte: say in forms what Kranken- means/, ill);
  const named = buildCompounds(ill, { ...good, ...judged, forms: people }).site;
  assert.deepEqual([named.nouns['die-krankenkarte'][6], named.parts.krank], ['Kranken-', ['krank', ['生病的'], '病人']]);
  fails({}, /die-fahrkarte: die Fahrkarte, but das Karte/, lexicon.map(e => (e.id === 'die-karte' ? { ...e, article: 'das' } : e)));
});

test('a compound gives its parts, what stands between them and what else is made with them', () => {
  const plain = part => ({ word: part.word, sense: part.sense, written: part.written });
  const read = id => { const { first, link, second } = wordParts(data, id).compound; return [plain(first), link, plain(second)]; };
  assert.deepEqual(read('der-geburtstag'), [{ word: 'Geburt', sense: '出生', written: '' }, 's', { word: 'Tag', sense: '天、日子', written: '' }]);
  assert.deepEqual(read('die-schulzeit'), [{ word: 'Schule', sense: '學校', written: 'Schul-' }, '', { word: 'Zeit', sense: '時間', written: '' }]);
  assert.deepEqual(read('die-zahnschmerzen')[2], { word: 'Schmerz', sense: '疼痛', written: '-schmerzen' });
  // An old form, not Mitte with a linking r.
  assert.deepEqual(read('die-mitternacht').slice(0, 2), [{ word: 'Mitte', sense: '中間', written: 'Mitter-' }, '']);
  // The plural everyone knows is no linking er, and what it means may differ from the word itself.
  assert.deepEqual(read('der-kindergarten').slice(0, 2), [{ word: 'Kind', sense: '小孩', written: 'Kinder-' }, '']);
  const means = id => { const { first, second } = wordParts(data, id).compound; return [first.means, second.means]; };
  assert.deepEqual([means('das-krankenhaus'), means('die-altkleider'), means('das-altenheim'), means('das-altpapier')], [['病人', ''], ['', '衣服'], ['老人', ''], ['', '']]);
  // groß is a generation further only in these words, so no other one names it beside 大的.
  assert.deepEqual([wordParts(data, 'die-grossmutter').compound.first.sense, wordParts(data, 'die-grossstadt').compound.first.others], ['再上一輩的', []]);
  assert.equal(wordParts(data, 'der-brueckentag').compound.hint, '像橋一樣，把兩段休息日連起來');
  // Karte is a ticket here and a map there; the others are named beside it.
  const [ticket, map] = ['die-fahrkarte', 'die-landkarte'].map(id => wordParts(data, id).compound.second);
  assert.ok(ticket.sense !== map.sense && ticket.others.includes(map.sense) && map.others.includes(ticket.sense) && !map.others.includes(map.sense));
  const lists = id => wordParts(data, id).nouns;
  assert.deepEqual(lists('der-geburtstag').map(list => list.part), ['Tag', 'Geburtstag'], 'nothing else is made with Geburt');
  assert.ok(lists('der-geburtstag')[0].words.some(noun => noun.word === 'der Muttertag' && noun.meaning === '母親節'));
  assert.ok(lists('der-tag')[0].words.length > 5 && !wordParts(data, 'der-tag').compound);
  const [work] = lists('die-arbeit');
  assert.ok(work.words.length === 8 && work.total > 8);
  const cards = lists('die-karte')[0];
  assert.ok(cards.total > 8 && cards.words.length === cards.total, 'a list a little longer is shown whole');
  assert.deepEqual(lists('der-geburtstag').map(list => list.other), [true, false]);
  for (const id of Object.keys(data.nouns)) for (const { words } of lists(id)) for (const noun of words) assert.ok(noun.id !== id && !data.unlisted.includes(noun.id), id);
  // The verb keeps its family, and the nouns come after it.
  assert.ok(wordParts(data, 'fahren').family.some(verb => verb.word === 'abfahren') && lists('fahren')[0].words.some(noun => noun.word === 'die Fahrkarte'));
  assert.deepEqual(lists('abfahren'), []);
  const familyOf = familyIndex(data);
  assert.deepEqual([familyOf.get('der-geburtstag'), familyOf.get('der-tag'), familyOf.get('fahren')], [['die-geburt+', 'der-tag+'], undefined, ['fahren']]);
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
  assert.deepEqual([wordParts(data, 'machen').prefix, wordParts(data, 'machen').compound], [undefined, null]);
  // Its base is itself a prefixed verb: the family is the one of zahlen.
  assert.deepEqual([wordParts(data, 'abbezahlen').base, wordParts(data, 'abbezahlen').baseMeaning], ['bezahlen', '付款']);
  assert.ok(wordParts(data, 'abbezahlen').family.some(verb => verb.id === 'zahlen'));
  for (const none of [wordParts(data, 'der-lebkuchen'), wordParts(data, 'own word|import'), wordParts(null, 'aufmachen'), wordParts(undefined, 'machen')]) assert.equal(none, null);
  assert.equal(familyIndex(null).size, 0);
});

test('the block is closed at first, and its keys and clicks do not turn the card', async () => {
  const { default: WordParts } = await load('components/review/WordParts.jsx', { wordParts });
  const show = id => mount(() => WordParts({ data, id })).out;
  assert.equal(show('der-lebkuchen'), null);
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

test('the block shows a compound with its linking letter, how a part is written and which meaning it has here', async () => {
  const { default: WordParts } = await load('components/review/WordParts.jsx', { wordParts });
  const show = id => mount(() => WordParts({ data, id })).out;
  const textOf = node => (Array.isArray(node) ? node.map(textOf).join('') : node?.props ? textOf(node.props.children) : [undefined, null, false, true].includes(node) ? '' : String(node));
  const lines = id => all(show(id), ofType('p')).map(textOf);
  assert.equal(textOf(all(show('der-geburtstag'), ofType('summary'))[0]), '字的組成');
  const birthday = lines('der-geburtstag');
  assert.deepEqual(birthday.slice(0, 2), ['Geburt（出生）＋ s ＋ Tag（天、日子）', 's 是連接字母，沒有意思']);
  assert.deepEqual(birthday.slice(2), ['其他有 Tag 的名詞', '有 Geburtstag 的名詞'], 'counted only when some are left out');
  assert.match(lines('die-arbeit')[0], /^有 Arbeit 的名詞（共 \d+ 個，列出較簡單的 8 個）$/);
  assert.equal(lines('der-brueckentag')[1], '像橋一樣，把兩段休息日連起來');
  assert.ok(lines('das-krankenhaus').includes('krank 在這裡寫成 Kranken-，指病人'));
  assert.ok(lines('die-altkleider').includes('Kleid 在這裡用複數 -kleider，指衣服'));
  assert.ok(lines('die-schulzeit').includes('Schule 在這裡寫成 Schul-'));
  assert.ok(lines('die-zahnschmerzen').includes('Schmerz 在這裡用複數 -schmerzen'));
  assert.ok(lines('die-fahrkarte').some(line => /^Karte 也常表示：.*地圖/.test(line)));
  assert.equal(textOf(all(show('der-tag'), ofType('summary'))[0]), '同家族的字');
  assert.deepEqual(lines('machen'), [], 'a verb without compounds stays as it was');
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
  assert.deepEqual(second.familyOf.get('aufmachen'), ['machen']);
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
