// Verb families for 「字的組成」 and for the wrong answers of a question: machen → aufmachen, zumachen, ausmachen.
// Compound nouns, which go into the same file, are built in compounds.mjs from morph/nouns.json.
// Usage: node tools/lexicon/build-families.mjs   (build-site-data.mjs also runs it, so it follows every rebuild)
//
// Reads  src/data/lexicon/lexicon.graded.json and morph/verbs.json, where every prefixed verb is judged by hand:
//        families  { base: { id: [prefix, sense, part?] } }  `sense` is one of the prefix's, `part` the meaning it
//                  explains when the word has several (ausmachen 關掉；約定 → 關掉)
//        excluded  { reason: [id] }  verbs whose meaning no longer follows from prefix and base (bekommen, gefallen)
//        bases     short meanings for bases the lexicon lacks or words at length
// Writes src/data/lexicon/site/families.json, keyed by lexicon id (row numbers move when the lexicon is rebuilt):
//        prefixes  { prefix: [sense] }
//        verbs     { id: [prefix, index of the sense, base, part or 0, family?] }  family where it is not the base's
//                  own: abbezahlen comes from bezahlen, which is one of the family of zahlen
//        families  { base: [meaning, [[id, word, meaning]]] }
//        parts, nouns, unlisted  see compounds.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LEVELS, bareVerb, buildCompounds } from './compounds.mjs';

const DATA = new URL('../../src/data/lexicon/', import.meta.url);
const readJson = url => JSON.parse(readFileSync(url, 'utf8'));
export const readMorph = () => readJson(new URL('morph/verbs.json', import.meta.url));
export const readNouns = () => readJson(new URL('morph/nouns.json', import.meta.url));
export const FAMILIES = new URL('site/families.json', DATA);

// First parts that only excluded verbs have; the rest are the prefixes of verbs.json.
const OPAQUE = ['auseinander', 'bei', 'dar', 'emp', 'ge', 'statt'];

// Every verb that is a prefix plus another verb of the lexicon, or plus one that a second prefixed verb shares.
export function prefixedVerbs(entries, morph) {
  const prefixes = [...Object.keys(morph.prefixes), ...OPAQUE];
  const verbs = entries.filter(e => e.pos === 'verb');
  const words = new Set(verbs.map(e => bareVerb(e.word)));
  const byRest = new Map();
  for (const e of verbs) {
    const word = bareVerb(e.word);
    for (const prefix of prefixes) {
      const rest = word.slice(prefix.length);
      if (word.startsWith(prefix) && rest.length > 2 && rest.endsWith('n')) byRest.set(rest, [...(byRest.get(rest) || []), e]);
    }
  }
  const found = [...byRest].filter(([rest, list]) => words.has(rest) || new Set(list.map(e => bareVerb(e.word))).size > 1);
  return new Set(found.flatMap(([, list]) => list.map(e => e.id)));
}

export function buildFamilies(entries, morph) {
  const byId = new Map(entries.map(e => [e.id, e]));
  const problems = [];
  const excluded = Object.values(morph.excluded).flat();
  const verbs = {};
  for (const [base, members] of Object.entries(morph.families)) {
    for (const [id, [prefix, sense, part]] of Object.entries(members)) {
      const e = byId.get(id);
      const at = morph.prefixes[prefix]?.indexOf(sense) ?? -1;
      if (!e || e.pos !== 'verb') problems.push(`${id}: no such verb`);
      else if (bareVerb(e.word) !== prefix + base) problems.push(`${id}: ${e.word} is not ${prefix} + ${base}`);
      else if (part && !e.meanings[0].includes(part)) problems.push(`${id}: ${part} is not in ${e.meanings[0]}`);
      if (at < 0) problems.push(`${id}: ${prefix} has no sense ${sense}`);
      if (verbs[id] || excluded.includes(id)) problems.push(`${id}: judged twice`);
      verbs[id] = [prefix, at, base, part || 0];
    }
  }
  for (const [i, id] of excluded.entries()) {
    if (!byId.has(id)) problems.push(`${id}: excluded, but not in the lexicon`);
    if (excluded.indexOf(id) !== i) problems.push(`${id}: excluded twice`);
  }

  // The verbs with no prefix: the entries of the base itself (setzen, sich setzen).
  const roots = new Map();
  for (const e of entries) {
    if (e.pos === 'verb' && !verbs[e.id] && morph.families[bareVerb(e.word)]) roots.set(bareVerb(e.word), [...(roots.get(bareVerb(e.word)) || []), e]);
  }
  // abbezahlen → bezahlen → zahlen
  const derived = new Map(Object.entries(verbs).filter(([id]) => byId.has(id)).map(([id, [, , base]]) => [bareVerb(byId.get(id).word), base]));
  const rootOf = base => (derived.has(base) ? rootOf(derived.get(base)) : base);
  for (const verb of Object.values(verbs)) if (rootOf(verb[2]) !== verb[2]) verb.push(rootOf(verb[2]));
  const families = {};
  for (const base of Object.keys(morph.families)) {
    const own = roots.get(base) || [];
    // A base that is itself a derived verb has its text there.
    const text = morph.bases[base] || (own[0] || entries.find(e => e.pos === 'verb' && e.word === base))?.meanings[0];
    if (!text) problems.push(`${base}: no meaning in the lexicon, add one to bases`);
    const members = Object.keys(verbs).filter(id => byId.has(id) && rootOf(verbs[id][2]) === base).map(id => byId.get(id))
      .sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || a.word.localeCompare(b.word, 'de') || (a.id < b.id ? -1 : 1));
    families[base] = [text, [...own, ...members].map(e => [e.id, e.word, e.meanings[0]])];
  }
  for (const base of Object.keys(morph.bases)) if (!morph.families[base]) problems.push(`${base}: has a meaning but no family`);
  if (problems.length) throw new Error(`morph/verbs.json:\n${problems.join('\n')}`);
  const judged = new Set([...Object.keys(verbs), ...excluded]);
  return {
    site: { prefixes: morph.prefixes, verbs, families },
    unjudged: [...prefixedVerbs(entries, morph)].filter(id => !judged.has(id))
  };
}

export function writeFamilies() {
  const { entries } = readJson(new URL('lexicon.graded.json', DATA));
  const [morph, nouns] = [readMorph(), readNouns()];
  const verbs = buildFamilies(entries, morph);
  const compounds = buildCompounds(entries, nouns);
  writeFileSync(FAMILIES, JSON.stringify({ ...verbs.site, ...compounds.site }));
  const count = excluded => Object.values(excluded).flat().length;
  console.log(`verb families: ${Object.keys(verbs.site.verbs).length} prefixed verbs of ${Object.keys(verbs.site.families).length} bases, ${count(morph.excluded)} excluded`);
  console.log(`compound nouns: ${Object.keys(compounds.site.nouns).length} of ${Object.keys(compounds.site.parts).length} parts, ${count(nouns.excluded)} excluded`);
  for (const [file, { unjudged }] of [['verbs', verbs], ['nouns', compounds]]) {
    if (unjudged.length) console.log(`not judged yet, so not shown (add them to morph/${file}.json): ${unjudged.join(', ')}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFamilies();
