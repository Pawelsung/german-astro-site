// The three wrong answers for "German word → Chinese meaning", picked from words that are easy to mix up with it.
// Pure functions. The same word on the same day always gets the same options in the same order, whatever happened
// in between: a reload, another level's words having been loaded. Only a second look moves them on (turnOptions).
import { MEANING_GROUPS, TELL_APART, WORD_PAIRS } from './meaningGroups.mjs';
import { scatterHash } from './reviewStore.mjs';

// Which levels the wrong answers come from. Fixed per level, never "whatever is loaded".
const RANGES = { A1: ['A1', 'A2'], A2: ['A1', 'A2'], B1: ['A2', 'B1'], B2: ['B1', 'B2'], C1: ['B1', 'B2', 'C1'] };
export const quizLevels = level => RANGES[level] || RANGES.B1;

// From this box on the word is well known, so the wrong answers are always the closest ones there are.
export const CLOSE_BOX = 3;
const OPTIONS = 4;

/* ---------- Meanings ---------- */

const NOT_TEXT = /[\s…。.！!？?「」：:]/g;

// "拆除；減少；消除（壓力）" → 拆除, 減少, 消除. Two words that share any part could both be right.
export function meaningParts(meaning) {
  const parts = String(meaning || '').replace(/（[^）]*）|\([^)]*\)/g, '').split(/[；;，,、／/]/)
    .map(part => part.replace(NOT_TEXT, '')).filter(Boolean);
  // A meaning that is nothing but a note in brackets is compared as a whole.
  return parts.length ? [...new Set(parts)] : [String(meaning || '').replace(NOT_TEXT, '')];
}

// The meaning as an option: notes on how the word is used (（反身）, （搭配 mit）, 不定詞標記) stand out among four
// options and give the answer away, so they wait until the word has been answered.
// Outside brackets the same words can be the meaning itself (kombinieren 組合；搭配). The case of a pronoun is one, too.
const USAGE_NOTE = /反身|搭配|引導|連接詞|語氣詞|名詞化|不可數|依用法|接與格|前面加|^（(集合)?名詞）$/;
const USAGE_PART = /^(不定詞標記$|不作反身)/;
export function optionText(meaning) {
  const bare = String(meaning || '').replace(/（[^）]*）/g, note => (USAGE_NOTE.test(note) ? '' : note));
  const parts = bare.split('；').filter(part => part && !USAGE_PART.test(part));
  return parts.join('；') || String(meaning || '');
}

// The part without what only fits it into a sentence: 開心地 → 開心, 打電話給某人 → 打電話, 使驚訝 → 驚訝.
function core(part) {
  const bare = part.replace(/某人|某物|某事|某處|某個/g, '')
    .replace(/^(令人|使人|讓人|變得|感到|覺得|進行|加以|使|讓|被|把|將|很|在)(?=.{2})/, '')
    .replace(/(?<=.)(的|地|得|了|著)$/, '').replace(/(?<=..)(給|到|於|中)$/, '');
  return bare || part;
}

const NEGATIONS = /[不無非沒未]/;
// One wording inside the other: 轉彎／左轉彎, 筆／原子筆. 可能／不可能 is the opposite, not a variant.
function sameSense(a, b) {
  if (a === b) return true;
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  if (NEGATIONS.test(long) !== NEGATIONS.test(short)) return false;
  return short.length > 1 ? long.includes(short) : long.startsWith(short) || long.endsWith(short);
}

// Verbs written with one shared character often mean nearly the same (修理／維修); these characters are too common to tell.
const LIGHT = new Set([...'打不有可無上下出開起到來去做成得給入進回過動發生為找租']);
const nearVerbs = (a, b) => a.length === 2 && b.length === 2 && [...a].some(char => !LIGHT.has(char) && b.includes(char));

/* ---------- Words ---------- */

const plain = word => String(word || '').normalize('NFC').toLocaleLowerCase('de').replace(/^sich\s+/, '');
// The card shows neither the article nor what follows from capitals, so essen and das Essen read as one word.
export const spellingKey = word => plain(word).replace(/[\s-]/g, '');
const fold = word => spellingKey(word).replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss');

const PREFIXES = ['zusammen', 'zurück', 'weiter', 'wieder', 'hinter', 'unter', 'durch', 'miss', 'fest', 'fort', 'nach', 'über', 'auf', 'aus', 'bei', 'ein', 'emp', 'ent',
  'her', 'hin', 'los', 'mit', 'ver', 'vor', 'weg', 'zer', 'ab', 'an', 'be', 'er', 'ge', 'um', 'zu'];
function verbStem(word) {
  const key = spellingKey(word);
  const prefix = PREFIXES.find(p => key.startsWith(p) && key.length - p.length >= 4);
  return prefix ? key.slice(prefix.length) : key;
}

const FUNCTION_WORDS = ['preposition', 'conjunction', 'connector', 'adverb/connector', 'pronoun', 'determiner', 'particle', 'numeral', 'contraction', 'adverb'];
const NEAR_POS = { noun: ['phrase'], verb: ['phrase'], adjective: ['adverb', 'phrase'], adverb: ['adverb/connector', 'adjective', 'particle'], phrase: ['verb', 'noun'] };
const posDistance = (a, b) => (a === b ? 0 : NEAR_POS[a]?.includes(b) || (a !== 'adverb' && FUNCTION_WORDS.includes(a) && FUNCTION_WORDS.includes(b)) ? 1 : 2);

function editDistance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j];
      row[j] = Math.min(above + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return row[b.length];
}

const LOOKALIKE = 0.6;
// How alike two words look, 0–1; from LOOKALIKE on they are easily taken for each other.
function likeness(a, b) {
  if (a.pos === 'verb' && b.pos === 'verb' && a.stem === b.stem) return 0.95; // abgeben, ausgeben, geben
  const longest = Math.max(a.fold.length, b.fold.length);
  const shortest = Math.min(a.fold.length, b.fold.length);
  let start = 0;
  while (start < shortest && a.fold[start] === b.fold[start]) start++;
  let end = 0;
  while (end < shortest && a.fold[a.fold.length - 1 - end] === b.fold[b.fold.length - 1 - end]) end++;
  const shared = start >= 4 && start * 2 >= longest ? start : end >= 5 && end * 2 >= longest ? end : 0;
  const edits = (longest - shortest) * 2 > longest ? 0 : 1 - editDistance(a.fold, b.fold) / longest;
  return Math.max(edits, shared ? 0.45 + 0.5 * (shared / longest) : 0);
}

// One word as the rules below see it, from a row of the lexicon index and its entry in a level file. `also` is
// another wording of the same word's meaning: its senses count too, but it is never shown.
export function quizWord([id, article, word, level, topic, pos, , , altArticle], [plural, meaning], also = '') {
  const parts = also ? [...new Set([...meaningParts(meaning), ...meaningParts(also)])] : meaningParts(meaning);
  return {
    id, article, altArticle, word, plural, meaning, pos, topic, level, parts, cores: parts.map(core),
    key: spellingKey(word), fold: fold(word), tokens: plain(word).split(/\s+/), stem: pos === 'verb' ? verbStem(word) : ''
  };
}

// Every word of the given level's range that can be asked or offered. `rows` is the lexicon index, `details` the
// level files merged into one object; both levels of the range must be in it (see quizLevels). `families` says which
// families a word belongs to (familyIndex in wordParts.mjs).
export function buildQuizPool(rows, details, level, families) {
  const levels = new Set(quizLevels(level));
  return quizPoolOf(rows.filter(row => row[6] && levels.has(row[3]) && details[row[0]]?.[1]).map(row => quizWord(row, details[row[0]])), families);
}

export function quizPoolOf(words, families = new Map()) {
  // Meanings one word lists side by side (開心；快樂) are close enough that another word's 快樂 could pass for 開心.
  const related = new Map();
  for (const group of [...words.map(word => word.cores), ...MEANING_GROUPS]) {
    for (const a of group) for (const b of group) if (a !== b) related.set(a, (related.get(a) || new Set()).add(b));
  }
  return { words, byId: new Map(words.map(word => [word.id, word])), related, families };
}

const eitherWay = pairs => new Set(pairs.flatMap(([a, b]) => [`${a} ${b}`, `${b} ${a}`]));
const PAIRED = eitherWay(WORD_PAIRS);
const APART = eitherWay(TELL_APART);

// How far two words are from both being right for one question:
// 3 share a meaning or read the same, 2 are worded alike or listed as a pair, 1 are possibly synonyms, 0 are safe together.
function overlap(a, b, related) {
  if (a.key === b.key || a.meaning === b.meaning || a.parts.some(part => b.parts.includes(part))) return 3;
  if (PAIRED.has(`${a.key} ${b.key}`)) return 2;
  if (APART.has(`${a.key} ${b.key}`)) return 0;
  if (a.cores.some(x => b.cores.some(y => sameSense(x, y)))) return 2;
  // achten 尊重 and achten auf 注意: the longer entry contains the word on the card.
  if (a.tokens.length !== b.tokens.length && (a.tokens.length === 1 ? b.tokens.includes(a.key) : b.tokens.length === 1 && a.tokens.includes(b.key))) return 2;
  if (a.cores.some(x => b.cores.some(y => related.get(x)?.has(y)))) return 1;
  if (a.pos === 'verb' && b.pos === 'verb' && a.cores.some(x => b.cores.some(y => nearVerbs(x, y)))) return 1;
  return 0;
}

// The four options for one word, in the order they are shown; the right one is the entry with the asked id.
// `box` is the word's box before today, `confused` the ids it was mixed up with before today (confusions.mjs).
// `target` (a quizWord) is asked in place of the pool's own entry, for words the pool lacks or words differently.
// Returns null when the word is not in the pool either; fewer than four options only when the pool is too small.
export function quizOptions(pool, id, { day, box = 0, confused = [], target = pool.byId.get(id) }) {
  if (!target) return null;
  const close = box >= CLOSE_BOX;
  const family = pool.families.get(id) || [];
  const seed = close ? id : `${day}:${id}`;
  const ranked = [];
  for (const word of pool.words) {
    if (word.id === id) continue;
    const mixed = confused.indexOf(word.id);
    // aufmachen, zumachen, ausmachen or Geburtstag, Feiertag: another word made with the same part comes before any
    // other lookalike.
    const kin = family.some(key => pool.families.get(word.id)?.includes(key));
    const far = posDistance(target.pos, word.pos);
    const like = far < 2 || mixed >= 0 ? likeness(target, word) : 0;
    const sameTopic = target.topic === word.topic;
    const tier = mixed >= 0 ? 0 : kin || (far < 2 && like >= LOOKALIKE) ? 1 : far === 0 ? (sameTopic ? 2 : 3) : far === 1 ? 4 : 5;
    const longer = Math.abs(target.meaning.length - word.meaning.length);
    ranked.push({
      word, tier, first: tier === 0 ? mixed : kin ? -1 : tier === 1 ? far : 0,
      // Early on any of the similar words will do, so they change from day to day; later only the most similar.
      like: tier === 0 ? 0 : Math.floor(like * (close ? 10 : 4)), topic: tier === 1 && sameTopic ? 0 : 1,
      longer: close ? longer : Math.floor(longer / 3), order: scatterHash(`${seed}:${word.id}`)
    });
  }
  ranked.sort((a, b) => a.tier - b.tier || a.first - b.first || b.like - a.like || a.topic - b.topic || a.longer - b.longer || a.order - b.order);

  const chosen = [];
  // Doubtful pairs are only let in when there are too few safe ones; a shared meaning or spelling never is.
  for (const allowed of [0, 1, 2]) {
    for (const { word } of ranked) {
      if (chosen.length === OPTIONS - 1) break;
      if (!chosen.includes(word) && [target, ...chosen].every(other => overlap(other, word, pool.related) <= allowed)) chosen.push(word);
    }
  }
  return [target, ...chosen].map(word => ({ word, order: scatterHash(`${day}:${id}>${word.id}`) }))
    .sort((a, b) => a.order - b.order || (a.word.id < b.word.id ? -1 : 1)).map(entry => entry.word);
}

// The same options for a second look, each one place further on, so remembering where the answer was does not help.
export function turnOptions(options, look) {
  const by = Number(look || 0) % options.length;
  return [...options.slice(by), ...options.slice(0, by)];
}
