// Compound nouns for 「字的組成」 and for the wrong answers of a question: Geburt + s + Tag → Geburtstag.
// build-families.mjs runs this and writes the result into the same file as the verb families.
//
// morph/nouns.json, where every noun that can be read as two words of the lexicon is judged by hand:
//        compounds { id: [first, second] }  the two parts by lexicon id, or [id, sense] for a part with several senses
//        parts     { id: [sense] }  short meanings of a part, where the lexicon lists several or words it at length; one
//                  that ends in * is found in compounds only (groß in Großmutter) and is not named beside another
//        forms     { id: meaning }  what the changed form of a part means: krank is 生病的, Kranken- are 病人
//        hints     { id: text }  why the parts give that meaning, where it takes a picture: Brückentag
//        excluded  { reason: [id] }  nouns that are not made of two such words, or no longer mean what they say
// buildCompounds gives
//        parts     { id: [word, [sense], meaning of its changed form?] }
//        nouns     { id: [word with its article, meaning, first, index of its sense, second, index of its sense, joint, form?] }
//                  joint: the letters between the parts (s), or how the first one is written when it changes (Schul-);
//                  form: how the second one is written when it changes (-schmerzen)
//        hints     { id: text }
//                  The easier words come first, the order they are listed in.
//        unlisted  [id]  nouns too special to be shown among those made with the same part
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
export const bareVerb = word => word.replace(/^sich /, '').split(' ')[0]; // sich vorbereiten auf → vorbereiten

const LINKS = ['s', 'es', 'n', 'en', 'er', 'e'];
// Those that stand for nothing. Kinder- is the plural everyone knows, and Mitternacht is Mitter-, not Mitte + r.
const SILENT = ['s', 'es', 'n', 'en', 'e'];
const lower = word => word.toLocaleLowerCase('de');
const pluralOf = e => {
  const plural = lower(String(e.plural || '').replace(/^die /, ''));
  return /^[^\s(-]+$/.test(plural) ? plural : '';
};

// Every way a word of the lexicon can begin a compound, lower case: { schul: [Schule], schreib: [schreiben] }.
function firstForms(entries) {
  const forms = new Map();
  const add = (form, e) => { if (form.length > 1) forms.set(form, (forms.get(form) || new Set()).add(e)); };
  for (const e of entries) {
    const word = lower(bareVerb(e.word));
    if (e.pos === 'phrase' || (e.pos !== 'verb' && /\s/.test(e.word))) continue;
    if (e.pos === 'verb') {
      const stem = word.replace(/e?n$/, '');
      if (stem.length > 2) for (const link of ['', 'e']) add(stem + link, e);
      continue;
    }
    for (const link of ['', ...LINKS]) add(word + link, e);
    if (e.pos !== 'noun') continue;
    if (pluralOf(e)) add(pluralOf(e), e);
    // Schule → Schul-, Osten → Ost-, Mitte → Mitter-, Studium → Studien-
    for (const ending of ['e', 'en']) if (word.endsWith(ending) && word.length - ending.length > 2) for (const link of ['', 's', 'er']) add(word.slice(0, -ending.length) + link, e);
    if (word.endsWith('ium')) add(`${word.slice(0, -2)}en`, e);
  }
  return forms;
}

// Every noun that can be read as two words of the lexicon, by id: { id: [[first, second]] }. Spelling alone, so it also
// finds Bürger + s + Teig; which reading is right, if any, is judged by hand.
export function compoundNouns(entries) {
  const forms = firstForms(entries);
  const nouns = entries.filter(e => e.pos === 'noun' && !/\s/.test(e.word));
  const heads = new Map();
  for (const e of nouns) for (const form of new Set([lower(e.word), pluralOf(e)])) if (form.length > 2) heads.set(form, [...(heads.get(form) || []), e]);
  const found = {};
  for (const e of nouns) {
    const word = lower(e.word);
    for (let at = 2; at <= word.length - 3; at++) {
      const seconds = heads.get(word.slice(at));
      const firsts = seconds && forms.get(word.slice(0, at).replace(/-$/, ''));
      if (firsts) for (const second of seconds) for (const first of firsts) if (first !== e && second !== e) (found[e.id] ||= []).push([first.id, second.id]);
    }
  }
  return found;
}

// Words that may be picked for daily review or notifications.
export const inPool = e => e.push && e.kind !== 'term' && e.kind !== 'chunk';
const nameOf = e => (e.article ? `${e.article} ${e.word}` : e.word);

export function buildCompounds(entries, morph) {
  const byId = new Map(entries.map(e => [e.id, e]));
  const found = compoundNouns(entries);
  const problems = [];
  const parts = {};
  const nouns = {};
  const excluded = Object.values(morph.excluded).flat();
  const { forms = {}, hints = {} } = morph;
  const changed = new Set();

  // The place of a sense in the part's list; the part joins the file the first time it is used.
  const senseOf = (id, part) => {
    const [partId, sense] = Array.isArray(part) ? part : [part];
    const e = byId.get(partId);
    if (!e) { problems.push(`${id}: ${partId} is not in the lexicon`); return null; }
    const senses = morph.parts[partId] || [e.meanings[0]];
    if (!morph.parts[partId] && /[；;、／/（）()]/.test(e.meanings[0])) problems.push(`${partId}: word its meaning in parts, the lexicon has ${e.meanings[0]}`);
    if (sense === undefined && senses.length > 1) problems.push(`${id}: which sense of ${partId}, ${senses.join(' or ')}?`);
    const at = sense === undefined ? 0 : senses.indexOf(sense);
    if (at < 0) problems.push(`${id}: ${partId} has no sense ${sense}`);
    parts[partId] ||= [e.word, senses, ...(forms[partId] ? [forms[partId]] : [])];
    return [e, at];
  };

  for (const [id, [one, two]] of Object.entries(morph.compounds)) {
    const e = byId.get(id);
    if (!e || e.pos !== 'noun') { problems.push(`${id}: no such noun`); continue; }
    const [first, second] = [senseOf(id, one), senseOf(id, two)];
    if (!first || !second) continue;
    const [a, atA] = first;
    const [b, atB] = second;
    if (excluded.includes(id)) problems.push(`${id}: judged twice`);
    if (!found[id]?.some(([x, y]) => x === a.id && y === b.id)) { problems.push(`${id}: ${e.word} is not ${a.word} + ${b.word}`); continue; }
    const plural = !lower(e.word).endsWith(lower(b.word));
    // The last part decides the article; another one means another word: das Teil is not der Teil.
    if (e.article && e.article !== (plural ? 'die' : b.article)) problems.push(`${id}: ${nameOf(e)}, but ${nameOf(b)}`);
    const front = e.word.slice(0, -(plural ? pluralOf(b) : b.word).length);
    const base = bareVerb(a.word);
    const link = lower(front).startsWith(lower(base)) ? front.slice(base.length) : null;
    const joint = link === '' || (SILENT.includes(link) && !forms[a.id]) ? link : `${front}-`;
    if (joint.endsWith('-')) changed.add(a.id);
    if (plural) changed.add(b.id);
    // Krankenhaus is no house that is ill, so the linking letters of an adjective always need the person they make.
    if (a.pos === 'adjective' && link && !forms[a.id]) problems.push(`${id}: say in forms what ${front}- means`);
    nouns[id] = [nameOf(e), e.meanings[0], a.id, atA, b.id, atB, joint, ...(plural ? [`-${pluralOf(b)}`] : [])];
  }
  for (const [i, id] of excluded.entries()) {
    if (!byId.has(id)) problems.push(`${id}: excluded, but not in the lexicon`);
    if (excluded.indexOf(id) !== i) problems.push(`${id}: excluded twice`);
  }
  for (const id of Object.keys(morph.parts)) if (!parts[id]) problems.push(`${id}: has meanings but is part of no compound`);
  for (const id of Object.keys(forms)) if (!changed.has(id)) problems.push(`${id}: is in forms but never changes`);
  for (const id of Object.keys(hints)) if (!nouns[id]) problems.push(`${id}: has a hint but is no compound`);
  if (problems.length) throw new Error(`morph/nouns.json:\n${problems.join('\n')}`);
  const order = Object.keys(nouns).map(id => byId.get(id))
    .sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || a.word.localeCompare(b.word, 'de') || (a.id < b.id ? -1 : 1));
  const judged = new Set([...Object.keys(nouns), ...excluded]);
  const site = { parts, nouns: Object.fromEntries(order.map(e => [e.id, nouns[e.id]])), hints, unlisted: order.filter(e => !inPool(e)).map(e => e.id) };
  return { site, unjudged: Object.keys(found).filter(id => !judged.has(id)) };
}
