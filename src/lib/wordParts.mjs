// What a prefixed verb or a compound noun is made of, from site/families.json (written by tools/lexicon/build-families.mjs
// and compounds.mjs). Pure functions.

// How many nouns are listed for one part, the easier ones first: Arbeit alone has about twenty. A list that would only
// leave out a few is shown whole, since there is no other place to see them.
const SHOWN = 8;
const WHOLE = 11;

// Which families each word belongs to, by lexicon id: machen, aufmachen and zumachen are all ['machen'], Geburtstag
// belongs to the nouns made with Geburt and to those made with Tag. The + keeps Fahrkarte apart from the verbs of fahren.
export const familyIndex = data => new Map([
  ...Object.entries(data?.families || {}).flatMap(([base, [, members]]) => members.map(([id]) => [id, [base]])),
  ...Object.entries(data?.nouns || {}).map(([id, [, , first, , second]]) => [id, [`${first}+`, `${second}+`]])
]);

function verbParts(data, id) {
  const verb = data.verbs[id];
  const root = verb ? verb[4] || verb[2] : Object.keys(data.families).find(base => data.families[base][1].some(member => member[0] === id));
  if (!root) return null;
  const family = data.families[root][1].filter(([other, word]) => other !== id && word !== verb?.[2]).map(([other, word, meaning]) => ({ id: other, word, meaning }));
  if (!verb) return { family };
  const [prefix, at, base, part] = verb;
  const senses = data.prefixes[prefix];
  return { prefix, sense: senses[at], part: part || '', others: senses.filter((_, i) => i !== at), base, baseMeaning: data.families[base][0], family };
}

function compoundParts(data, id) {
  if (!data.nouns[id]) return null;
  const [, , first, atFirst, second, atSecond, joint, form] = data.nouns[id];
  // A sense that ends in * is found in compounds only: groß in Großmutter.
  const part = (key, at, written) => {
    const [word, senses, means] = data.parts[key];
    return { word, sense: senses[at].replace('*', ''), others: senses.filter((sense, i) => i !== at && !sense.endsWith('*')), written, means: (written && means) || '' };
  };
  const changed = joint.endsWith('-');
  return { first: part(first, atFirst, changed ? joint : ''), link: changed ? '' : joint, second: part(second, atSecond, form || ''), hint: data.hints[id] || '' };
}

function nounsWith(data, part, id) {
  const nouns = Object.entries(data.nouns).filter(([other, noun]) => other !== id && (noun[2] === part || noun[4] === part) && !data.unlisted.includes(other));
  return { part: data.parts[part]?.[0], other: part !== id, total: nouns.length, words: nouns.slice(0, nouns.length > WHOLE ? SHOWN : WHOLE).map(([other, [word, meaning]]) => ({ id: other, word, meaning })) };
}

// Null for a word that is neither made of parts nor part of another one. Otherwise:
//   a prefixed verb has { prefix, sense, part, others, base, baseMeaning }
//   a compound has compound: { first, link, second, hint }, each part { word, sense, others, written, means }: `written`
//     is how it stands in the word where that differs (Schul-, -schmerzen), `means` what that form means where it is not
//     the same (krank, but Kranken-), `link` the letters between them, `hint` how the two make up the meaning
//   family lists the other verbs as { id, word, meaning }, without the base when it is already named as part of the
//     verb. For about 70 verbs that leaves none.
//   nouns lists, for each part and for the word itself, the other nouns made with it: { part, other, total, words },
//     `other` where the word itself is one of them, too
export function wordParts(data, id) {
  if (!data) return null;
  const verb = verbParts(data, id);
  const compound = compoundParts(data, id);
  const [, , first, , second] = data.nouns[id] || [];
  const nouns = [second, first, id].filter(Boolean).map(part => nounsWith(data, part, id)).filter(list => list.total);
  return verb || compound || nouns.length ? { family: [], ...verb, compound, nouns } : null;
}
