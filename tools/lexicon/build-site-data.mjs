// Trim the graded lexicon into small files the browser can load.
// Usage: node tools/lexicon/build-site-data.mjs
//
// index.json   rows: [id, article, word, level, topic, pos, inPool, variants?, altArticle?]
//              variants is 0 when a row has only an altArticle (das Virus also takes der).
// <level>.json { id: [plural, meaning, exampleDe, exampleZh, verb] }, verb = [present3, past, perfect] or 0
// lists.json   word ids replaced by their row number in index.json
// families.json verb families, see build-families.mjs
import { writeFamilies } from './build-families.mjs';
import { mergeSchritte } from './merge-schritte.mjs';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const DATA = new URL('../../src/data/lexicon/', import.meta.url);
const SITE = new URL('site/', DATA);
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
const readJson = url => JSON.parse(readFileSync(url, 'utf8'));

// Words that may be picked for daily review or notifications.
export const inPool = e => e.push && e.kind !== 'term' && e.kind !== 'chunk';

// present3 is the bare third person singular ("fährt ab", "erfüllt sich"). Bank present tables
// write it with a pronoun ("er fährt ab", "es erfüllt sich"), so the pronoun is dropped.
const PRONOUN = /^(?:er\/sie\/es|er|sie|es|man)\s+/;
const bare = s => String(s || '').trim().replace(PRONOUN, '');

function verbForms(e) {
  if (e.pos !== 'verb') return 0;
  if (e.verb) return [bare(e.verb.praesens3), e.verb.praeteritum || '', e.verb.perfekt || ''];
  const p = e.practice;
  if (!p?.perfekt_3sg && !p?.praeteritum_3sg) return 0;
  return [bare(p.present?.['er/sie/es']), p.praeteritum_3sg || '', p.perfekt_3sg || ''];
}

// The older banks write "-" where a word has no plural; a card would print it as if it were one.
const pluralOf = e => (e.plural === '-' ? '' : e.plural || '');

const { entries } = readJson(new URL('lexicon.graded.json', DATA));
const rowOf = new Map(entries.map((e, i) => [e.id, i]));

const index = entries.map(e => {
  const row = [e.id, e.article, e.word, e.level, e.topic, e.pos, inPool(e) ? 1 : 0];
  if (e.variants?.length || e.altArticle) row.push(e.variants?.length ? e.variants : 0);
  if (e.altArticle) row.push(e.altArticle);
  return row;
});

mkdirSync(SITE, { recursive: true });
writeFileSync(new URL('index.json', SITE), JSON.stringify(index));

for (const level of LEVELS) {
  const details = Object.fromEntries(entries.filter(e => e.level === level).map(e => {
    const example = e.examples[0] || { de: '', zh: '' };
    return [e.id, [pluralOf(e), e.meanings[0] || '', example.de, example.zh || '', verbForms(e)]];
  }));
  writeFileSync(new URL(`${level}.json`, SITE), JSON.stringify(details));
}

const lists = readJson(new URL('lists.graded.json', DATA)).map(list => ({
  id: list.id,
  label: list.label,
  groups: list.groups.map(g => ({ label: g.label, rows: g.ids.map(id => rowOf.get(id)) }))
}));
writeFileSync(new URL('lists.json', SITE), JSON.stringify(lists));

console.log(`site data: ${index.length} words, ${index.filter(r => r[6]).length} in pool`);

// Export personal lists in the existing lesson-1 bank format, using master ids and prose.
const customLists = readJson(new URL('custom-lists.json', import.meta.url));
const byId = new Map(entries.map(e => [e.id, e]));
let underlined;
for (const list of customLists) {
  const resolved = readJson(new URL('lists.graded.json', DATA)).find(l => l.id === list.id);
  const words = resolved.groups.flatMap((g, groupOrder) => g.ids.map(id => {
    const e = byId.get(id);
    if (!e) throw new Error(`${list.id}: unknown id ${id}`);
    const ex = e.examples[0] || {};
    const forms = verbForms(e);
    return { id, article: e.article, ...(e.altArticle ? { altArticle: e.altArticle } : {}), word: e.word, pos: e.pos, level: e.level, plural: e.plural,
      meaning: e.meanings[0], exampleDe: ex.de || '', exampleZh: ex.zh || '',
      category: g.label, groupOrder,
      ...(forms ? { practice: { praeteritum_3sg: forms[1], perfekt_3sg: forms[2] } } : {}) };
  }));
  if (list.id === 'schritte-b1-1-underlined') underlined = words;
  else writeFileSync(new URL(`../../public/vocab/${list.id}.json`, import.meta.url), JSON.stringify(words, null, 2) + '\n');
  console.log(`${list.id}: ${words.length} words in ${resolved.groups.length} lessons`);
}

// Legacy banks remain immutable inputs to build-lexicon; never feed this export back into it.
const vocab = new URL('../../public/vocab/', import.meta.url);
const banks = ['complete', 'hidden-advanced', 'enhanced', 'supplement', 'nouns'].map(name =>
  readJson(new URL(`schritte-b1-1-${name}.json`, vocab)));
banks.push(readJson(new URL('schritte-b1-1.json', vocab)));
if (!underlined) throw new Error('Missing underlined custom list');
const merged = mergeSchritte(banks, underlined);
// Proofreading fixes for words whose text comes from the immutable legacy banks.
// schritte-overrides.json: { id: { field: value } }. mergeSchritte has already put the old wording's key in legacyKeys, so saved progress still matches.
const overrides = readJson(new URL('schritte-overrides.json', import.meta.url));
for (const word of merged) Object.assign(word, overrides[word.id]);
const unknownOverrides = Object.keys(overrides).filter(id => !merged.some(word => word.id === id));
if (unknownOverrides.length) throw new Error(`schritte-overrides.json: unknown id ${unknownOverrides.join(', ')}`);
// The bank keeps its legacy prose, but a second article or verb forms the lexicon has and the bank lacks
// are copied in, so lesson 1 grades the word the same way in every bank. Neither field is part of wordKey.
const bySource = new Map(entries.flatMap(e => e.sources.filter(s => s.id).map(s => [s.id, e])));
let filled = 0;
for (const word of merged) {
  const e = [word.id, ...word.legacyIds].map(id => byId.get(id) || bySource.get(id))
    .find(e => e && e.word === word.word && e.article === word.article);
  if (!e) continue;
  let changed = false;
  if (e.altArticle && !word.altArticle) { word.altArticle = e.altArticle; changed = true; }
  const forms = verbForms(e);
  if (forms && forms[1] && forms[2] && word.practice && !word.practice.praeteritum_3sg && !word.practice.perfekt_3sg) {
    word.practice = { ...word.practice, praeteritum_3sg: forms[1], perfekt_3sg: forms[2] };
    changed = true;
  }
  if (changed) filled++;
}
writeFileSync(new URL('schritte-b1-1-merged.json', vocab), JSON.stringify(merged, null, 2) + '\n');
const manifest = readJson(new URL('index.json', vocab));
const preset = { id: 'schritte-b1-1', label: 'Schritte B1.1',
  description: '完整單字、補充、進階詞與課本劃線字，依 Lektion 1～7 分組。',
  path: '/vocab/schritte-b1-1-merged.json', count: merged.length };
writeFileSync(new URL('index.json', vocab), JSON.stringify([preset,
  ...['course-notes', 'a1-b1-part1'].map(id => manifest.find(p => p.id === id))], null, 2) + '\n');
console.log(`merged Schritte: ${merged.length}, underlined: ${merged.filter(w => w.underlined).length}, filled from lexicon: ${filled}`);

writeFamilies();
