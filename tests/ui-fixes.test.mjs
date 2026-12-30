import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { blankParts, emptyOptionNote, grammarReviewLinks, savedFilter, SAVED_NOTES, settleSelection } from '../src/lib/lessonRound.mjs';
import { answerCue, ignorePracticeKey, revealDelta } from '../src/lib/answerFeedback.js';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('revealDelta scrolls just enough to show the whole feedback panel', () => {
  assert.equal(revealDelta({ top: 100, bottom: 500 }, 800), 0);
  // Bottom below the fold: scroll so the bottom sits 16px above the screen edge.
  assert.equal(revealDelta({ top: 400, bottom: 900 }, 800), 116);
  // Taller than the screen: align its top instead.
  assert.equal(revealDelta({ top: 300, bottom: 1300 }, 800), 284);
  // Above the screen: bring the top back in.
  assert.equal(revealDelta({ top: -50, bottom: 200 }, 800), -66);
});

test('只看收藏 falls back to all questions once nothing is starred', () => {
  const filters = [{ id: 'stage', options: [{ id: 'all' }, { id: 's1' }] }, savedFilter()];
  const saved = { stage: 's1', only: 'saved' };
  assert.deepEqual(settleSelection(saved, filters, () => 0), { stage: 's1', only: 'all' });
  assert.equal(settleSelection(saved, filters, () => 3), saved);
  const plain = { stage: 's1', only: 'all' };
  assert.equal(settleSelection(plain, filters, () => 0), plain);
});

test('the start page explains an empty 只看收藏', () => {
  const filter = savedFilter();
  assert.equal(filter.onStart, true);
  assert.equal(filter.resetWhenEmpty, true);
  assert.equal(emptyOptionNote(filter, 'saved', 0, 0), SAVED_NOTES[0]);
  assert.equal(emptyOptionNote(filter, 'saved', 0, 4), SAVED_NOTES[1]);
  assert.equal(emptyOptionNote(filter, 'saved', 2, 2), '');
  assert.equal(emptyOptionNote(filter, 'all', 0, 0), '');
});

test('blankParts pairs each blank with its part of the answer', () => {
  assert.deepEqual(blankParts('Ich brauche ___ Tasche.', 'eine'), [{ text: 'Ich brauche ' }, { fill: 'eine' }, { text: ' Tasche.' }]);
  assert.deepEqual(blankParts('Ich gebe ___ Bruder ___ Buch.', 'meinem / das').filter(p => p.fill).map(p => p.fill), ['meinem', 'das']);
  assert.equal(blankParts('Kein Platzhalter.', 'x'), null);
  assert.equal(blankParts('___ und ___', 'nur eins'), null);
});

test('lesson 4 blanks rebuild the full sentence', () => {
  const data = JSON.parse(read('src/data/lesson4-kasus-quest-data.json'));
  let checked = 0;
  for (const e of data.exercises) {
    const parts = blankParts(e.sentence, e.answer);
    if (!parts || !e.fullSentence || e.sentence.includes('→')) continue;
    assert.equal(parts.map(p => p.text ?? p.fill).join(''), e.fullSentence, e.id);
    checked += 1;
  }
  assert.ok(checked > 100, `only ${checked} blanks checked`);
});

test('home review links name each lesson and open its review round', () => {
  const links = grammarReviewLinks([
    { order: 1, href: '/lesson1-wort', heading: '單字學習', review: 5 },
    { order: 2, href: '/lesson2-VerbWithPreposition/', heading: '動詞與介系詞', review: 13 },
    { order: 3, href: '/lesson3-irregular-verbs', heading: '不規則動詞', review: 0 }
  ]);
  assert.deepEqual(links, [{ order: 2, href: '/lesson2-VerbWithPreposition/?review=1', label: '動詞與介系詞', count: 13 }]);
  const dashboard = read('src/components/LearningDashboard.jsx');
  assert.match(dashboard, /grammarReviewLinks\(/);
  assert.doesNotMatch(dashboard, /getReviewAction/);
});

test('lesson screens keep the answer panel and next button in view', () => {
  const css = read('src/styles/global.css');
  assert.match(css, /\.lc-feedback > \.calm-primary:last-child \{[^}]*position: sticky;/);
  assert.match(css, /html \{ scrollbar-gutter: stable; \}/);
  const lesson = read('src/components/lesson/LessonApp.jsx');
  assert.match(lesson, /settleSelection\(/);
  assert.match(lesson, /reviewCount > 0 \? '繼續複習' : '再來一輪'/);
});

test('flip and review cards have no button inside a button', () => {
  const flip = read('src/components/lesson/FlipCard.jsx');
  assert.doesNotMatch(flip, /role="button"/);
  assert.doesNotMatch(flip, /tabIndex/);
  assert.match(flip, /className="lc-flip-hit" data-swipe-surface/);
  assert.match(read('src/hooks/useSwipe.js'), /hasAttribute\('data-swipe-surface'\)/);
  const parts = read('src/components/review/ReviewParts.jsx');
  assert.match(parts, /className="calm-card-hit"/);
  for (const file of ['ReviewApp', 'review/ReviewParts', 'review/SavedCard', 'review/WordCard']) assert.doesNotMatch(read(`src/components/${file}.jsx`), /role="button"/, file);
  for (const file of ['review/WordCard', 'review/SavedCard']) assert.match(read(`src/components/${file}.jsx`), /<CardShell /, file);
});

test('listening lines are replayed with real buttons', () => {
  const listening = read('src/components/ListeningApp.jsx');
  assert.doesNotMatch(listening, /<p[^>]*onClick/);
  assert.match(listening, /className="listen-hit"/);
});

test('German answers are marked lang="de"', () => {
  assert.match(read('src/components/lesson/ChoiceCard.jsx'), /export const answerTitle = \(answer, lang = 'de'\) => <>正確答案：<span lang=\{lang\}>/);
  for (const file of ['KonjunktivTrainer', 'PassivTrainer', 'TensesTrainer', 'KasusQuestTrainer', 'ConnectorTrainer', 'AdjectiveDeclensionTrainer', 'IrregularVerbTrainer', 'VerbWithPreposition']) {
    const source = read(`src/components/${file}.jsx`);
    assert.match(source, /wrongTitle=\{[^\n]*answerTitle\(/, file);
    assert.doesNotMatch(source, /wrongTitle=\{`正確答案：/, file);
  }
});

test('lesson 3 compares typed answers in the same Unicode form', () => {
  const source = read('src/components/IrregularVerbTrainer.jsx');
  assert.match(source, /value\.normalize\('NFC'\)/);
  assert.match(source, /normalizeText\(past\) === normalizeText\(verb\.praeteritum\)/);
});

test('today\'s review checks the date again when a word is rated', () => {
  const review = read('src/components/ReviewApp.jsx');
  assert.match(review, /const freshDay = useCallback/);
  assert.match(review, /if \(day !== state\.day\)/);
});

test('練習快捷鍵不穿透選單或結算，也不攔截原生控制項', t => {
  let open = '';
  globalThis.document = { querySelector: selector => open && selector.includes(open) };
  t.after(() => { delete globalThis.document; });
  for (open of ['dialog[open]', '[data-round-summary]']) {
    for (const key of ['1', '2', 'ArrowRight', ' ']) assert.equal(ignorePracticeKey({ key }), true);
  }
  open = '';
  for (const key of ['1', '2', 'ArrowRight', ' ', 'Enter']) {
    assert.equal(ignorePracticeKey({ key }), false);
    for (const flag of ['repeat', 'isComposing', 'defaultPrevented', 'metaKey', 'ctrlKey', 'altKey']) {
      assert.equal(ignorePracticeKey({ key, [flag]: true }), true);
    }
  }
  for (const target of [{ tagName: 'INPUT' }, { tagName: 'SELECT' }, { tagName: 'TEXTAREA' }, { isContentEditable: true }]) {
    assert.equal(ignorePracticeKey({ key: '1', target }), true);
  }
  const target = { closest: selector => selector.includes('button') };
  assert.equal(ignorePracticeKey({ key: ' ', target }), true);
  assert.equal(ignorePracticeKey({ key: '2', target }), false);
});

test('第十題作答後 answerCue 回傳這一輪的結算，第 1 課用整頁顯示', () => {
  const results = Array.from({ length: 10 }, (_, i) => answerCue(i !== 3, `Wort ${i}`, { silent: true }));
  assert.deepEqual(results.slice(0, 9), Array(9).fill(null));
  assert.deepEqual(results[9], { round: 1, total: 10, correct: 9, mistakes: ['Wort 3'] });
  const summary = read('src/components/RoundSummary.jsx');
  assert.match(summary, /className="lf-start fx-enter" data-round-summary/);
  assert.doesNotMatch(summary, /role="dialog"/);
});

test('每個全域快捷鍵處理都經過 ignorePracticeKey', () => {
  for (const file of ['VocabularyTrainer', 'review/ReviewParts', 'ListeningApp', 'lesson/FlipCard']) {
    assert.match(read(`src/components/${file}.jsx`), /ignorePracticeKey\((e|event)\)/, file);
  }
  // Both daily reviews take their keys from the shared hook.
  for (const file of ['ReviewApp', 'EnglishReviewApp']) assert.match(read(`src/components/${file}.jsx`), /useRatingKeys\(/, file);
});

// The scheduling rules are pure functions with their own tests; these lines are where the pages hand them their inputs.
test('the review and lesson 1 pages pass the scheduling rules what they need', () => {
  const app = read('src/components/ReviewApp.jsx');
  assert.match(app, /newLimit: Math\.max\(0, perDay - newWordsToday\(base\)\)/);
  assert.match(app, /extra \? \{ minNew: 0 \}/);
  assert.match(app, /settings\.newPerDay \?\? DEFAULT_NEW_PER_DAY/);
  assert.match(app, /planToday\(current, review\.current\.settings, day\)/);
  assert.match(app, /extendQueue\(current, plan\.needed\)/);
  assert.match(app, /plan\.settled \? \(plan\.short \? plan\.goal : 0\) : shortDayGoal\(current, goal\)/);
  assert.match(app, /withDayDone\(review\.current\.settings, day, next\.done, Date\.now\(\), state\.short \? state\.goal : 0\)/);
  assert.match(app, /item\.kind === 'due' && before\) writeJSON\(STATS_KEY, tallyOutcome\(readJSON\(STATS_KEY, null\), before\.b, rating, day\)\)/);
  assert.match(app, /extendQueue\(state, EXTRA_BATCH, \{ extra: true \}\)/);
  assert.match(app, /misses=\{isLeech\(review\.current\.words\[item\.id\]\) \? review\.current\.words\[item\.id\]\.me : 0\}/);
  assert.match(read('src/components/review/WordCard.jsx'), /\{misses > 0 && <span>忘過 \{misses\} 次<\/span>\}/);
  assert.match(read('src/components/review/ReviewSettings.jsx'), /value=\{settings\.newPerDay \?\? DEFAULT_NEW_PER_DAY\}[^\n]*onSave\(\{ newPerDay \}\)/);
  const lesson = read('src/components/VocabularyTrainer.jsx');
  assert.match(lesson, /recordLessonPractice\(current, \{ mode: ui\.mode, correct, reason: check\?\.reason, hinted: hint \}\)/);
  // Nothing is saved as known before the learner has shown it: no rating without a right choice, and only once.
  assert.match(lesson, /if \(!open\?\.correct \|\| open\.saved\) return;/);
  assert.match(lesson, /enabled: !!picked\?\.correct && !picked\.again && !result/);
  assert.match(read('src/lib/reviewBridge.js'), /applyLessonAnswer\(id, review\.words\[id\], outcome\)/);
});

test('lesson 1 on a phone: messages stay off the options, and Enter opens the verb forms', () => {
  assert.match(read('src/styles/global.css'), /@media \(max-width: 640px\) \{ \.speech-toast\.is-dismissible \{ top: [^;]+; bottom: auto; \} \}/);
  assert.match(read('src/styles/global.css'), /\.speech-toast \{[^}]*pointer-events: none/);
  assert.match(read('src/components/VocabularyTrainer.jsx'), /<details onKeyDown=\{event => \{ if \(event\.key === 'Enter'\) event\.stopPropagation\(\); \}\}><summary>查看現在式變化/);
});
