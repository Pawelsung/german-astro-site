import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildQuizPool, meaningParts, optionText, quizLevels, quizOptions, spellingKey, turnOptions } from '../src/lib/confusables.mjs';
import { TELL_APART, WORD_PAIRS } from '../src/lib/meaningGroups.mjs';
import { familyIndex } from '../src/lib/wordParts.mjs';
import { MAX_PAIRS, confusedWith, noteConfusion } from '../src/lib/confusions.mjs';

const read = name => JSON.parse(readFileSync(new URL(`../src/data/lexicon/site/${name}.json`, import.meta.url), 'utf8'));
const rows = read('index');
const details = Object.assign({}, ...['A1', 'A2', 'B1', 'B2', 'C1'].map(read));
const askable = rows.filter(row => row[6]);
const familyOf = familyIndex(read('families'));
const pools = Object.fromEntries(['A1', 'A2', 'B1', 'B2', 'C1'].map(level => [level, buildQuizPool(rows, details, level, familyOf)]));
const idOf = (word, level) => askable.find(row => row[2] === word && (!level || row[3] === level))[0];
const words = (id, options) => quizOptions(pools[askable.find(row => row[0] === id)[3]], id, options).map(word => word.word);

test('every word that can come up has four options with one right answer', () => {
  assert.ok(askable.length > 4000);
  const places = [0, 0, 0, 0];
  let spent = 0;
  // Each word once, every other one as a well-known word: both ways of choosing, in half the time.
  for (const [at, [id, , , level]] of askable.entries()) {
    const start = performance.now();
    const options = quizOptions(pools[level], id, { day: 20000, box: at % 2 ? 4 : 0 });
    spent += performance.now() - start;
    assert.equal(options.length, 4, id);
    places[options.findIndex(option => option.id === id)] += 1;
    for (const [i, a] of options.entries()) {
      for (const b of options.slice(i + 1)) {
        const pair = `${id}: ${a.word} ${a.meaning} / ${b.word} ${b.meaning}`;
        assert.notEqual(a.meaning, b.meaning, pair);
        assert.notEqual(spellingKey(a.word), spellingKey(b.word), pair);
        assert.ok(!meaningParts(a.meaning).some(part => meaningParts(b.meaning).includes(part)), pair);
      }
    }
  }
  for (const count of places) assert.ok(count > askable.length * 0.22, `the right answer is not in a favourite place: ${places}`);
  // The average: any single question can be held up by whatever else the computer is doing.
  assert.ok(spent / askable.length < 20, `${spent / askable.length} ms for one question`);
});

test('a question looks the same all day, whatever was loaded or in which order', () => {
  for (const level of ['A1', 'A2', 'B1', 'B2']) {
    const only = Object.fromEntries(rows.filter(row => quizLevels(level).includes(row[3])).map(row => [row[0], details[row[0]]]));
    const others = [buildQuizPool(rows, only, level, familyOf), buildQuizPool([...rows].reverse(), details, level, familyOf)];
    for (const [id] of askable.filter(row => row[3] === level).filter((_, i) => i % 60 === 0)) {
      const ask = pool => quizOptions(pool, id, { day: 20000 }).map(word => word.id);
      for (const pool of others) assert.deepEqual(ask(pool), ask(pools[level]));
    }
  }
  const id = idOf('Tisch');
  assert.notDeepEqual([1, 2, 3, 4, 5].map(day => words(id, { day }).join()), Array(5).fill(words(id, { day: 1 }).join()), 'but not every day');
});

test('words that read the same or mean the same are never offered together', () => {
  assert.equal(spellingKey('Essen'), spellingKey('essen'));
  assert.equal(spellingKey('sich treffen'), spellingKey('treffen'));
  assert.deepEqual(meaningParts('拆除；減少；消除（壓力）'), ['拆除', '減少', '消除']);
  for (const day of [1, 2, 3, 4, 5, 6]) {
    assert.ok(!words(idOf('Rabe'), { day }).includes('Krähe'), '烏鴉 and 渡鴉');
    assert.ok(!words(idOf('Anfang'), { day }).includes('Beginn'));
  }
});

test('a well-known word is set against the ones that look most like it, a confused one against that word first', () => {
  const id = idOf('Kirsche');
  const other = idOf('Lampe');
  assert.ok(words(id, { day: 9, box: 4 }).includes('Kirche'));
  assert.ok(!words(id, { day: 9, box: 4 }).includes('Lampe'));
  assert.ok(words(id, { day: 9, box: 0, confused: [other] }).includes('Lampe'));
  assert.ok(words(id, { day: 9, box: 4, confused: [other] }).includes('Lampe'));
  assert.equal(quizOptions(pools.A1, 'no-such-word', { day: 1 }), null);
});

// Naming the other word as mixed up puts it first among the wrong answers, so it is missing only if the two may not
// stand together: in either direction, wherever both words belong to one pool.
function together(a, b) {
  const found = [];
  const ids = word => askable.filter(row => row[2] === word);
  for (const x of ids(a)) for (const y of ids(b)) for (const [asked, other] of [[x, y], [y, x]]) {
    if (pools[asked[3]].byId.has(other[0])) found.push(words(asked[0], { day: 9, confused: [other[0]] }).includes(other[2]));
  }
  assert.ok(found.length, `${a} and ${b} share a pool`);
  return found;
}

test('words made with the same part come before any other wrong answer, except one that could be right too', () => {
  const kin = (word, options) => { const id = idOf(word); return quizOptions(pools[askable.find(row => row[0] === id)[3]], id, options).filter(option => option.id !== id && familyOf.get(option.id)?.some(key => familyOf.get(id).includes(key))).length; };
  for (const box of [0, 4]) {
    for (const day of [1, 2, 3, 4]) {
      assert.equal(kin('aufmachen', { day, box }), 3);
      assert.ok(kin('mitkommen', { day, box }) >= 2, 'some of the family mean 回來 as well');
      assert.ok(!words(idOf('einschalten'), { day, box }).includes('anschalten'), 'both are 開啟');
      assert.ok(!words(idOf('bezahlen'), { day, box }).includes('zahlen'), 'both are 付款');
    }
  }
  // Geburtstag: Feiertag, Muttertag; the noun and the verbs of fahren stay apart, for the part of speech gives them away.
  for (const word of ['Geburtstag', 'Fahrkarte', 'Zahnarzt', 'Wohnzimmer', 'Arbeitsplatz']) for (const box of [0, 4]) assert.equal(kin(word, { day: 1, box }), 3, word);
  assert.ok(quizOptions(pools.A1, idOf('Fahrkarte'), { day: 1 }).every(option => option.pos === 'noun'));
  assert.ok(words(idOf('aufmachen'), { day: 9, confused: [idOf('Lampe')] }).includes('Lampe'), 'a word it was mixed up with still comes first');
  const alone = buildQuizPool(rows, details, 'A1');
  assert.equal(quizOptions(alone, idOf('aufmachen'), { day: 1 }).length, 4, 'also without the families');
});

test('two right answers are kept apart, and what is worth telling apart is not', () => {
  // Found by the reviewer (2026-12-28): either meaning could be defended.
  for (const [a, b] of [
    ['bei', 'neben'], ['um', 'über'], ['quasi', 'sozusagen'], ['damit', 'womit'], ['darum', 'darüber'], ['zuvor', 'davor'],
    ['ursprünglich', 'eigentlich'], ['letztendlich', 'endlich'], ['deutlich', 'wesentlich'], ['bezahlbar', 'preiswert'],
    ['gesetzlich', 'rechtlich'], ['alltäglich', 'täglich'], ['unbequem', 'ungemütlich'], ['ausmachen', 'abmachen'],
    ['bearbeiten', 'überarbeiten'], ['zusammenarbeiten', 'mitarbeiten'], ['weggehen', 'gehen'], ['Urlaub haben', 'Urlaub machen'],
    ['zum Glück', 'Glück haben'], ['bis bald', 'bis gleich'], ['Frühjahr', 'Frühling'], ['Planung', 'Plan'], ['Traumberuf', 'Traumjob'],
    ['Verkäufer', 'Verkäuferin'], ['Begräbnis', 'Bestattung'], ['ein Paar', 'Ehepaar'], ['warm', 'heiß'],
    ['gerade', 'erst'], ['zusammenziehen', 'zusammenleben'],
    ['Meldung', 'Kurzmeldung'], ['Hinflug', 'Abflug'], // 2026-12-30, with lesson 1
    ['angeben', 'anbieten'] // seine Nummer angeben is 提供電話號碼
  ]) assert.ok(together(a, b).every(seen => !seen), `${a} / ${b}`);
  // Related, but only one is right: these are the pairs learners mix up.
  for (const [a, b] of [
    ['Eingang', 'Ausgang'], ['weil', 'deshalb'], ['obwohl', 'trotzdem'], ['suchen', 'finden'], ['aufstehen', 'aufwachen'],
    ['müssen', 'sollen'], ['hier', 'dort'], ['Junge', 'Mädchen'], ['Januar', 'Februar'], ['U-Bahn', 'Straßenbahn'],
    ['Bahnhof', 'Haltestelle'], ['lernen', 'studieren']
  ]) assert.ok(together(a, b).every(Boolean), `${a} / ${b}`);
});

test('verbs of one family stand together unless one can mean what the other says', () => {
  const wordOf = new Map(askable.map(row => [spellingKey(row[2]), row[2]]));
  for (const pair of WORD_PAIRS) {
    assert.equal(pair.length, 2, pair.join(' '));
    for (const key of pair) assert.ok(wordOf.has(key), `${key} is no word of the lexicon, or not written as it is compared`);
    assert.ok(together(...pair.map(key => wordOf.get(key))).every(seen => !seen), pair.join(' / '));
  }
  // The rest of those families still does: these are the ones to tell apart.
  for (const pair of TELL_APART) assert.ok(together(...pair.map(key => wordOf.get(key))).every(Boolean), pair.join(' / '));
  for (const [a, b] of [
    ['aufmachen', 'zumachen'], ['anziehen', 'ausziehen'], ['mieten', 'vermieten'], ['kaufen', 'verkaufen'],
    ['abgeben', 'ausgeben'], ['geben', 'ausgeben'], ['begreifen', 'greifen'], ['anfassen', 'umfassen'], ['erreichen', 'ausreichen'],
    ['ausstellen', 'aufstellen'], ['ausstellen', 'einstellen'], ['vorstellen', 'abstellen'], ['wegwerfen', 'einwerfen'],
    ['öffnen', 'eröffnen'], ['stören', 'zerstören'], ['verlassen', 'lassen']
  ]) assert.ok(together(a, b).every(Boolean), `${a} / ${b}`);
});

test('an option shows the meaning without notes on grammar, which would give the answer away', () => {
  assert.equal(optionText(details[idOf('weil')][1]), '因為');
  assert.equal(optionText(details[idOf('denn')][1]), '因為', 'the two words for it read alike');
  assert.equal(optionText('組合；搭配'), '組合；搭配', 'a meaning that only sounds like a note');
  assert.equal(optionText('你（受格）'), '你（受格）');
  assert.equal(optionText('消除（壓力）'), '消除（壓力）', 'what narrows the meaning down stays');
  assert.equal(optionText('（反身）'), '（反身）', 'never an empty option');
  for (const [id] of askable) {
    const text = optionText(details[id][1]);
    assert.ok(text.trim(), id);
    assert.ok(details[id][1].includes(text.split('；')[0].split('（')[0]), id);
  }
});

test('a second look has the same options, the right one somewhere else', () => {
  const options = ['a', 'b', 'c', 'd'];
  assert.deepEqual([0, 1, 2, undefined, true].map(look => turnOptions(options, look).join('')), ['abcd', 'bcda', 'cdab', 'abcd', 'bcda']);
});

const DAY = 86400000;
const noon = day => new Date(1970, 0, 1 + day, 12).getTime();

test('mixed-up words are remembered in both directions, from the next day on', () => {
  let store = noteConfusion(null, 'a', 'b', noon(100));
  store = noteConfusion(store, 'c', 'a', noon(101));
  store = noteConfusion(store, 'a', 'b', noon(101));
  assert.deepEqual(store.pairs.map(pair => pair.slice(0, 3)).sort(), [['a', 'b', 2], ['c', 'a', 1]]);
  assert.deepEqual(confusedWith(store, 'a', 100), [], 'options stay as they were on the day itself');
  assert.deepEqual(confusedWith(store, 'a', 101), ['b'], 'also after the same pair came up again');
  assert.deepEqual(confusedWith(store, 'a', 102), ['c', 'b'], 'the latest discovery first');
  assert.deepEqual(confusedWith(store, 'b', 102), ['a']);
});

test('the list of mixed-up words has a limit and survives bad data', () => {
  let store = null;
  for (let i = 0; i < MAX_PAIRS + 20; i++) store = noteConfusion(store, `w${i}`, 'x', noon(1) + i * DAY);
  assert.equal(store.pairs.length, MAX_PAIRS);
  assert.ok(!store.pairs.some(pair => pair[0] === 'w0'));
  for (const bad of [null, 'x', 7, [], {}, { v: 2, pairs: [] }, { v: 1, pairs: 'x' }, { v: 1, pairs: [null, ['a'], ['a', 'b', 'x', 1, 1]] }]) {
    assert.deepEqual(confusedWith(bad, 'a', 9), []);
    assert.equal(noteConfusion(bad, 'a', 'b', noon(3)).pairs.length, 1);
  }
});
