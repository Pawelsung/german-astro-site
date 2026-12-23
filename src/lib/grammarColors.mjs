// Shared keys for the article (gender) color system: der blue, die red, das green, plural warm grey (hollow dot).
export const GENDER_KEYS = { m: 'der', f: 'die', n: 'das', pl: 'pl', der: 'der', die: 'die', das: 'das' };
export const GENDER_LABELS = { der: '陽性 der', die: '陰性 die', das: '中性 das', pl: '複數' };

export function genderKey(value) {
  return GENDER_KEYS[String(value || '').trim().toLowerCase()] || null;
}

// A noun listed in the plural (die Eltern, die Möbel) takes the plural die, not the feminine one. The lexicon marks it
// "(只有複數)" or repeats the word as its own plural; an abbreviation (die SMS) does that too and stays feminine.
export function nounGender({ article, word, plural }) {
  const listedInPlural = article === 'die' && (plural === '(只有複數)' || (plural === `die ${word}` && /[a-zäöüß]/.test(word)));
  return listedInPlural ? 'pl' : genderKey(article);
}

// Every article a noun takes, the usual one first: das Virus also takes der → ['das', 'der'].
export function articlesOf(word) {
  return [word?.article, word?.altArticle].filter(Boolean);
}

// "der Kaffee" → { article: 'der', rest: 'Kaffee', gender: 'der' }; anything without an article has no gender.
export function splitArticle(phrase) {
  const [first, ...rest] = String(phrase || '').trim().split(/\s+/);
  const gender = ['der', 'die', 'das'].includes(first?.toLowerCase()) ? first.toLowerCase() : null;
  return gender ? { article: first, rest: rest.join(' '), gender } : { article: '', rest: String(phrase || ''), gender: null };
}
