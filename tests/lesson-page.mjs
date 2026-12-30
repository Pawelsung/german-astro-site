// The lesson 1 page without a browser, for lesson1-retry and lesson1-quiz: real rules, real question hook, and a small
// lexicon whose words are the bank's own letters.
import * as confusables from '../src/lib/confusables.mjs';
import * as confusions from '../src/lib/confusions.mjs';
import * as colors from '../src/lib/grammarColors.mjs';
import { ARCHIVE_KEY, archiveProgress } from '../src/lib/lesson1Sync.mjs';
import * as lessonQuiz from '../src/lib/lessonQuiz.mjs';
import * as retry from '../src/lib/lessonRetry.mjs';
import * as store from '../src/lib/reviewStore.mjs';
import { createRoundTracker } from '../src/lib/roundTracker.mjs';
import * as practice from '../src/lib/vocabPractice.mjs';
import * as vocabulary from '../src/lib/vocabulary.mjs';
import { all, load, mount, ofClass, ofType, settle } from './mount.mjs';

export const UI_KEY = 'german-vocabulary-workspace-v1';
export const TODAY = 20000;
export const LETTERS = [...'abcdefghijklmnop'];
export const word = (id, w, meaning, more = {}) => ({ id, article: '', word: w, meaning, pos: more.article ? 'noun' : 'verb', category: 'Gruppe 1', groupOrder: 0, errors: 0, ...more });
// Words practised before, so nothing is introduced; pass { attempts: 0 } for new ones.
export const bankOf = (letters, more = { attempts: 1 }) => letters.map((letter, i) => word(`id-${letter}`, `${letter}wort`, `意思${letter}`, { ...(i % 2 ? { article: 'der' } : {}), ...more }));

const LEXICON = LETTERS.map((letter, i) => [`lex-${letter}`, i % 2 ? 'der' : '', `${letter}wort`, 'B1', 'general', i % 2 ? 'noun' : 'verb', 1]);
const DETAILS = Object.fromEntries(LETTERS.map(letter => [`lex-${letter}`, ['', `意思${letter}`, '', '', 0]]));
const text = tree => (Array.isArray(tree) ? tree.map(text).join('') : tree?.props ? text(tree.props.children) : tree === null || tree === undefined || typeof tree === 'boolean' ? '' : String(tree));

// `review` is the daily review's record per lexicon id; `network` runs before the word files arrive and may throw.
// `files` are the bank files by path; without any, the page keeps the words of `bank`. `kin` gives the verb families
// known when the lexicon is asked for: { families, familyOf }. `levels` are the graded banks: { A1: words }.
export async function lesson(t, { bank = bankOf(LETTERS), ui = {}, review = {}, network = async () => {}, index = async () => {}, reviewRequested = false, files = {}, kin = () => ({}), levels = {} } = {}) {
  let words = bank;
  const box = new Map([[UI_KEY, { preset: 'custom', chapter: 'all', mode: 'learn', index: 0, filter: 'all', ...ui }]]);
  const recorded = [], outcomes = [], cues = [], fetched = [];
  const records = { ...review };
  const listeners = new Map();
  const clock = { now: Date.now(), day: TODAY };
  t.mock.method(Date, 'now', () => clock.now);
  globalThis.window = { addEventListener: (type, run) => listeners.set(type, [...(listeners.get(type) || []), run]), removeEventListener() {} };
  globalThis.HTMLElement ??= class {};
  globalThis.document = { activeElement: null };
  const realFetch = globalThis.fetch;
  globalThis.fetch = async path => ({ ok: true, json: async () => files[path] || [] });
  t.after(() => { delete globalThis.window; delete globalThis.document; globalThis.fetch = realFetch; });
  const resolve = w => LEXICON.find(row => row[2] === w.word)?.[0] || null;
  const data = {
    readJSON: (key, fallback) => (key === 'words' ? words : box.get(key)) ?? fallback, writeJSON: (key, value) => box.set(key, value),
    dayNumber: date => (date ? store.dayNumber(date) : clock.day)
  };
  let lexicon; // the same object until something new has arrived, as in reviewBridge
  const { useLessonQuiz } = await load('hooks/useLessonQuiz.js', {
    ...confusables, ...confusions, ...lessonQuiz, ...vocabulary, ...data,
    loadLessonLexicon: async () => {
      await index();
      const found = kin();
      if (!lexicon || found.families !== lexicon.families) lexicon = { rows: new Map(LEXICON.map(row => [row[0], row])), resolve, ...found };
      return lexicon;
    },
    loadLevelDetails: async levels => { fetched.push(levels.join()); await network(); return DETAILS; },
    readReviewRecord: id => records[id]
  });
  const names = ['ArrowLeft', 'ArrowRight', 'Check', 'CheckCircle', 'Download', 'MoreHorizontal', 'Search', 'Settings2', 'Star', 'Upload', 'Volume2', 'X', 'XCircle',
    'UmlautKeys', 'VocabPicker', 'SpeakButton', 'RoundPill', 'RoundResult', 'LessonMenu', 'IntroCard', 'QuizCard'];
  let ratingKeys;
  const stored = []; // every list the page has written
  let mounted; // as in the browser, a change of the words shows at once
  const { default: VocabularyTrainer } = await load('components/VocabularyTrainer.jsx', {
    ...Object.fromEntries(names.map(name => [name, name])), ...retry, ...practice, ...vocabulary, ...colors, ...confusables, ...confusions, ...lessonQuiz, ...store, ...data, useLessonQuiz,
    KEY_PAUSE: 350, CONFIRM_BUTTONS: [], useRatingKeys: options => { ratingKeys = options; },
    PROGRESS_KEYS: { lesson1Words: 'words', lesson1Stats: 'stats' }, isReviewRequested: () => reviewRequested,
    useGermanSpeech: () => ({ voices: [], speak() {}, speechMessage: '' }),
    useStoredProgress: () => [words, next => { words = typeof next === 'function' ? next(words) : next; stored.push(words); mounted?.render(); }, next => { words = next; mounted?.render(); }],
    archiveProgress, alignSavedWords: async list => list, secondArticles: async () => w => w, loadLevelPresets: async () => Object.keys(levels).map(level => ({ id: `level-${level}`, level, label: level })), loadLevelWords: async level => levels[level],
    migrateLessonProgress: async () => {}, mergeImportedReview() {}, readStoredReview: () => null,
    recordLessonPractice: (w, outcome) => {
      recorded.push([w.id, outcome.correct]); outcomes.push(outcome);
      const id = resolve(w);
      const next = id && store.applyLessonAnswer(id, records[id], outcome, { today: TODAY });
      if (next) records[id] = next;
    },
    answerCue: (correct, label) => { cues.push(correct); return createdRounds.record(correct, label); }, ignorePracticeKey: () => false, playAnswerSound() {}, useAnswerShortcuts() {}, useRevealOnShow: () => ({ current: null })
  });
  const createdRounds = createRoundTracker();
  const page = mount(() => VocabularyTrainer());
  mounted = page;
  await settle(); await settle();
  const one = type => all(page.out, ofType(type))[0]?.props;
  const letterOf = german => german?.slice(0, 1);
  const own = {
    page, stored, recorded, outcomes, cues, fetched, records, box, clock, word: id => words.find(w => w.id === `id-${id}`), ui: () => box.get(UI_KEY),
    // The words as another device left them.
    synced(change) { words = words.map(change); page.render(); },
    // The words as a tab with another bank open leaves them: it keeps the progress of these in the archive first.
    replaced(bank) { box.set(ARCHIVE_KEY, archiveProgress(box.get(ARCHIVE_KEY) || {}, words)); words = bank; page.render(); },
    pick: preset => one('VocabPicker').onPickPreset(preset),
    chapter: key => one('VocabPicker').onPickChapter(key),
    cardKey: () => all(page.out, ofClass('vocab-quiz'))[0].props.key,
    quiz: () => one('QuizCard'), intro: () => one('IntroCard'), ratingKeys: () => ratingKeys,
    // The letter on screen; an introduction is marked with a plus.
    letter: () => (one('IntroCard') ? `${letterOf(one('IntroCard').row[2])}+` : letterOf(one('QuizCard')?.rows.get(one('QuizCard').id)[2])),
    wrong() { const quiz = one('QuizCard'); return quiz.options.find(id => id !== quiz.id); },
    choose(right = true) { const quiz = one('QuizCard'); quiz.onChoose(right ? quiz.id : own.wrong()); },
    // One card dealt with: an introduction is read, a question answered (true 會了, 'guess' 其實是猜的, false wrong).
    rate(known) {
      if (one('IntroCard')) { one('IntroCard').onNext(); return; }
      own.choose(!!known);
      const quiz = one('QuizCard');
      if (known && !quiz.again) quiz.onRate(known === 'guess' ? store.RATINGS.UNSURE : store.RATINGS.KNOW);
      else quiz.onNext();
    },
    play(count, known = () => true) { const seen = []; for (let i = 0; i < count; i++) { seen.push(own.letter()); own.rate(known(own.letter())); } return seen.join(' '); },
    button: label => all(page.out, ofType('button')).find(b => text(b).startsWith(label))?.props,
    // The letters that come up while 上一個 or 跳過 is pressed `count` times.
    press(label, count) { const seen = []; for (let i = 0; i < count; i++) { own.button(label).onClick(); seen.push(own.letter()); } return seen.join(' '); },
    mode(label) { all(page.out, ofType('button')).find(b => text(b) === label).props.onClick(); },
    filter(label) { own.mode(label); },
    key(key) { const event = { key, preventDefault() { event.prevented = true; } }; listeners.get('keydown').at(-1)(event); return !!event.prevented; },
    result: () => all(page.out, ofType('RoundResult'))[0]?.props,
    meta: () => text(all(page.out, ofClass('vocab-card-meta'))[0]),
    error: () => text(all(page.out, ofClass('vocab-error'))[0]), empty: () => text(all(page.out, ofClass('vocab-empty'))[0]), message: () => text(all(page.out, ofClass('speech-toast'))[0]),
    search(value) { all(page.out, ofType('input')).find(i => i.props['aria-label'] === '搜尋單字或中文').props.onChange({ target: { value } }); },
    title: () => text(all(page.out, ofType('h3'))[0]),
    type(value) { all(page.out, ofType('input')).find(i => i.props.id === 'vocab-answer').props.onChange({ target: { value } }); all(page.out, ofType('form'))[0].props.onSubmit({ preventDefault() {} }); },
    feedback: () => text(all(page.out, ofClass('vocab-feedback'))[0]),
    next() { all(page.out, ofClass('vocab-primary'))[0].props.onClick(); }
  };
  return own;
}
