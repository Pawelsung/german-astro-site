// Lesson 1's multiple choice. The word asked is worded as in the bank being practised; the wrong answers come from the
// lexicon, as in the daily review. Without the lexicon (offline) the bank supplies them itself. Pure functions.
// `lexicon` is { rows, resolve, familyOf }: the index rows by id, which id a bank's word has (null for none), and the
// word families of an id (see wordParts.mjs).
import { buildQuizPool, optionText, quizOptions, quizPoolOf, quizWord } from './confusables.mjs';
import { isWaiting } from './reviewStore.mjs';
import { wordKey } from './vocabulary.mjs';

export const lexiconId = (word, lexicon) => lexicon?.resolve(word) || null;
// Words only the learner has (imported ones) are set against B1 words.
export const lexiconLevel = (word, lexicon) => lexicon?.rows.get(lexiconId(word, lexicon))?.[3] || 'B1';

// New: never answered here nor in the daily review. Waiting in the queue there is not an answer.
export const isNewWord = (word, record) => !word.attempts && !word.errors && (!record || isWaiting(record));

// A bank's word in the shape the review cards take: a row of the lexicon index and an entry of a level file.
export function wordCard(word, lexicon) {
  const known = lexicon?.rows.get(lexiconId(word, lexicon));
  const id = known?.[0] || wordKey(word);
  const practice = word.practice && typeof word.practice === 'object' ? word.practice : {};
  const forms = ['praesens_3sg', 'praeteritum_3sg', 'perfekt_3sg'].map(form => (typeof practice[form] === 'string' ? practice[form] : ''));
  return {
    id, known: !!known,
    row: [id, word.article || '', word.word, known?.[3] || word.level || '', known?.[4] || '', word.pos, 1, null, word.altArticle || ''],
    detail: [word.plural === '-' ? '' : word.plural || '', word.meaning, word.example || '', word.exampleZh || '', forms.some(Boolean) ? forms : 0]
  };
}

export const lexiconPool = (lexicon, details, level) => buildQuizPool([...lexicon.rows.values()], details, level, lexicon.familyOf);

export function bankPool(words, lexicon) {
  const cards = new Map();
  for (const word of words) {
    const card = wordCard(word, lexicon);
    if (!cards.has(card.id)) cards.set(card.id, card);
  }
  return { ...quizPoolOf([...cards.values()].map(card => quizWord(card.row, card.detail)), lexicon?.familyOf), cards };
}

// One question: { id, options, rows, details, known }, everything QuizCard needs. `known` holds the options that are
// lexicon words. `pool` is one of the two above and `details` what the lexicon says. Null when no wrong answer is left.
export function lessonQuestion({ word, lexicon = null, details = {}, pool, day, record, confused = [] }) {
  const asked = wordCard(word, lexicon);
  // The lexicon's part of speech is the one the pool goes by, and its wording of the meaning may be the wider one.
  const row = Object.assign([...asked.row], { 5: lexicon?.rows.get(asked.id)?.[5] || word.pos });
  const target = quizWord(row, asked.detail, details[asked.id]?.[1]);
  const options = quizOptions(pool, asked.id, { day, box: record?.b || 0, confused, target }).map(option => option.id);
  if (options.length < 2) return null;
  const cards = options.map(id => (id === asked.id ? asked : pool.cards?.get(id) || { id, known: true, row: lexicon.rows.get(id), detail: details[id] }));
  return {
    id: asked.id, options, known: new Set(cards.filter(card => card.known).map(card => card.id)),
    rows: new Map(cards.map(card => [card.id, card.row])), details: Object.fromEntries(cards.map(card => [card.id, card.detail]))
  };
}

// What a bank says about a word beyond its meaning, forms and example: [label, text] pairs. The textbook bank also
// holds notes to its editor, empty patterns and the word, the example or the meaning once more, which tell a learner
// nothing.
const EMPTY_PATTERN = /^(?:idiom|(?:v|n|m|f|adv|adj)\.(?: (?:refl|phr)\.)?|Das ist \.\.\. .*)$/;
const EDITOR_NOTE = /^(?:動詞練習建議|練習時注意|可放在 sein\/werden 後面)|適合做格位練習/;
const senses = text => text.replace(/^表示/, '').split(/[；;／/，,、]/).map(part => part.replace(/[\s。（）()]/g, '')).filter(Boolean);
const addsNothing = (usage, meaning) => { const known = senses(meaning); return senses(usage).every(sense => known.includes(sense)); };
export function wordExtras(word) {
  const practice = word.practice && typeof word.practice === 'object' ? word.practice : {};
  const pattern = practice.pattern || practice.examplePattern;
  const usage = practice.usageNoteZh;
  return [
    ['補充', word.note],
    ['用法', EMPTY_PATTERN.test(pattern) || [word.word, word.example].includes(pattern) ? '' : pattern],
    ['格位', practice.case],
    ['sich 的格位', practice.reflexiveCase],
    ['位置', practice.sentencePosition],
    ['', typeof usage === 'string' && !EDITOR_NOTE.test(usage) && !addsNothing(usage, word.meaning) ? usage : '']
  ].filter(([, value]) => typeof value === 'string' && value);
}

// Some banks write 國家/政府 and 朋友(女) where the lexicon has ； and （）, explain the grammar in brackets (雖然（從句）)
// or end a sentence with 。: among four options each of these would point at the answer.
const BANK_NOTE = /（(?:(?:定冠詞|從句|動詞|介系詞|代名詞|主句連接副詞|指示詞變格|主格／受格／與格|陽性受格等形式)|[^）]*依語境[^）]*|常用於否定句|不是一般[^）]*|不一定[^）]*|以星號[^）]*|位置，與格|方向，受格|多與[^）]*連用|常用於前往[^）]*|無冠詞地名|德式算法[^）]*|義大利文名稱|[^）]*本詞本身[^）]*)）/g;
export function lessonOption(meaning) {
  const text = meaning.replace(/\s*\/\s*/g, '；').replace(/\s*\(([^()]*)\)/g, '（$1）');
  return optionText(text.replace(BANK_NOTE, '') || text).replace(/(?<=.)[。！？]$/, '');
}
