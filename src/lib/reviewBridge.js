// Browser glue between lesson 1 and the review record. The lexicon index is fetched only here,
// so pages that never practise vocabulary do not pay for it.
import indexUrl from '../data/lexicon/site/index.json?url';
import a1Url from '../data/lexicon/site/A1.json?url';
import a2Url from '../data/lexicon/site/A2.json?url';
import b1Url from '../data/lexicon/site/B1.json?url';
import b2Url from '../data/lexicon/site/B2.json?url';
import c1Url from '../data/lexicon/site/C1.json?url';
import familiesUrl from '../data/lexicon/site/families.json?url';
import { PROGRESS_KEYS, readJSON, writeJSON } from './progressStorage';
import { applyLessonAnswer, decodeReview, encodeReview, mergeReview, queueNewWords } from './reviewStore.mjs';
import { buildResolver, migrateLegacyWords } from './reviewMigrate.mjs';
import { importLangLoopWords } from './langloopWords.mjs';
import { alignSavedWords as alignWithResolver, levelPresets, levelWords } from './vocabLevels.mjs';
import { familyIndex } from './wordParts.mjs';

const ARCHIVE_KEY = 'german-vocabulary-library-v1';
const DETAIL_URLS = { A1: a1Url, A2: a2Url, B1: b1Url, B2: b2Url, C1: c1Url };
const details = new Map();
let resolver = null;
let indexRows = null;
let loading = null;

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response.json();
}

function loadIndex() {
  if (indexRows) return Promise.resolve(indexRows);
  loading ||= fetchJson(indexUrl)
    .then(rows => { indexRows = rows; resolver = buildResolver(rows); return rows; })
    .finally(() => { loading = null; });
  return loading;
}

const loadResolver = () => loadIndex().then(() => resolver);

// The word families (wordParts.mjs) come with it. They only add to a question, so without them it still opens, and a
// connection that hangs holds it up once, for less than lesson 1's PATIENCE: `families` is then null and `familyOf`
// empty. The next question of lesson 1 looks again.
const FAMILIES_WAIT = 3000;
let families = null;
let familiesLoading = null;
let familiesWait = FAMILIES_WAIT;
async function loadFamilies() {
  if (!families) {
    familiesLoading ||= fetchJson(familiesUrl).then(data => { families = data; }).catch(e => console.error(e)).finally(() => { familiesLoading = null; });
    let timer;
    const late = new Promise(resolve => { timer = setTimeout(() => { familiesWait = 0; resolve(); }, familiesWait); });
    await Promise.race([familiesLoading, late]);
    clearTimeout(timer);
  }
  return { families, familyOf: familyIndex(families) };
}

const poolOf = rows => rows.filter(row => row[6]).map(row => ({ id: row[0], level: row[3] }));

export async function loadLexicon() {
  const [rows, kin] = await Promise.all([loadIndex(), loadFamilies()]);
  return { rows: new Map(rows.map(row => [row[0], row])), pool: poolOf(rows), ...kin };
}

// What a lesson 1 question needs: every row by id, and which of them a word of any bank is (null for none).
let lessonLexicon = null;
export async function loadLessonLexicon() {
  const [rows, kin] = await Promise.all([loadIndex(), loadFamilies()]);
  if (!lessonLexicon || (kin.families && !lessonLexicon.families)) lessonLexicon = { rows: new Map(rows.map(row => [row[0], row])), resolve: resolver, ...kin };
  return lessonLexicon;
}

export async function loadLevelDetails(levels) {
  await Promise.all(levels.filter(level => !details.has(level)).map(async level => { details.set(level, await fetchJson(DETAIL_URLS[level])); }));
  return Object.assign({}, ...levels.map(level => details.get(level)));
}

export const loadLevelPresets = () => loadIndex().then(rows => levelPresets(rows, decodeReview(readStoredReview())));

export async function loadLevelWords(level) {
  const [rows, levelDetails] = await Promise.all([loadIndex(), loadLevelDetails([level])]);
  return levelWords(rows, levelDetails, level);
}

// Older word banks list nouns such as Angehörige with der only; the lexicon also knows die.
// Returns a function that adds the second article to a word (altArticle is not part of wordKey).
export async function secondArticles() {
  const rows = await loadIndex();
  const second = new Map(rows.filter(row => row[8]).map(row => [row[0], row[8]]));
  return word => {
    if (!word?.article || word.altArticle) return word;
    const id = (word.id && second.has(word.id) ? word.id : null) || resolver(word);
    const alt = id && second.get(id);
    return alt && alt !== word.article ? { ...word, altArticle: alt } : word;
  };
}

export const alignSavedWords = saved => loadResolver().then(resolve => alignWithResolver(saved, resolve));

export const readStoredReview = () => readJSON(PROGRESS_KEYS.review, null);

export const readReviewRecord = id => decodeReview(readStoredReview()).words[id];

// writeJSON reports failure by event only, so a save is confirmed by reading it back.
export function saveReview(review) {
  const encoded = encodeReview(review);
  writeJSON(PROGRESS_KEYS.review, encoded);
  return readStoredReview()?.words === encoded.words;
}

export async function migrateLessonProgress() {
  const resolve = await loadResolver();
  const result = migrateLegacyWords({
    currentWords: readJSON(PROGRESS_KEYS.lesson1Words, []),
    archive: readJSON(ARCHIVE_KEY, {}),
    review: decodeReview(readStoredReview()),
    resolve
  });
  const saved = result.addedWords || result.addedStars ? saveReview(result.review) : true;
  return { ...result, saved };
}

// Practice before the index has loaded is not lost: the migration picks it up on the next visit.
export function recordLessonPractice(word, outcome) {
  const id = resolver?.(word);
  if (!id) return;
  const review = decodeReview(readStoredReview());
  const next = applyLessonAnswer(id, review.words[id], outcome);
  if (!next || next === review.words[id]) return;
  review.words[id] = next;
  saveReview(review);
}

export function mergeImportedReview(stored) {
  return saveReview(mergeReview(decodeReview(readStoredReview()), decodeReview(stored)));
}

// Words saved in LangLoop's word list join the review here; returns how many were added.
export async function importFromLangLoop(words) {
  const pool = poolOf(await loadIndex());
  const { review, added } = importLangLoopWords(decodeReview(readStoredReview()), words, new Set(pool.map(word => word.id)));
  if (added.length) saveReview(review);
  return added.length;
}

// Matches a tapped word to its word-list entry (see listening.mjs); loads the index on first use.
export async function loadWordMatcher() {
  const [rows, { buildWordMatcher }] = await Promise.all([loadIndex(), import('./listening.mjs')]);
  return buildWordMatcher(rows);
}

// A word saved from the listening or writing page joins the review now, like a LangLoop save.
export const addToReview = ids => importFromLangLoop(ids.map(lexiconId => ({ lexiconId, updatedAt: new Date().toISOString() })));

// A mind map's unseen words join the review as new words waiting their turn (first in line for the day's new-word
// places); returns how many were added, or -1 when saving failed.
export async function learnFromMap(ids) {
  const pool = poolOf(await loadIndex());
  const { review, added } = queueNewWords(decodeReview(readStoredReview()), ids, new Set(pool.map(word => word.id)));
  if (added.length && !saveReview(review)) return -1;
  return added.length;
}
