import { useGermanSpeech } from '../hooks/useGermanSpeech';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle, Download, MoreHorizontal, Search, Settings2, Star, Upload, Volume2, X, XCircle } from 'lucide-react';
import { PROGRESS_KEYS, readJSON, writeJSON, isReviewRequested } from '../lib/progressStorage';
import { useStoredProgress } from '../hooks/useStoredProgress';
import { useLessonQuiz } from '../hooks/useLessonQuiz';
import UmlautKeys from './lesson/UmlautKeys.jsx';
import { archiveProgress } from '../lib/lesson1Sync.mjs';
import { POS_LABELS, wordKey, normalizeVocabulary, mergeVocabularyProgress, chaptersFor, filterVocabulary, practiceOrder, articleExplanation, migrateVocabularyUI } from '../lib/vocabulary.mjs';
import { KEY_PAUSE, answerCue, ignorePracticeKey, playAnswerSound, useAnswerShortcuts, useRevealOnShow } from '../lib/answerFeedback';
import { turnOptions } from '../lib/confusables.mjs';
import { CONFUSIONS_KEY, noteConfusion } from '../lib/confusions.mjs';
import { lessonOption, wordExtras } from '../lib/lessonQuiz.mjs';
import { RATINGS, isLeech } from '../lib/reviewStore.mjs';
import { alignSavedWords, secondArticles, loadLevelPresets, loadLevelWords, migrateLessonProgress, mergeImportedReview, readStoredReview, recordLessonPractice } from '../lib/reviewBridge.js';
import VocabPicker from './VocabPicker.jsx';
import SpeakButton from './lesson/SpeakButton.jsx';
import IntroCard from './review/IntroCard.jsx';
import QuizCard from './review/QuizCard.jsx';
import { CONFIRM_BUTTONS, useRatingKeys } from './review/ReviewParts.jsx';
import { RoundPill, RoundResult } from './RoundSummary.jsx';
import { LessonMenu } from './lesson/LessonMenu.jsx';
import { articlesOf, nounGender } from '../lib/grammarColors.mjs';
import { MISS_REASONS, checkProduction, checkTyped, correctNote, findClozeTarget, productionAnswer, productionAnswers, typedOtherWord } from '../lib/vocabPractice.mjs';
import { addRetry, backTo, dropRetry, indexOfWord, nextQuestion, previousQuestion, resumeIndex } from '../lib/lessonRetry.mjs';

const UI_KEY = 'german-vocabulary-workspace-v1';
const CACHE_KEY = 'german-vocabulary-library-v1';
const DEFAULT_PRESET = 'schritte-b1-1';
const modes = [['learn', '四選一'], ['produce', '中→德'], ['cloze', '填空'], ['article', '冠詞'], ['spell', '聽寫'], ['pos', '詞性'], ['list', '字典']];
const TYPED_MODES = ['produce', 'cloze'];

// das／der Virus: each article in its own gender colour, the usual one first. The space before the
// word stays inside the last span, so a one-article noun renders exactly as before.
function ArticleLabel({ word }) {
  const articles = articlesOf(word);
  return articles.map((article, i) => <React.Fragment key={article}>{i > 0 && '／'}<span className={`g-${nounGender({ ...word, article })}`}>{article}{i === articles.length - 1 ? ' ' : ''}</span></React.Fragment>);
}
const readWords = () => { try { return normalizeVocabulary(readJSON(PROGRESS_KEYS.lesson1Words, [])); } catch { return []; } };
const button = 'inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-sm font-bold transition-colors hover:border-sky-solid hover:bg-sky-soft/60 disabled:opacity-40';
const field = 'min-h-11 w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm';
// Shown (its introduction was read) but never answered.
const isUnasked = word => word.seen > 0 && !word.attempts && !word.errors;
const emptyUI = { preset: DEFAULT_PRESET, chapter: 'all', mode: 'learn', index: 0, filter: 'all' };

// "der Erlebnis" → "E _ _ _ _ _ _ _ _": first letter and length only, so the hint never gives away the article.
function hintFor(answer) {
  const word = String(answer).replace(/^(der|die|das)\s+/, '');
  return word.split(' ').map((part) => [...part].map((char, i) => (i === 0 ? char : '_')).join(' ')).join('   ');
}

const POS_CHOICES = ['noun', 'verb', 'adjective', 'adverb', 'connector', 'preposition', 'phrase'];

// Four part-of-speech choices that stay stable for a word: the answer plus three distractors
// that are not part of it (so "adverb/connector" never sits next to "adverb" or "connector").
function posOptions(word) {
  const answer = word.pos;
  const parts = String(answer).split('/');
  let seed = [...wordKey(word)].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const next = () => (seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296;
  const pool = POS_CHOICES.filter(pos => !parts.includes(pos)).sort(() => next() - 0.5);
  return [answer, ...pool.slice(0, 3)].sort(() => next() - 0.5);
}

// What the bank adds about a word, on the introduction and after answering.
function WordExtras({ word }) {
  const rows = wordExtras(word);
  const forms = word.practice?.present;
  const present = forms && typeof forms === 'object' ? Object.entries(forms).filter(([, value]) => typeof value === 'string' && value) : [];
  if (!rows.length && !present.length) return null;
  return <div className="vocab-extras">
    {rows.map(([label, value]) => <p key={label + value}>{label && <strong>{label}：</strong>}{value}</p>)}
    {/* Enter opens the list here instead of going on to the next card. */}
    {present.length > 0 && <details onKeyDown={event => { if (event.key === 'Enter') event.stopPropagation(); }}><summary>查看現在式變化</summary>{present.map(([person, value]) => <p lang="de" key={person}>{value}</p>)}</details>}
  </div>;
}

// Focus left on a mode tab or other control would make the next Enter press it and reset the question.
function dropButtonFocus() {
  const focused = document.activeElement;
  if (focused instanceof HTMLElement && focused.tagName === 'BUTTON' && !focused.hasAttribute('data-answer-option')) focused.blur();
}
// The same for a control that was clicked; reached with the keyboard it keeps the focus.
const dropPointerFocus = event => { if (event.detail > 0) dropButtonFocus(); };

// The word a workspace has stopped at while all words are shown; null under another filter.
const stoppedAt = (words, ui) => {
  const range = ui.filter === 'all' ? filterVocabulary(practiceOrder(words, ui), ui) : [];
  return range.length ? wordKey(range[ui.index % range.length] || range[0]) : null;
};

// The place saved with the workspace, or a few words earlier when words introduced there were never asked.
function resumeUI(words, ui) {
  if (ui.mode !== 'learn') return ui;
  return { ...ui, index: resumeIndex(filterVocabulary(practiceOrder(words, ui), ui), ui.index, isUnasked) };
}

export default function VocabularyTrainer() {
  const [words, setWords, showWords] = useStoredProgress(PROGRESS_KEYS.lesson1Words, readWords);
  // Where 全部 stopped while a filter or a search is on, so that looking at 待複習 does not lose the place in the bank.
  const [opened] = useState(() => stoppedAt(words, { ...emptyUI, ...migrateVocabularyUI(readJSON(UI_KEY, {})) }));
  const allPlace = useRef(opened);
  const [ui, setUI] = useState(() => resumeUI(words, { ...emptyUI, ...(words.length && !readJSON(UI_KEY, null) ? { preset: words.some(w => w.lesson) ? DEFAULT_PRESET : 'custom' } : {}), ...migrateVocabularyUI(readJSON(UI_KEY, {})), ...(isReviewRequested() ? { chapter: 'all', filter: 'review', mode: 'learn', index: 0 } : {}) }));
  const [presets, setPresets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState('');
  const [hint, setHint] = useState(false);
  const answerInput = useRef(null);
  const [feedback, setFeedback] = useState(null);
  const [tools, setTools] = useState(false);
  const [voice, setVoice] = useState(() => readJSON(PROGRESS_KEYS.lesson1Stats, {})?.voices?.selectedURI || '');
  const [rate, setRate] = useState(() => readJSON(PROGRESS_KEYS.lesson1Stats, {})?.voices?.rate || 0.9);
  const { voices, speak, speechMessage } = useGermanSpeech({ voiceURI: voice, rate });
  const [session, setSession] = useState({ done: 0, correct: 0 });
  // The tenth answer fills a round: its explanation stays on screen, and moving on opens the result page.
  const [finishedRound, setFinishedRound] = useState(null);
  const [result, setResult] = useState(null);
  const mergedBank = useRef(null);
  const request = useRef(0);
  const fileInput = useRef(null);
  const menu = useRef(null);
  const modeTabs = useRef(null);
  const submitting = useRef(false);
  // Freeze current question after answering so a resolved review item stays visible.
  const [isBack, setIsBack] = useState(false);
  const [answeredWord, setAnsweredWord] = useState(null);
  // The multiple choice once an option was picked: { question, options, option, correct, again, place, saved, articleNoted,
  // at }. A right answer is saved only when the learner has said whether it was known; `pickedNow` keeps a double tap
  // from counting twice.
  const [picked, setPickedState] = useState(null);
  const pickedNow = useRef(null);
  const setPicked = next => { pickedNow.current = next; setPickedState(next); };
  const looks = useRef(new Map()); // how often each word was answered since the page opened
  // Counts the cards shown, so the same word coming up twice in a row is a new card.
  const [turn, setTurn] = useState(0);
  const shownAt = useRef(0);
  // Words to ask again, and the one shown over the normal order (lessonRetry.mjs). `drill` is "重練這幾個字": its own
  // short list, while ui.index keeps the place to return to and `kept` the words that were waiting then.
  const [retries, setRetries] = useState([]);
  const [overlay, setOverlay] = useState(null);
  const under = useRef(null); // the word in the order beneath the overlay: answering may move it to another place
  const [drill, setDrill] = useState(null);
  const parked = useRef([]); // multiple choice's waiting words while another mode is open
  const trail = useRef([]); // the words shown before this one, for 上一個
  const missed = useRef([]);
  const chapters = useMemo(() => chaptersFor(words), [words]);
  const ordered = useMemo(() => practiceOrder(words, ui), [words, ui.preset, ui.mode === 'list']);
  const inRange = useMemo(() => filterVocabulary(ordered, { ...ui, query }), [ordered, ui.chapter, ui.filter, ui.mode, query]);
  const filtered = drill ? drill.keys.map(key => words.find(w => wordKey(w) === key)).filter(Boolean) : inRange;
  const index = drill ? drill.index : ui.index % Math.max(filtered.length, 1);
  const current = answeredWord || (overlay && words.find(w => wordKey(w) === overlay)) || filtered[index];
  // A second look on the same day: the answer is practice only and neither clears nor adds to what is stored for review.
  const waiting = current && retries.find(retry => retry.key === wordKey(current));
  const isAgain = !!current && (!!drill || !!(waiting && !waiting.first));
  // Multiple choice: a new word is introduced first; going back to it before its question is due shows that card again.
  const asking = ui.mode === 'learn' && !loading && !result && !!current;
  const quiz = useLessonQuiz({ word: asking ? current : null, words, turn });
  const isNew = asking && !picked && !drill && quiz.ready && quiz.isNew && (!waiting || (isBack && waiting.wait > 0));
  const question = picked ? picked.question : asking && quiz.ready && !isNew ? quiz.question() : undefined;
  const isIntro = isNew || question === null; // null: too few words to choose between
  const options = picked ? picked.options : question ? turnOptions(question.options, isAgain ? Math.max(1, looks.current.get(wordKey(current)) || 0) : 0) : [];
  const at = overlay && current ? filtered.findIndex(w => wordKey(w) === wordKey(current)) : index;
  const position = at < 0 ? '上一個' : `${Math.min(at + 1, Math.max(filtered.length, 1))} / ${Math.max(filtered.length, answeredWord ? 1 : 0)}`;
  const place = picked ? picked.place : isNew ? `新字 · ${position}` : (feedback ? feedback.again : isAgain) && !drill ? '再考一次' : waiting?.first ? '新字，第一次考'
    : overlay && (waiting || drill) ? '再考一次' : position;
  const selectedPreset = presets.find(p => p.id === ui.preset);

  function change(patch, index = 0) {
    setIsBack(false);
    setUI(prev => ({ ...prev, ...patch, index }));
    setRetries([]); setOverlay(null); setDrill(null); parked.current = []; trail.current = [];
    clearAnswer(); setFinishedRound(null);
  }
  // Narrows the range, or opens it again at the place 全部 was left.
  function changeRange(patch, text = query) {
    if (ui.filter === 'all' && !query) allPlace.current = stoppedAt(words, ui);
    const next = { ...ui, ...patch };
    const order = practiceOrder(words, next);
    const range = next.filter === 'all' && !text && allPlace.current ? filterVocabulary(order, next) : [];
    setQuery(text);
    // The mode may have changed meanwhile to one that cannot ask that word: then the next one it can.
    change(patch, range.length ? resumeUI(words, { ...next, index: indexOfWord(range.map(wordKey), filterVocabulary(order, { chapter: next.chapter }).map(wordKey), allPlace.current) }).index : 0);
  }
  // The range that is on already keeps its place; during 重練這幾個字 it leads back to it.
  function changeChapter(chapter) {
    if (chapter === ui.chapter) { if (drill) changeRange({}); return; }
    allPlace.current = null;
    change({ chapter });
  }
  function clearAnswer() {
    setFeedback(null); setPicked(null); setAnsweredWord(null); setAnswer(''); setHint(false); submitting.current = false;
    setTurn(count => count + 1); shownAt.current = Date.now();
  }
  // Stays with the word on screen, or goes to the next one the new mode can ask. The words multiple choice still has to
  // ask, for the first time or again, wait until it is open again.
  function changeMode(mode) {
    if (mode === ui.mode) return;
    const unasked = ui.mode === 'learn' ? (drill ? drill.kept : retries) : parked.current;
    moveToMode(mode);
    if (mode === 'learn') setRetries(unasked);
    else parked.current = unasked;
  }
  function moveToMode(mode) {
    if (!current) { change({ mode }); return; }
    const order = practiceOrder(words, { preset: ui.preset, mode });
    const keys = filterVocabulary(order, { ...ui, mode, query }).map(wordKey);
    change({ mode }, indexOfWord(keys, filterVocabulary(order, { chapter: ui.chapter }).map(wordKey), wordKey(current)));
  }
  useEffect(() => { writeJSON(UI_KEY, ui); }, [ui]);
  useEffect(() => {
    const tabs = modeTabs.current;
    const active = tabs?.querySelector('[aria-pressed="true"]');
    if (!active) return;
    // Move only the mode strip; restoring a saved mode must not scroll the page.
    const strip = tabs.getBoundingClientRect();
    const selected = active.getBoundingClientRect();
    if (selected.left < strip.left) tabs.scrollLeft += selected.left - strip.left;
    else if (selected.right > strip.right) tabs.scrollLeft += selected.right - strip.right;
  }, [ui.mode, result]);
  useEffect(() => { migrateLessonProgress().catch(e => console.warn('review migration skipped', e)); }, []);
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(''), 4000);
    return () => clearTimeout(timer);
  }, [message]);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/vocab/index.json', { signal: controller.signal }).then(res => {
      if (!res.ok) throw new Error('無法載入字庫清單，請重新整理再試。');
      return res.json();
    }).then(async list => {
      // Older banks must keep working even if the graded lexicon cannot be fetched.
      const all = [...await loadLevelPresets().catch(() => []), ...list];
      setPresets(all);
      // The bank is read from its file at every visit, or words already on this device would keep the meanings they were
      // saved with. Imported words have no file, and neither has a level while the lexicon cannot be fetched.
      const bank = all.find(p => p.id === ui.preset);
      if (bank || !words.length) await loadPreset(bank || all.find(p => p.id === DEFAULT_PRESET), true);
      else {
        if (!readJSON(UI_KEY, null)) change({ preset: words.some(w => w.lesson) ? DEFAULT_PRESET : 'custom' });
        // A bank saved before its nouns had a second article picks it up here.
        secondArticles().then(add => { if (words.some(w => add(w) !== w)) setWords(prev => prev.map(add)); }).catch(() => {});
        setLoading(false);
      }
    }).catch(e => { if (e.name !== 'AbortError') { setError(e.message); setLoading(false); } });
    return () => { controller.abort(); request.current++; };
  }, []);
  function saveAudio(next) {
    const previous = readJSON(PROGRESS_KEYS.lesson1Stats, {});
    writeJSON(PROGRESS_KEYS.lesson1Stats, { ...previous, voices: { ...previous?.voices, rate, selectedURI: voice, ...next } });
  }
  async function loadPreset(preset, initial = false) {
    if (!preset) return 0;
    const id = ++request.current; setLoading(true); setError('');
    try {
      let raw;
      if (preset.level) raw = await loadLevelWords(preset.level).catch(() => { throw new Error('字庫暫時無法載入，原有紀錄已保留。'); });
      else {
        const res = await fetch(preset.path);
        if (!res.ok) throw new Error('字庫暫時無法載入，原有紀錄已保留。');
        raw = await res.json();
      }
      let incoming = normalizeVocabulary(raw);
      if (!preset.level) incoming = await secondArticles().then(add => incoming.map(add)).catch(() => incoming);
      if (preset.id === DEFAULT_PRESET) mergedBank.current = incoming;
      if (!incoming.length) throw new Error('字庫沒有可用的單字。');
      if (id !== request.current) return 0;
      // Other banks keep only their progress (see lesson1Sync.mjs); the full words come from the bank files.
      const archive = archiveProgress(readJSON(CACHE_KEY, {}), readWords());
      writeJSON(CACHE_KEY, archive);
      const saved = preset.level ? await alignSavedWords(Object.values(archive)) : Object.values(archive);
      if (id !== request.current) return 0;
      const merged = mergeVocabularyProgress(incoming, saved);
      setWords(merged);
      // Opening the page goes on where the last visit stopped; picking a bank starts it from the top.
      const start = !initial ? { preset: preset.id, chapter: 'all', filter: 'all', index: 0 }
        : ui.preset !== preset.id ? { ...ui, preset: preset.id, index: 0 } : words.length ? null : resumeUI(merged, ui);
      if (!initial) { setQuery(''); allPlace.current = null; }
      if (start) change(start, start.index);
      // With words on this device the place was looked up when the page opened; once more would go back further, and
      // undo a mode or filter chosen while the file was on its way.
      else clearAnswer();
      if (!initial) setMessage(`已載入 ${preset.label}，既有錯題與收藏已保留。`);
      return chaptersFor(merged).length;
    } catch (e) { if (id === request.current) setError(e.message); return 0; }
    finally { if (id === request.current) setLoading(false); }
  }
  useEffect(() => {
    if (ui.preset !== DEFAULT_PRESET || !mergedBank.current || loading) return;
    if (JSON.stringify(mergeVocabularyProgress(mergedBank.current, words)) === JSON.stringify(words)) return;
    // Another tab put its own bank in the place of this one, or an older edition of it. The progress of the words it
    // lacks is in the archive only. The list is stored again with the next answer, not now: the other tab would do the same.
    const archive = archiveProgress(readJSON(CACHE_KEY, {}), words);
    writeJSON(CACHE_KEY, archive);
    showWords(mergeVocabularyProgress(mergedBank.current, Object.values(archive)));
  }, [words, ui.preset, loading, showWords]);

  function refreshLevels() {
    loadLevelPresets().then(levels => setPresets(prev => [...levels, ...prev.filter(p => !p.level)])).catch(() => {});
  }
  // `patch` may be a function of the word as it is stored now.
  function updateWord(patch) {
    if (!current) return;
    const key = wordKey(current);
    setWords(previous => previous.map(w => wordKey(w) === key ? { ...w, ...(typeof patch === 'function' ? patch(w) : patch), updatedAt: new Date().toISOString() } : w));
  }
  // What every answer does, in all modes: the sound, the day's and the round's count. Returns the summary when it fills
  // a round, with the words missed in it.
  function countAnswer(correct) {
    const key = wordKey(current);
    if (!correct && !missed.current.includes(key)) missed.current.push(key);
    const summary = answerCue(correct, `${current.article ? `${current.article} ` : ''}${current.word}（${current.meaning}）`);
    setSession(s => ({ done: s.done + 1, correct: s.correct + Number(correct) }));
    if (!summary) return null;
    const keys = missed.current;
    missed.current = [];
    return { ...summary, missed: keys };
  }
  // What an answer means for the word: its counts and review mark, and whether it is asked again. A guess stays marked.
  const errorsAfter = (w, correct, guessed) => (!correct ? (w.errors || 0) + 1 : isAgain ? w.errors || 0 : guessed ? Math.max(1, w.errors || 0) : 0);
  function saveAnswer(correct, guessed = false) {
    const key = wordKey(current);
    updateWord(w => ({ errors: errorsAfter(w, correct, guessed), attempts: (w.attempts || 0) + 1, correct: (w.correct || 0) + Number(correct) }));
    setRetries(list => (correct && !guessed ? dropRetry(list, key) : addRetry(list, key)));
  }
  function submit(value) {
    if (!current || feedback || submitting.current || !String(value).trim()) return;
    submitting.current = true;
    dropButtonFocus();
    const cloze = ui.mode === 'cloze' ? findClozeTarget(current) : null;
    const expected = ui.mode === 'article' ? current.article : ui.mode === 'pos' ? current.pos : ui.mode === 'produce' ? productionAnswer(current) : cloze ? cloze.answer : current.word;
    // A noun with two articles (das/der Virus) accepts either one.
    const accepted = ui.mode === 'article' ? articlesOf(current) : ui.mode === 'produce' ? productionAnswers(current) : [expected];
    // Typed modes explain near misses (article, capitals, umlauts); spelling stays exact.
    // Other words in the bank with the same meaning are right answers too (der Anfang / der Beginn).
    const sameMeaning = ui.mode === 'produce' ? words.filter(w => w.meaning === current.meaning && wordKey(w) !== wordKey(current)) : [];
    const check = ui.mode === 'produce' ? checkProduction(current, value, sameMeaning) : TYPED_MODES.includes(ui.mode) ? checkTyped(expected, value, { sentenceStart: !!cloze && !cloze.before.trim() }) : null;
    const correct = check ? check.correct : accepted.some(a => String(value).trim().normalize('NFC') === String(a).trim().normalize('NFC'));
    const other = check && !correct ? typedOtherWord(words, value, current, check.reason) : null;
    setAnsweredWord(current); setFeedback({ correct, expected, accepted, given: value, reason: check?.reason, note: check?.note, base: cloze?.base, other, again: isAgain, cleared: correct && !isAgain && current.errors > 0 });
    setFinishedRound(countAnswer(correct));
    saveAnswer(correct);
    if (!isAgain) recordLessonPractice(current, { mode: ui.mode, correct, reason: check?.reason, hinted: hint });
  }
  // The place in the order, in `keys`: the list may have got shorter or longer by the word just answered.
  function placeIn(keys) {
    const at = overlay ? keys.indexOf(under.current) : -1;
    return at < 0 ? index : at;
  }
  // Shows what lessonRetry.mjs picked from `keys`. A finished "重練這幾個字" goes back to the range it interrupted.
  function show(next, keys, { back = false } = {}) {
    under.current = next.overlay ? keys[next.index] : null;
    if (!back && current) trail.current.push(wordKey(current));
    if (next.finished) {
      // Outside a run of missed words this means that the list is empty, and the page says so.
      setDrill(null); setOverlay(null); setRetries(drill?.kept || []); trail.current = [];
      if (drill) setMessage('這幾個字練完了，回到原本的範圍。');
    } else {
      setOverlay(next.overlay); setRetries(next.retries);
      if (drill) setDrill(prev => ({ ...prev, index: next.index }));
      else setUI(prev => ({ ...prev, index: next.index }));
    }
    clearAnswer();
  }
  function move(delta) {
    setIsBack(delta < 0);
    const keys = filtered.map(wordKey);
    const from = { keys, index: placeIn(keys), overlay, retries, shown: wordKey(current || {}), answered: !!answeredWord, loop: !drill };
    if (delta > 0) show(nextQuestion({ ...from, back: isBack }), keys);
    else {
      const last = trail.current.pop();
      show(last && words.some(w => wordKey(w) === last) ? backTo(last, from) : previousQuestion(from), keys, { back: true });
    }
    if (finishedRound) showResult(finishedRound);
  }
  // The words missed in the round just shown that this mode can ask.
  const missedWords = result ? filterVocabulary((result.missed || []).map(key => words.find(w => wordKey(w) === key)).filter(Boolean), { mode: ui.mode }) : [];
  function startDrill() {
    const keys = missedWords.map(wordKey);
    // Multiple choice also has words waiting that were not missed: introduced or guessed ones. They come afterwards.
    const kept = ui.mode === 'learn' ? retries.filter(retry => !keys.includes(retry.key)) : [];
    trail.current = [];
    setIsBack(false); setRetries([]); setOverlay(null); setDrill({ keys, index: 0, kept }); setResult(null);
  }
  function showResult(summary) {
    setFinishedRound(null); setResult(summary);
    if (summary.correct / summary.total < 0.8) return;
    // Starts after the sound of the answer itself: rating the last word opens the result at once.
    setTimeout(() => playAnswerSound(true), 300);
    setTimeout(() => playAnswerSound(true), 460);
  }
  // Past the introduction: the word is asked three cards later. Without enough words to choose between it only moves on.
  function meetWord() {
    updateWord(w => ({ seen: (w.seen || 0) + 1 }));
    setIsBack(false);
    const key = wordKey(current);
    const keys = filtered.map(wordKey);
    show(nextQuestion({ keys, index: placeIn(keys), overlay, retries: isNew ? addRetry(retries, key, { first: true }) : retries, shown: key, answered: isNew, loop: !drill }), keys);
  }
  function choose(option) {
    if (!question || pickedNow.current) return;
    dropButtonFocus();
    const correct = option === question.id;
    setPicked({ question, options, option, correct, again: isAgain, place, saved: isAgain || !correct, articleNoted: false, at: Date.now() });
    setAnsweredWord(current);
    const key = wordKey(current);
    looks.current.set(key, (looks.current.get(key) || 0) + 1);
    setFinishedRound(countAnswer(correct));
    if (!correct && question.known.has(question.id) && question.known.has(option)) writeJSON(CONFUSIONS_KEY, noteConfusion(readJSON(CONFUSIONS_KEY, null), question.id, option));
    // A right answer is saved by rateAnswer; at a second look there is nothing to rate.
    if (correct && !isAgain) return;
    saveAnswer(correct);
    if (!isAgain) recordLessonPractice(current, { mode: 'card', correct });
  }
  // 會了 or 其實是猜的, after a right answer.
  function rateAnswer(rating) {
    const open = pickedNow.current;
    if (!open?.correct || open.saved) return;
    pickedNow.current = { ...open, saved: true };
    const guessed = rating === RATINGS.UNSURE;
    saveAnswer(true, guessed);
    recordLessonPractice(current, { mode: 'card', correct: true, guessed });
    if (open.articleNoted) recordLessonPractice(current, { mode: 'article', correct: false });
    setIsBack(false);
    // 待複習 as it is after this answer: a known word has left it, a guessed one may be back.
    const key = wordKey(current);
    const keys = (drill ? filtered : filterVocabulary(ordered.map(w => (wordKey(w) === key ? { ...w, errors: errorsAfter(w, true, guessed) } : w)), { ...ui, query })).map(wordKey);
    show(nextQuestion({ keys, index: placeIn(keys), overlay, retries: guessed ? addRetry(retries, key) : dropRetry(retries, key), shown: key, answered: true, loop: !drill }), keys);
    if (finishedRound) showResult(finishedRound);
  }
  // Before the rating a wrong article is only remembered: a record made now would hide that the word is new.
  function noteArticle() {
    const open = pickedNow.current;
    if (!open || open.articleNoted) return;
    if (open.saved) recordLessonPractice(current, { mode: 'article', correct: false });
    setPicked({ ...open, articleNoted: true });
  }
  const answerOptions = !current ? [] : ui.mode === 'article' ? ['der', 'die', 'das'] : ui.mode === 'pos' ? posOptions(current) : [];
  useAnswerShortcuts({ options: answerOptions, answered: !!feedback, onSelect: submit, onNext: () => move(1), enabled: !loading && !result && ui.mode !== 'learn' && ui.mode !== 'list' });
  useRatingKeys({
    enabled: !!picked?.correct && !picked.again && !result && !loading, revealed: true, onRate: rateAnswer, buttons: CONFIRM_BUTTONS,
    ready: () => Date.now() - (pickedNow.current?.at ?? 0) >= KEY_PAUSE
  });
  // The explanation had scrolled the page down; the next card starts at its top.
  const cardRef = useRef(null);
  useEffect(() => { if (cardRef.current?.getBoundingClientRect().top < 0) cardRef.current.scrollIntoView({ block: 'start' }); }, [turn]);
  const feedbackRef = useRevealOnShow(feedback);
  // Focus the answer box for typed questions on devices with a real keyboard (no pop-up keyboard jump on phones).
  useEffect(() => {
    if (!TYPED_MODES.includes(ui.mode) || feedback || !window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return;
    answerInput.current?.focus({ preventScroll: true });
  }, [ui.mode, wordKey(current || {}), feedback, result]);
  // Before an answer ← goes back and → skips. After it, and on an introduction, → belongs to useAnswerShortcuts.
  const cardKeys = useRef({});
  cardKeys.current = { active: !loading && !result && !!current && ui.mode !== 'list' && !feedback && !picked, isIntro, quizzing: asking, move };
  useEffect(() => {
    const handler = (e) => {
      const { active, isIntro: introducing, quizzing, move: go } = cardKeys.current;
      if (!active || ignorePracticeKey(e)) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      else if (e.key === 'ArrowRight' && !introducing) {
        e.preventDefault();
        // The second press of a double → that closed the explanation must not skip the next question unread.
        if (!quizzing || Date.now() - shownAt.current >= KEY_PAUSE) go(1);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);
  function optionState(option) {
    if (!feedback) return '';
    if (feedback.accepted.includes(option)) return 'is-correct fx-correct';
    if (option === feedback.given) return 'is-wrong fx-wrong';
    return '';
  }
  function exportBackup() {
    const archive = readJSON(CACHE_KEY, {});
    words.forEach(w => { archive[wordKey(w)] = w; });
    const blob = new Blob([JSON.stringify({ vocabulary: Object.values(archive), stats: readJSON(PROGRESS_KEYS.lesson1Stats, {}), review: readStoredReview() }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'german-vocabulary-backup.json'; a.click(); URL.revokeObjectURL(url);
  }
  async function importBackup(event) {
    const file = event.target.files?.[0]; if (!file) return;
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error('請使用 5 MB 以下的 JSON 字庫。');
      const parsed = JSON.parse(await file.text());
      // Imported words may exist nowhere else, so the archive keeps them whole (see archiveProgress).
      const imported = normalizeVocabulary(parsed).map(w => ({ ...w, custom: true }));
      if (!imported.length) throw new Error('找不到有效單字，請確認 word 與 meaning 欄位。');
      const archive = archiveProgress(readJSON(CACHE_KEY, {}), words);
      // Progress for other banks' words is exported by id alone; it goes back into the archive as it was.
      const listed = Array.isArray(parsed?.vocabulary) ? parsed.vocabulary : [];
      for (const w of listed) if (w && typeof w === 'object' && w.id && !w.word && !archive[`id:${w.id}`]) archive[`id:${w.id}`] = w;
      writeJSON(CACHE_KEY, archive);
      if (parsed.review) mergeImportedReview(parsed.review);
      setWords(mergeVocabularyProgress(imported, Object.values(archive))); change({ preset: 'custom', chapter: 'all', filter: 'all' }); setQuery(''); setError(''); setMessage(`已匯入 ${imported.length} 個單字，原字庫紀錄已保留。`);
    } catch (e) { console.error(e); setError(e instanceof SyntaxError ? '這個檔案讀不出來。請選擇從這裡匯出的 JSON 備份檔，再匯入一次。' : `匯入沒有完成：${e.message}`); }
    event.target.value = '';
  }
  const star = current && <div className="lc-actions vocab-star"><button type="button" className="lc-flag" aria-label={current.starred ? '取消收藏' : '收藏'} aria-pressed={!!current.starred} onClick={() => { updateWord({ starred: !current.starred }); if (answeredWord) setAnsweredWord(w => ({ ...w, starred: !w.starred })); }}><Star size={16} fill={current.starred ? 'currentColor' : 'none'}/></button></div>;
  const practised = words.filter(w => w.attempts > 0 || w.seen > 0).length;
  const records = [['已練', `${practised} / ${words.length}`], ['待複習', words.filter(w => w.errors > 0).length], ['收藏', words.filter(w => w.starred).length]];
  return <div className="calm-page">
    <header className="calm-bar">
      <div className="calm-bar-side"><a className="calm-icon" href="/" aria-label="回首頁"><ArrowLeft size={22}/></a></div>
      <div className="calm-bar-center">{!result && <RoundPill/>}</div>
      <div className="calm-bar-side calm-bar-end"><button type="button" className="calm-icon" aria-label="更多選項" aria-haspopup="dialog" onClick={() => menu.current?.open()}><MoreHorizontal size={22}/></button></div>
    </header>
    <main className="calm-main">
    {result ? <RoundResult summary={result} onAgain={() => setResult(null)} missed={missedWords.length} onRetry={startDrill}/> : <div className="vocab-workspace">
    <VocabPicker presets={presets} presetId={ui.preset} chapterKey={ui.chapter} chapters={chapters} words={words} loading={loading} error={error} onOpen={refreshLevels} onPickPreset={loadPreset} onPickChapter={changeChapter}/>
    <section className="vocab-study" aria-label="單字練習">
      <div className="vocab-toolbar" onClick={dropPointerFocus}><div ref={modeTabs} role="group" aria-label="練習模式" className="vocab-tabs">{modes.map(([id,label]) => <button key={id} aria-pressed={ui.mode === id} onClick={() => changeMode(id)}>{label}</button>)}</div><button className={button} aria-label="語音與資料設定" aria-expanded={tools} onClick={() => setTools(v => !v)}><Settings2 size={18}/></button></div>
      <div className="vocab-filter-row" onClick={dropPointerFocus}><div role="group" aria-label="單字篩選" className="vocab-filters">{[['all','全部'],['review','待複習'],['starred','收藏'], ...(words.some(w => w.underlined) ? [['underlined','我劃線的']] : [])].map(([id,label]) => <button key={id} aria-pressed={ui.filter === id} onClick={() => { if (ui.filter !== id || drill) changeRange({ filter: id }); }}>{label}</button>)}</div>{(ui.mode === 'list' || query) && <label className="vocab-search"><Search size={16}/><input aria-label="搜尋單字或中文" placeholder="搜尋單字或中文" value={query} onChange={e => changeRange({}, e.target.value)}/></label>}</div>
      {tools && <div className="vocab-tools"><label>德語人聲<select className={field} value={voice} onChange={e => { setVoice(e.target.value); saveAudio({selectedURI:e.target.value}); }}><option value="">自然人聲（預設）</option>{voices.map(v => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}</select></label><label>語速<select className={field} value={rate} onChange={e => { setRate(Number(e.target.value)); saveAudio({rate:Number(e.target.value)}); }}>{[0.6,0.8,0.9,1,1.2].map(r => <option key={r} value={r}>{r}×</option>)}</select></label><button className={button} onClick={exportBackup}><Download size={16}/>匯出備份</button><button className={button} onClick={() => fileInput.current?.click()}><Upload size={16}/>匯入 JSON</button><input type="file" accept=".json,application/json" ref={fileInput} hidden onChange={importBackup}/></div>}
      {speechMessage && <p role="status" className="speech-toast">{speechMessage}</p>}
      {error && <p role="alert" className="vocab-error">{error} <button onClick={() => loadPreset(selectedPreset || presets.find(p => p.id === DEFAULT_PRESET))}>重新載入字庫</button></p>}
      {message && <div className="speech-toast is-dismissible" role="status">{message}<button aria-label="關閉訊息" onClick={() => setMessage('')}>×</button></div>}
      {loading ? <p role="status" className="vocab-empty">正在載入字庫…</p> : !current ? <div className="vocab-empty"><Check size={28}/><h3>{ui.filter === 'review' ? '這個範圍沒有待複習單字' : '沒有符合條件的單字'}</h3><p>可以切換課次、模式或清除篩選繼續學習。</p><button className={button} onClick={() => changeRange({ filter:'all', chapter:'all', mode:'learn' }, '')}>查看全部單字</button></div> : ui.mode === 'list' ? <div className="vocab-dictionary">{filtered.map(w => <article key={wordKey(w)}><div><h3 lang="de">{w.article && <ArticleLabel word={w}/>}{w.word}</h3><p>{w.meaning}</p><small>{POS_LABELS[w.pos] || w.pos} · {w.category}</small>{w.example && <p lang="de">{w.example} <SpeakButton small label="播放例句" onSpeak={() => speak(w.example)}/></p>}{w.exampleZh && <p>{w.exampleZh}</p>}{w.note && <small>補充：{w.note}</small>}</div><SpeakButton label={`播放 ${w.word}`} onSpeak={() => speak(w.word)}/></article>)}</div> : <>
        <div className="vocab-card-meta"><span>{drill ? '重練這幾個字' : chapters.find(c => c.key === ui.chapter)?.label || '全部課次'} · {place}</span></div>
        {ui.mode === 'learn' ? <div key={`${turn}-${wordKey(current)}`} ref={cardRef} className={`vocab-quiz fx-question${isBack ? ' is-back' : ''}`}>
          {isIntro ? <IntroCard row={quiz.card.row} detail={quiz.card.detail} families={quiz.families} speak={speak} onNext={meetWord} star={star} extra={<WordExtras word={current}/>} hint={isNew ? undefined : '這裡的字太少，湊不出選項，先看一遍。'}/>
            : question ? <QuizCard
              id={question.id} options={options} picked={picked?.option || null} rows={question.rows} details={question.details} families={quiz.families} speak={speak} again={picked ? picked.again : isAgain}
              misses={isLeech(quiz.record) ? quiz.record.me : 0} articleNoted={!!picked?.articleNoted} formatMeaning={lessonOption} nextLabel={finishedRound ? '看結果' : undefined}
              onChoose={choose} onRate={rateAnswer} onNext={() => move(1)} onNoteArticle={question.known.has(question.id) ? noteArticle : undefined} star={star}
              extra={<><WordExtras word={current}/>{picked && !picked.correct ? <p className="calm-note">已加入待複習清單，等一下會再考一次。</p> : picked?.again && current.errors > 0 ? <p className="calm-note">這次答對了，先留在待複習清單。</p> : null}</>}
            /> : <p role="status" className="vocab-empty">正在準備題目…</p>}
        </div> : <div className={`vocab-card fx-question${isBack ? ' is-back' : ''}`} key={`${wordKey(current)}-${ui.mode}`}>
          {star}
          <span className="vocab-pos">{ui.mode === 'pos' && !feedback ? '判斷詞性' : POS_LABELS[current.pos] || current.pos}</span>
          {ui.mode === 'produce' ? <><h3>{current.meaning}</h3><p className="vocab-task">{current.article ? '用德文寫出來，名詞要連冠詞（例如 der Tisch）' : '用德文寫出這個字'}</p></> : ui.mode === 'cloze' ? (() => { const cloze = findClozeTarget(current); return <><p className="vocab-cloze" lang="de">{cloze.before}<span className={`vocab-blank${feedback ? ' is-filled' : ''}`}>{feedback ? cloze.answer : '\u00a0'.repeat(Math.max(6, cloze.answer.length))}</span>{cloze.after}</p><p className="vocab-task">提示：{current.meaning}{cloze.inflected ? '・要寫成句中的正確形式' : ''}</p>{current.exampleZh && <p className="vocab-task">{current.exampleZh}</p>}</>; })() : ui.mode === 'spell' ? <><h3>{current.meaning}</h3><button className={button} onClick={() => speak(current.word)}><Volume2 size={19}/>播放單字</button></> : <><h3 lang="de">{current.word}</h3><SpeakButton label="播放單字發音" onSpeak={() => speak(current.word)}/><p>{current.meaning}</p></>}
          {ui.mode === 'article' && <div className="vocab-answers">{answerOptions.map((a, i) => <button key={a} data-answer-option data-g={a} className={`g-btn ${optionState(a)}`} disabled={!!feedback} onClick={() => submit(a)}>{!feedback && <span className="kbd-hint" aria-hidden="true">{i + 1}</span>}{feedback && feedback.accepted.includes(a) && <Check size={18} aria-hidden="true"/>}{feedback && a === feedback.given && !feedback.accepted.includes(a) && <X size={18} aria-hidden="true"/>}{a}{feedback && feedback.accepted.includes(a) && <small>正解</small>}{feedback && a === feedback.given && !feedback.accepted.includes(a) && <small>你選的</small>}</button>)}</div>}
          {ui.mode === 'article' && <p className="gender-legend" aria-hidden="true"><span><i className="g-dot g-der"/>der 陽性</span><span><i className="g-dot g-die"/>die 陰性</span><span><i className="g-dot g-das"/>das 中性</span></p>}
          {ui.mode === 'pos' && <div className="vocab-answers is-pos">{answerOptions.map((p, i) => <button key={p} data-answer-option className={optionState(p)} disabled={!!feedback} onClick={() => submit(p)}>{!feedback && <span className="kbd-hint" aria-hidden="true">{i + 1}</span>}{feedback && p === feedback.expected && <Check size={18} className="vocab-option-mark" aria-hidden="true"/>}{feedback && p === feedback.given && p !== feedback.expected && <X size={18} className="vocab-option-mark" aria-hidden="true"/>}{POS_LABELS[p] || p}</button>)}</div>}
          {(ui.mode === 'spell' || TYPED_MODES.includes(ui.mode)) && <form className="vocab-spelling" onSubmit={e => {e.preventDefault();submit(answer);}}><label htmlFor="vocab-answer">{ui.mode === 'spell' ? '輸入聽到的單字（注意名詞大寫）' : ui.mode === 'cloze' ? '輸入空格中的字' : '輸入德文'}</label><input id="vocab-answer" ref={answerInput} className={field} autoComplete="off" autoCapitalize="none" spellCheck={false} disabled={!!feedback} value={answer} onChange={e => setAnswer(e.target.value)}/><UmlautKeys disabled={!!feedback} field={() => answerInput.current} onChange={setAnswer}/>{TYPED_MODES.includes(ui.mode) && !feedback && (hint ? <p className="vocab-hint" lang="de">開頭：{hintFor(ui.mode === 'cloze' ? findClozeTarget(current).answer : productionAnswer(current))}</p> : <button type="button" className="vocab-hint-button" onClick={() => setHint(true)}>給我一點提示</button>)}<button className={button} disabled={!!feedback || !answer.trim()}>檢查答案</button></form>}
        </div>}
        {feedback && <div ref={feedbackRef} role="status" className={`vocab-feedback fx-enter ${feedback.correct ? 'correct' : 'incorrect'}`}><strong className="vocab-verdict">{feedback.correct ? <CheckCircle size={20} aria-hidden="true"/> : <XCircle size={20} aria-hidden="true"/>}{feedback.correct ? '答對了！' : ui.mode === 'pos' ? `正確答案：${POS_LABELS[feedback.expected] || feedback.expected}` : <>正確答案：<span lang="de">{feedback.accepted.join('／')}</span></>}</strong><p>{ui.mode === 'article' ? articleExplanation(current) : ui.mode === 'spell' ? `正確拼寫：${current.word}。留意大小寫與變音字母。` : TYPED_MODES.includes(ui.mode) ? [feedback.correct ? correctNote(feedback.note, current) : (MISS_REASONS[feedback.reason] || ''), ui.mode === 'cloze' && feedback.expected !== current.word ? `原形：${current.word}` : ''].filter(Boolean).join(' ') : `${current.word} 是${POS_LABELS[current.pos] || current.pos}。`}</p>{feedback.other && <p>你打的是 <span lang="de">{productionAnswers(feedback.other).join('／')}</span>，意思是「{feedback.other.meaning}」。</p>}{current.example && <p lang="de">{current.example} <SpeakButton small label="播放例句" onSpeak={() => speak(current.example)}/></p>}{current.exampleZh && <p>{current.exampleZh}</p>}{current.note && <p className="vocab-task">補充：{current.note}</p>}<small>{!feedback.correct ? '已加入待複習清單，等一下會再考一次。' : feedback.cleared ? '已從待複習清單移除。' : feedback.again && current.errors > 0 ? '這次答對了，先留在待複習清單。' : ''}讀完後再繼續下一題。</small></div>}
        <div className="vocab-navigation">
          {/* A right answer waits for its rating: going back now would lose it. */}
          <button className={button} disabled={!!picked && !picked.saved} onClick={() => move(-1)}><ArrowLeft size={17}/>{ui.mode === 'learn' ? '上一個' : '上一題'}</button>
          <span>本次作答 {session.done} · 答對 {session.correct}</span>
          {/* The introduction and the explanation have their own button to go on. */}
          {!isIntro && !picked && (ui.mode === 'learn'
            ? <button className={button} onClick={() => move(1)}>跳過<ArrowRight size={17}/><span className="kbd-hint" aria-hidden="true">→</span></button>
            : <button className={`vocab-primary${feedback ? ' is-ready' : ''}`} onClick={() => move(1)}>{feedback && finishedRound ? '看結果' : '下一題'}<ArrowRight size={17}/>{feedback && <span className="kbd-hint" aria-hidden="true">Enter</span>}</button>)}
        </div>
      </>}
    </section>
    </div>}
    </main>
    <LessonMenu ref={menu} records={records}/>
  </div>;
}
