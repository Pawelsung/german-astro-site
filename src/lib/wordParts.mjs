// What a prefixed verb is made of, from site/families.json (written by tools/lexicon/build-families.mjs). Pure functions.

// Which family each word belongs to, by lexicon id: machen, aufmachen and zumachen are all 'machen'.
export const familyIndex = data => new Map(Object.entries(data?.families || {}).flatMap(([base, [, members]]) => members.map(([id]) => [id, base])));

// { prefix, sense, part, others, base, baseMeaning, family } for a prefixed verb, { family } for a base such as machen,
// null for every other word. `family` lists the other verbs as { id, word, meaning }, without the base when it is already
// named as part of the verb. For about 70 verbs that leaves none.
export function wordParts(data, id) {
  const verb = data?.verbs[id];
  const root = verb ? verb[4] || verb[2] : Object.keys(data?.families || {}).find(base => data.families[base][1].some(member => member[0] === id));
  if (!root) return null;
  const family = data.families[root][1].filter(([other, word]) => other !== id && word !== verb?.[2]).map(([other, word, meaning]) => ({ id: other, word, meaning }));
  if (!verb) return { family };
  const [prefix, at, base, part] = verb;
  const senses = data.prefixes[prefix];
  return { prefix, sense: senses[at], part: part || '', others: senses.filter((_, i) => i !== at), base, baseMeaning: data.families[base][0], family };
}
