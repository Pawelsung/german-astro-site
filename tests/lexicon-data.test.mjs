import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { normalizeVocabulary } from '../src/lib/vocabulary.mjs';
import { nounGender } from '../src/lib/grammarColors.mjs';

const dataUrl = path => new URL(`../src/data/lexicon/${path}`, import.meta.url);
const read = path => JSON.parse(readFileSync(dataUrl(path), 'utf8'));
const { entries } = read('lexicon.graded.json');
const ids = new Set(entries.map(e => e.id));
const lemma = (article, word) => `${article ? `${article} ` : ''}${word}`;

test('lexicon ids are unique and every locked id still resolves', () => {
  assert.equal(ids.size, entries.length);
  const redirects = read('redirects.json');
  const locked = readFileSync(dataUrl('ids.lock'), 'utf8').split('\n').filter(Boolean);
  for (const id of locked) assert.ok(ids.has(id) || redirects[id], id);
  for (const target of Object.values(redirects)) assert.ok(ids.has(target), target);
});

test('every list points at existing words', () => {
  for (const list of read('lists.graded.json')) {
    for (const group of list.groups) for (const id of group.ids) assert.ok(ids.has(id), `${list.id}: ${id}`);
  }
});

test('every word in the bundled banks maps to a lexicon entry', () => {
  const known = new Set(entries.flatMap(e => [lemma(e.article, e.word), ...(e.variants || [])]));
  const dir = new URL('../public/vocab/', import.meta.url);
  let rows = 0;
  for (const file of readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'index.json')) {
    for (const w of normalizeVocabulary(JSON.parse(readFileSync(new URL(file, dir), 'utf8')))) {
      rows++;
      assert.ok(known.has(lemma(w.article, w.word)), `${file}: ${lemma(w.article, w.word)}`);
    }
  }
  assert.ok(rows > 3000);
});

test('site data matches the lexicon and stays small', () => {
  const index = read('site/index.json');
  assert.deepEqual(index.map(r => r[0]), entries.map(e => e.id));
  for (const level of ['A1', 'A2', 'B1', 'B2', 'C1']) {
    const details = read(`site/${level}.json`);
    assert.equal(Object.keys(details).length, entries.filter(e => e.level === level).length, level);
  }
  const sample = entries.find(e => e.id === 'der-apfel');
  assert.equal(read(`site/${sample.level}.json`)[sample.id][1], sample.meanings[0]);
  for (const file of readdirSync(dataUrl('site/'))) {
    assert.ok(statSync(dataUrl(`site/${file}`)).size < 1024 * 1024, file);
    assert.doesNotMatch(readFileSync(dataUrl(`site/${file}`), 'utf8'), /"sources"|graded-ai-only/, file);
  }
});

test('daily pool excludes terms, chunks and unpushable words', () => {
  const pool = new Set(read('site/index.json').filter(r => r[6]).map(r => r[0]));
  for (const e of entries) {
    if (e.kind === 'term' || e.kind === 'chunk' || !e.push) assert.ok(!pool.has(e.id), e.id);
  }
});

test('underlined Schritte list is unique, substantive and available in lesson 1', () => {
  const name = 'schritte-b1-1-underlined';
  const list = read('lists.graded.json').find(l => l.id === name);
  assert.ok(list);
  assert.equal(list.label, 'Schritte B1.1｜我在課本劃線的字');
  const selected = list.groups.flatMap(g => g.ids);
  assert.equal(selected.length, 275);
  assert.equal(new Set(selected).size, selected.length);
  assert.deepEqual(list.groups.map(g => g.ids.length), [53, 36, 86, 58, 40, 2]);
  const forbidden = new Set(['der', 'die', 'das', 'und', 'ich', 'sie', 'nach', 'was', 'sein', 'haben', 'werden']);
  const functionPos = new Set(['connector', 'conjunction', 'preposition', 'pronoun', 'determiner', 'particle', 'numeral', 'contraction']);
  for (const id of selected) {
    const e = entries.find(e => e.id === id);
    assert.ok(e, id);
    assert.notEqual(e.level, 'A1', `${id} must not be A1`);
    assert.ok(!forbidden.has(e.word.toLowerCase()), e.word);
    assert.ok(!functionPos.has(e.pos), `${id}: ${e.pos}`);
  }
  const manifest = JSON.parse(readFileSync(new URL('../public/vocab/index.json', import.meta.url), 'utf8'));
  assert.ok(!manifest.some(p => p.id === name));
  const preset = manifest.find(p => p.id === 'schritte-b1-1');
  assert.ok(preset);
  assert.equal(preset.label, 'Schritte B1.1');
  const bank = JSON.parse(readFileSync(new URL(`../public${preset.path}`, import.meta.url), 'utf8'));
  const marked = normalizeVocabulary(bank).filter(w => w.underlined);
  assert.equal(marked.length, selected.length);
  for (const id of selected) assert.ok(marked.some(w => w.id === id || w.legacyIds.includes(id)), id);
  const index = read('site/index.json');
  const siteList = read('site/lists.json').find(l => l.id === name);
  assert.deepEqual(siteList.groups.map(g => g.rows.map(row => index[row][0])), list.groups.map(g => g.ids));
});

const siteDetails = () => Object.assign({}, ...['A1', 'A2', 'B1', 'B2', 'C1'].map(level => read(`site/${level}.json`)));

test('every verb has its present, past and perfect forms, written without a pronoun', () => {
  const details = siteDetails();
  const verbs = entries.filter(e => e.pos === 'verb');
  for (const e of verbs) {
    const forms = details[e.id][4];
    assert.ok(Array.isArray(forms) && forms.every(f => f.trim()), `${e.id}: ${JSON.stringify(forms)}`);
    assert.doesNotMatch(forms[0], /^(?:er\/sie\/es|er|sie|es|man)\s/, e.id);
  }
  // Irregular and separable verbs that had no forms before corrections.json filled them in.
  const expected = {
    einladen: ['lädt ein', 'lud ein', 'hat eingeladen'],
    ausschlafen: ['schläft aus', 'schlief aus', 'hat ausgeschlafen'],
    spinnen: ['spinnt', 'spann', 'hat gesponnen'],
    vorankommen: ['kommt voran', 'kam voran', 'ist vorangekommen'],
    'sich-verknallen': ['verknallt sich', 'verknallte sich', 'hat sich verknallt'],
    // Bank present tables wrote these with a pronoun ("es erfüllt sich") or not at all.
    'sich-erfuellen': ['erfüllt sich', 'erfüllte sich', 'hat sich erfüllt'],
    abfahren: ['fährt ab', 'fuhr ab', 'ist abgefahren']
  };
  for (const [id, forms] of Object.entries(expected)) assert.deepEqual(details[id][4], forms, id);
  // The Schritte bank in lesson 1 gets the same past and perfect forms, and the second article.
  const bank = JSON.parse(readFileSync(new URL('../public/vocab/schritte-b1-1-merged.json', import.meta.url), 'utf8'));
  const einladen = bank.find(w => w.word === 'einladen');
  assert.deepEqual([einladen.practice.praeteritum_3sg, einladen.practice.perfekt_3sg], ['lud ein', 'hat eingeladen']);
  assert.equal(bank.find(w => w.word === 'Auszubildende').altArticle, 'die');
});

test('a meaning never spells out the German word it translates', () => {
  for (const e of entries) {
    for (const run of (e.meanings[0] || '').match(/[A-Za-zÄÖÜäöüß]{3,}/g) || []) {
      assert.ok(!e.word.toLowerCase().includes(run.toLowerCase()), `${e.id}: ${e.meanings[0]}`);
    }
  }
});

test('a list holds each word once, and the bank manifest counts what lesson 1 loads', () => {
  for (const list of read('lists.graded.json')) {
    const listed = list.groups.flatMap(g => g.ids);
    assert.equal(new Set(listed).size, listed.length, list.id);
  }
  const manifest = JSON.parse(readFileSync(new URL('../public/vocab/index.json', import.meta.url), 'utf8'));
  for (const preset of manifest) {
    const bank = JSON.parse(readFileSync(new URL(`../public${preset.path}`, import.meta.url), 'utf8'));
    assert.equal(normalizeVocabulary(bank).length, preset.count, preset.id);
  }
});

test('a corrected citation form keeps its id, and the old spelling still finds it', () => {
  const youth = entries.find(e => e.id === 'der-jugendlicher');
  assert.deepEqual([youth.article, youth.altArticle, youth.word, youth.plural], ['der', 'die', 'Jugendliche', 'die Jugendlichen']);
  assert.ok(youth.variants.includes('der Jugendlicher'));
  // Nouns declined like adjectives are listed in the form that follows der/die: der Angestellte, never der Angestellter.
  for (const e of entries.filter(e => e.altArticle === 'die' && e.article === 'der')) assert.doesNotMatch(e.word, /er$/, e.id);
});

test('a verb whose past tense splits off a prefix is marked separable', () => {
  for (const e of entries.filter(e => e.pos === 'verb' && e.practice?.separable === false)) {
    const past = String(e.verb?.praeteritum || e.practice.praeteritum_3sg || '').replace(/\bsich\b/g, '').trim();
    assert.doesNotMatch(past, /\s/, e.id);
  }
  assert.deepEqual(siteDetails().backen[4], ['backt/bäckt', 'backte', 'hat gebacken']);
});

test('a verb that takes haben in one sense and sein in another says which is which', () => {
  const details = siteDetails();
  assert.deepEqual(details.ausziehen[4], ['zieht aus', 'zog aus', 'ist ausgezogen（搬出）／hat ausgezogen（脫）']);
  assert.deepEqual(details.starten[4], ['startet', 'startete', 'ist gestartet（帶受詞時 hat gestartet）']);
});

test('the plural column holds a plural or nothing, and nouns listed in the plural are not feminine', () => {
  const details = siteDetails();
  // Banks write "-" for words without a plural; the cards would print it.
  for (const [id, [plural]] of Object.entries(details)) assert.notEqual(plural, '-', id);
  const gender = id => {
    const e = entries.find(e => e.id === id);
    return nounGender({ article: e.article, word: e.word, plural: details[id][0] });
  };
  for (const id of ['die-moebel', 'die-eltern', 'die-ferien', 'die-geschwister', 'die-suessigkeiten', 'die-regensachen',
    'die-gliederschmerzen', 'die-kohlenhydrate', 'die-meeresfruechte', 'die-nachkommen', 'die-niederlande',
    'die-salzburger-festspiele', 'die-spezialkraefte', 'die-studierenden', 'die-usa', 'die-vorfahren']) assert.equal(gender(id), 'pl', id);
  for (const id of ['die-sms', 'die-schifffahrt', 'die-butter', 'die-jacke']) assert.equal(gender(id), 'die', id);
  assert.equal(details['die-schifffahrt'][0], '(無複數)');
  assert.equal(details['die-bank'][0], 'die Banken（銀行）／die Bänke（長椅）');
});
