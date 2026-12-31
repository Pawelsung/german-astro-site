// Lesson 1's multiple choice: what is introduced and asked when, what each answer writes, and where the options come from.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildQuizPool, meaningParts, quizOptions, turnOptions } from '../src/lib/confusables.mjs';
import { CONFUSIONS_KEY } from '../src/lib/confusions.mjs';
import { bankPool, isNewWord, lessonOption, lessonQuestion, lexiconPool, wordCard, wordExtras } from '../src/lib/lessonQuiz.mjs';
import { addRetry, nextQuestion, resumeIndex } from '../src/lib/lessonRetry.mjs';
import { buildResolver } from '../src/lib/reviewMigrate.mjs';
import { RATINGS, applyLessonAnswer, emptyRecord, isWaiting } from '../src/lib/reviewStore.mjs';
import { normalizeVocabulary } from '../src/lib/vocabulary.mjs';
import { LETTERS, TODAY, bankOf, lesson, word } from './lesson-page.mjs';
import { settle } from './mount.mjs';

const fresh = letters => bankOf([...letters], { attempts: 0 });
const mixed = (letters, isNew) => [...letters].map(letter => bankOf([letter], { attempts: isNew.includes(letter) ? 0 : 1 })[0]);

/* ---------- What comes when ---------- */

test('new words are introduced first and asked three cards later', async t => {
  const page = await lesson(t, { bank: fresh(LETTERS) });
  assert.match(page.meta(), /· 新字 · 1 \/ 16$/);
  assert.equal(page.play(12), 'a+ b+ c+ d+ a b c d e+ f+ g+ h+');
  assert.deepEqual([page.word('a').seen, page.word('a').attempts], [1, 1]);
  assert.equal(page.cues.length, 4, 'an introduction is no answer');
  assert.ok(page.button('本次作答') === undefined && page.recorded.length === 4);
});

test('the word families reach the cards, and the options once they have arrived', async t => {
  const families = { verbs: {}, families: {}, prefixes: {}, parts: {}, nouns: {}, unlisted: [] };
  const familyOf = new Map(['a', 'c', 'g', 'k', 'o'].map(letter => [`lex-${letter}`, ['wort']]));
  let here = false;
  const page = await lesson(t, { kin: () => (here ? { families, familyOf } : { families: null, familyOf: new Map() }) });
  const kin = () => page.quiz().options.filter(id => familyOf.has(id)).length;
  assert.deepEqual([page.letter(), page.quiz().families], ['a', null]);
  assert.ok(kin() < 4, 'by chance they would prove nothing');
  here = true;
  page.rate(true);
  await settle();
  page.rate(true);
  await settle();
  assert.deepEqual([page.letter(), page.quiz().families, kin()], ['c', families, 4]);
  const introduced = await lesson(t, { bank: fresh('ab'), kin: () => ({ families, familyOf }) });
  assert.equal(introduced.intro().families, families);
});

test('the first question after an introduction is a real one', async t => {
  const page = await lesson(t, { bank: fresh(LETTERS) });
  page.play(4);
  assert.deepEqual([page.letter(), page.quiz().again], ['a', false]);
  assert.match(page.meta(), /新字，第一次考/);
  page.choose();
  assert.equal(page.quiz().again, false);
  assert.equal(page.ratingKeys().enabled, true);
  assert.deepEqual(page.recorded, [], 'nothing is saved before 會了');
  page.quiz().onRate(RATINGS.KNOW);
  assert.deepEqual(page.recorded, [['id-a', true]]);
  assert.equal(page.records['lex-a'].b, 1);
});

test('a new word answered wrong at its first question comes back as a second look', async t => {
  const page = await lesson(t, { bank: mixed('abcdefgh', 'a') });
  assert.equal(page.play(5, letter => letter !== 'a'), 'a+ b c d a');
  assert.equal(page.word('a').errors, 1);
  page.play(3);
  assert.deepEqual([page.letter(), page.quiz().again], ['a', true]);
});

test('ranges of one, two and three new words neither stall nor introduce a word for ever', async t => {
  for (const [letters, expected] of [['a', 'a+ a a a'], ['ab', 'a+ b+ a b a b'], ['abc', 'a+ b+ c+ a b c a']]) {
    const page = await lesson(t, { bank: fresh(letters) });
    assert.equal(page.play(expected.split(' ').length), expected);
  }
});

test('new words at the end of the range are asked after it has come round', async t => {
  const page = await lesson(t, { bank: mixed('abcdefgh', 'gh'), ui: { index: 5 } });
  assert.equal(page.play(9), 'f g+ h+ a b g h c d');
});

test('known here or in the daily review means no introduction; waiting in the queue does not count as known', async t => {
  const review = { 'lex-a': { ...emptyRecord(), b: 2, r: 3, d: TODAY }, 'lex-b': { ...emptyRecord(), d: TODAY } };
  const page = await lesson(t, { bank: fresh(LETTERS), review });
  assert.ok(isWaiting(review['lex-b']));
  assert.equal(page.play(2), 'a b+');
  assert.equal(isNewWord({ errors: 1 }, undefined), false);
});

test('待複習: a missed word is not introduced, and one that is known leaves without skipping the next', async t => {
  const bank = bankOf([...'abcdef'], { attempts: 2, errors: 1 });
  const page = await lesson(t, { bank, ui: { filter: 'review' } });
  assert.equal(page.play(3), 'a b c');
  assert.equal(page.word('b').errors, 0);
  assert.equal(page.play(3, letter => letter !== 'e' && 'guess'), 'd e f');
  assert.deepEqual([...'def'].map(letter => page.word(letter).errors), [1, 2, 1], 'a guess stays marked');
});

test('?review=1 opens the marked words in multiple choice', async t => {
  const page = await lesson(t, { bank: mixed('abc', 'ab').concat(bankOf(['d'], { attempts: 1, errors: 2 })), ui: { mode: 'spell' }, reviewRequested: true });
  assert.equal(page.letter(), 'd');
});

test('an introduced word that was never asked is not lost', async t => {
  // To another mode and back: it is asked as if nothing had happened, and never as part of that mode.
  let page = await lesson(t, { bank: mixed('abcdefgh', 'a') });
  page.play(2);
  page.mode('中→德');
  assert.equal(page.title(), '意思c');
  page.mode('字典');
  page.mode('四選一');
  assert.equal(page.play(3), 'c d a');
  assert.equal(page.word('a').errors, 0);
  // Another filter forgets what was waiting: back in 全部 the introduction is shown again.
  page = await lesson(t, { bank: mixed('abcdefgh', 'a') });
  page.play(2);
  page.filter('待複習');
  page.filter('全部');
  assert.equal(page.letter(), 'a+');
  // After a reload the place is a few words further on; it goes back to the word.
  page = await lesson(t, { bank: mixed('abcdefgh', 'b').map(w => (w.id === 'id-b' ? { ...w, seen: 1 } : w)), ui: { index: 4 } });
  assert.equal(page.play(5), 'b+ c d e b');
});

test('the textbook bank, read from its file at every visit, goes on where the last visit stopped', async t => {
  const files = { '/vocab/index.json': [{ id: 'schritte-b1-1', label: 'Schritte', path: '/bank.json' }] };
  const open = (bank, ui) => lesson(t, { bank, ui: { preset: 'schritte-b1-1', ...ui }, files: { ...files, '/bank.json': bank } });
  let page = await open(mixed('abcdefgh', ''), { index: 5 });
  assert.deepEqual([page.letter(), page.ui().index], ['f', 5]);
  page = await open(mixed('abcdefgh', 'd').map(w => (w.id === 'id-d' ? { ...w, seen: 1 } : w)), { index: 5 });
  assert.equal(page.letter(), 'd+', 'introduced last time, never asked');
  // Many cards that were only turned over before there was a multiple choice: back four words, not further.
  page = await open(bankOf(LETTERS, { attempts: 0, seen: 1 }), { index: 12 });
  assert.deepEqual([page.letter(), page.ui().index], ['i+', 8]);
  // A place saved for a bank that is gone means nothing in this one.
  page = await open([], { preset: 'gone', index: 5 });
  assert.equal(page.ui().index, 0);
});

test('every bank with a file is read again at each visit: corrected meanings arrive, progress and place stay', async t => {
  const practised = { attempts: 5, correct: 3, errors: 2, starred: true, updatedAt: '2026-12-01T00:00:00.000Z' };
  const saved = bankOf(LETTERS).map(w => (w.id === 'id-c' ? { ...w, meaning: '舊的意思', ...practised } : w));
  const corrected = bankOf(LETTERS, {}).map(w => (w.id === 'id-c' ? { ...w, legacyKeys: ['|cwort|舊的意思'] } : w));
  const list = [{ id: 'schritte-b1-1', label: 'Schritte', path: '/other.json' }, { id: 'course-notes', label: '課程筆記', path: '/notes.json' }];
  const open = (more, bank = saved) => lesson(t, { bank, ui: { preset: 'course-notes', index: 5 }, ...more });
  const arrived = page => {
    const { meaning, attempts, correct, errors, starred } = page.word('c');
    assert.deepEqual({ meaning, attempts, correct, errors, starred }, { meaning: '意思c', attempts: 5, correct: 3, errors: 2, starred: true });
    assert.deepEqual([page.stored.at(-1).length, page.word('a').attempts, page.letter(), page.ui().index, page.message()], [LETTERS.length, 1, 'f', 5, '']);
  };
  arrived(await open({ files: { '/vocab/index.json': list, '/notes.json': corrected } }));
  // A1-B1 Part 1 has no ids: there the old wording is all there is to go by.
  const bare = words => words.map(({ id, ...w }) => w);
  const page = await open({ files: { '/vocab/index.json': list, '/notes.json': bare(corrected) } }, bare(saved));
  const c = page.stored.at(-1).find(w => w.word === 'cwort');
  assert.deepEqual([c.meaning, c.attempts, c.errors, c.starred], ['意思c', 5, 2, true]);
  // The graded banks come from the lexicon.
  const level = await open({ ui: { preset: 'level-A1', index: 0 }, levels: { A1: corrected } });
  assert.deepEqual([level.word('c').meaning, level.word('c').errors, level.ui().preset], ['意思c', 2, 'level-A1']);
});

test('words without a bank file, and a bank that cannot be fetched, stay as they are on this device', async t => {
  const index = { '/vocab/index.json': [{ id: 'schritte-b1-1', label: 'Schritte', path: '/bank.json' }, { id: 'course-notes', label: '課程筆記', path: '/notes.json' }], '/bank.json': bankOf([...'xyz']) };
  for (const preset of ['custom', 'level-A1']) {
    const page = await lesson(t, { ui: { preset, index: 0 }, files: index });
    assert.deepEqual([page.stored.length, page.error(), page.ui().preset, page.word('c').meaning], [0, '', preset, '意思c']);
  }
  const page = await lesson(t, { ui: { preset: 'course-notes', index: 5 }, files: index });
  assert.match(page.error(), /字庫/);
  assert.deepEqual([page.stored.length, page.letter()], [0, 'f']);
  assert.equal(page.play(2), 'f g');
});

test('what is chosen while the bank is on its way stays chosen', async t => {
  let arrive;
  const files = { '/vocab/index.json': [{ id: 'course-notes', label: '課程筆記', path: '/notes.json' }], '/notes.json': new Promise(resolve => { arrive = resolve; }) };
  const page = await lesson(t, { bank: bankOf(LETTERS).map(w => (w.id === 'id-d' ? { ...w, errors: 1 } : w)), ui: { preset: 'course-notes', index: 5 }, files });
  page.filter('待複習');
  arrive(bankOf(LETTERS, {}));
  await settle(); await settle();
  assert.deepEqual([page.ui().filter, page.letter(), page.ui().preset], ['review', 'd', 'course-notes']);
});

test('another tab that opens a different bank does not cost the textbook words their progress', async t => {
  const bank = bankOf(LETTERS, {});
  const files = { '/vocab/index.json': [{ id: 'schritte-b1-1', label: 'Schritte', path: '/bank.json' }], '/bank.json': bank };
  const page = await lesson(t, { bank, ui: { preset: 'schritte-b1-1' }, files });
  page.rate(); // a+
  page.rate(); // b+
  page.synced(w => (w.id === 'id-d' ? { ...w, starred: true, attempts: 4, correct: 3, errors: 1, updatedAt: '2026-12-01T00:00:00.000Z' } : w));
  const kept = [...'abd'].map(letter => ({ ...page.word(letter) }));
  assert.deepEqual([kept[0].seen, kept[2].attempts], [1, 4]);
  // The other bank shares one word, practised there a moment later.
  const later = new Date(Date.now() + 1000).toISOString();
  page.replaced([word('other', 'Zug', '火車', { article: 'der' }), { ...page.word('b'), attempts: 9, updatedAt: later }]);
  await settle();
  assert.deepEqual([page.word('a').seen, page.word('b').attempts], [1, 9]);
  const { starred, attempts, correct, errors } = page.word('d');
  assert.deepEqual([starred, attempts, correct, errors], [true, 4, 3, 1]);
  // And once more, now that the archive was written from here; the next answer stores the whole list again.
  page.replaced([word('other', 'Zug', '火車', { article: 'der' })]);
  await settle();
  assert.deepEqual([page.word('a').seen, page.word('b').attempts, page.word('d').attempts], [1, 9, 4]);
  page.rate();
  const list = page.stored.at(-1);
  assert.deepEqual([list.length, list.find(w => w.id === 'id-d').attempts], [LETTERS.length, 4]);
});

test('a tab with an older edition of the bank is not written over, or the two would never stop', async t => {
  const bank = bankOf(LETTERS);
  const files = { '/vocab/index.json': [{ id: 'schritte-b1-1', label: 'Schritte', path: '/bank.json' }], '/bank.json': bank };
  const page = await lesson(t, { bank, ui: { preset: 'schritte-b1-1' }, files });
  page.play(2);
  const writes = page.stored.length;
  // The other tab takes the answers over, stores its own wording, and does so after every list it gets.
  const older = list => list.map(w => (w.id === 'id-c' ? { ...w, note: 'alt', meaning: '舊的意思' } : w));
  page.replaced(older(page.stored.at(-1)));
  await settle();
  assert.equal(page.stored.length, writes);
  assert.deepEqual([page.word('c').meaning, page.word('c').note, page.word('a').attempts], ['意思c', undefined, 2]);
  assert.equal(page.play(2), 'c d');
  assert.equal(page.stored.at(-1).find(w => w.id === 'id-c').attempts, 2);
});

test('another range forgets the cards shown before, the words waiting in 四選一 and the place in the last range', async t => {
  const bank = bankOf(LETTERS).map((w, i) => ({ ...w, category: i < 8 ? '一' : '二', errors: w.id === 'id-a' ? 1 : 0 }));
  let page = await lesson(t, { bank, ui: { index: 5 } });
  page.play(2);
  page.filter('待複習');
  page.rate('guess');
  page.filter('全部');
  assert.equal(page.letter(), 'h');
  assert.equal(page.press('上一個', 1), 'g', 'the word before it, not the one from 待複習');
  page = await lesson(t, { bank });
  page.rate(false);
  page.mode('聽寫');
  page.filter('待複習');
  page.filter('全部');
  page.mode('四選一');
  assert.equal(page.play(6), 'b c d e f g');
  page = await lesson(t, { bank, ui: { index: 10 } });
  page.filter('待複習');
  page.chapter('二');
  page.filter('全部');
  assert.equal(page.letter(), 'i');
});

test('a bank the learner picks starts from the top', async t => {
  const page = await lesson(t, { ui: { index: 5, chapter: 'Gruppe 1' }, files: { '/other.json': bankOf([...'ghijkl']) } });
  assert.equal(page.letter(), 'f');
  await page.pick({ id: 'other', path: '/other.json' });
  assert.deepEqual([page.letter(), page.ui().index, page.ui().chapter, page.ui().preset], ['g', 0, 'all', 'other']);
});

test('looking at 待複習 or searching does not lose the place in 全部', async t => {
  const bank = bankOf(LETTERS).map(w => (w.id === 'id-c' ? { ...w, errors: 1 } : w));
  const page = await lesson(t, { bank, ui: { index: 9 } });
  page.filter('待複習');
  assert.deepEqual([page.letter(), page.ui().index], ['c', 0]);
  page.rate(true);
  assert.match(page.empty(), /這個範圍沒有待複習單字/);
  assert.equal(page.message(), '', 'no run of missed words has ended');
  page.button('查看全部單字').onClick();
  assert.deepEqual([page.letter(), page.ui().index], ['j', 9]);
  page.filter('全部');
  assert.equal(page.letter(), 'j', 'the filter that is on does nothing');
  page.mode('字典');
  page.search('bw'); page.search('bwort'); page.search('');
  page.mode('四選一');
  assert.equal(page.letter(), 'j');
  assert.deepEqual(Object.keys(page.ui()).sort(), ['chapter', 'filter', 'index', 'mode', 'preset'], 'the place is not stored');
  // The same after coming in by the link to the marked words.
  const linked = await lesson(t, { bank, ui: { index: 9 }, reviewRequested: true });
  assert.equal(linked.letter(), 'c');
  linked.filter('全部');
  assert.equal(linked.letter(), 'j');
});

test('the range that is already open and a mode that skips words keep the place in 全部', async t => {
  const bank = bankOf(LETTERS).map((w, i) => ({ ...w, category: i < 8 ? '一' : '二', errors: w.id === 'id-b' ? 1 : 0 }));
  let page = await lesson(t, { bank, ui: { index: 8 } });
  page.chapter('all');
  assert.equal(page.letter(), 'i', 'the range that is on does nothing');
  page.chapter('二');
  page.play(2);
  page.chapter('二');
  assert.equal(page.letter(), 'k');
  page.chapter('一');
  assert.equal(page.letter(), 'a', 'another range starts from the top');
  // i has no article: 冠詞 goes on with the next word that has one.
  page = await lesson(t, { bank, ui: { index: 8 } });
  page.filter('待複習');
  page.mode('冠詞');
  assert.equal(page.title(), 'bwort');
  page.filter('全部');
  assert.equal(page.title(), 'jwort');
  page.mode('四選一');
  assert.equal(page.letter(), 'j');
  // During 重練這幾個字 the range on the list leads back to its place.
  page = await lesson(t, { bank });
  page.play(10, letter => letter !== 'a');
  const place = page.ui().index;
  page.result().onRetry();
  assert.equal(page.letter(), 'a');
  page.chapter('all');
  assert.deepEqual([page.letter(), page.ui().index], [LETTERS[place], place]);
});

test('resuming looks back only as far as an introduced word can wait', () => {
  const at = (index, unasked) => resumeIndex([...'abcdefghij'], index, letter => unasked.includes(letter));
  assert.deepEqual([at(6, 'c'), at(6, 'ce'), at(7, 'c'), at(6, 'g'), at(2, 'a'), at(16, 'c')], [2, 2, 7, 6, 0, 2]);
  assert.equal(resumeIndex([], 5, () => true), 0);
});

test('上一個 goes back to an answered word, and to the introduction as long as its question is not due', async t => {
  const page = await lesson(t, { bank: mixed('abcdefgh', 'b') });
  page.play(2);
  assert.equal(page.letter(), 'c');
  page.button('上一個').onClick();
  assert.equal(page.letter(), 'b+');
  page.button('上一個').onClick();
  assert.deepEqual([page.letter(), page.quiz().again, page.quiz().picked], ['a', false, null]);
  assert.equal(page.play(5), 'a b c d e', 'read twice just now, so it is asked on the way forward');
});

test('上一個 asks a new word whose question is due, and introduces the others again', async t => {
  const page = await lesson(t, { bank: fresh(LETTERS) });
  page.play(4);
  assert.equal(page.letter(), 'a');
  assert.equal(page.press('上一個', 4), 'd+ c+ b a');
});

test('上一個 shows the card before, also one that stood outside the order', async t => {
  const page = await lesson(t, { bank: fresh(LETTERS) });
  assert.equal(page.play(5), 'a+ b+ c+ d+ a');
  assert.equal(page.letter(), 'b');
  page.button('上一個').onClick();
  assert.equal(page.letter(), 'a');
  assert.match(page.meta(), /· 1 \/ 16$/);
  page.button('跳過').onClick();
  assert.equal(page.play(4), 'b c d e+', 'and on from where it was');
});

test('skipping the first question of a new word asks it later', async t => {
  const page = await lesson(t, { bank: mixed('abcdefgh', 'a') });
  assert.equal(page.play(4), 'a+ b c d');
  assert.equal(page.letter(), 'a');
  page.button('跳過').onClick();
  assert.equal(page.play(4), 'e f g a');
  assert.equal(page.word('a').attempts, 1);
});

test('only ever skipping gets past the new words, and the ones let go are introduced again later', async t => {
  const page = await lesson(t, { bank: fresh('abcdef') });
  assert.equal(page.play(4), 'a+ b+ c+ d+');
  assert.equal(page.letter(), 'a');
  assert.equal(page.press('跳過', 8), 'b c d a b c d e+');
  assert.equal(page.play(3), 'e+ f+ a+');
  assert.deepEqual([page.cues, page.word('a').attempts], [[], 0]);
});

test('a look back at a missed word does not cancel its second look', async t => {
  const page = await lesson(t);
  page.rate(false);
  assert.equal(page.press('上一個', 1), 'a');
  assert.equal(page.quiz().again, true);
  assert.equal(page.press('跳過', 1), 'b');
  assert.equal(page.play(3), 'b c d');
  assert.deepEqual([page.letter(), page.quiz().again], ['a', true]);
  assert.equal(page.press('跳過', 1), 'e', 'skipped when it was due, it is let go');
  assert.equal(page.play(5), 'e f g h i');
  // Also when so many cards have passed that it was about to come.
  const late = await lesson(t);
  late.rate(false);
  late.play(2);
  assert.equal(late.press('上一個', 3), 'c b a');
  late.button('跳過').onClick();
  assert.equal(late.play(4), 'd e f a');
});

test('上一個 past the first card shown goes on backwards through the range', async t => {
  const page = await lesson(t, { ui: { index: 5 } });
  assert.equal(page.play(3), 'f g h');
  assert.equal(page.press('上一個', 6), 'h g f e d c');
  assert.equal(page.press('跳過', 2), 'd e');
  const top = await lesson(t);
  top.play(2);
  assert.equal(top.press('上一個', 4), 'b a p o', 'round the start');
  const articles = await lesson(t, { ui: { mode: 'article', index: 3 } });
  articles.button('下一題').onClick();
  const titles = [];
  for (let i = 0; i < 3; i++) { articles.button('上一題').onClick(); titles.push(articles.title()); }
  assert.deepEqual(titles, ['hwort', 'fwort', 'dwort']);
});

test('待複習: answering a word 上一個 brought back keeps the order, whether the list gets longer or shorter', async t => {
  const marked = () => bankOf([...'abcdef'], { attempts: 2, errors: 1 });
  const open = () => lesson(t, { bank: marked(), ui: { filter: 'review' } });
  // Skipped, brought back and known: it leaves the list, and the word that was up next is still next.
  let page = await open();
  page.press('跳過', 1);
  assert.equal(page.press('上一個', 1), 'a');
  assert.equal(page.play(4), 'a b c d');
  // Known, brought back and then missed or guessed: it is on the list again, but not asked twice in a row.
  for (const answer of [false, 'guess']) {
    page = await open();
    page.rate(true);
    assert.equal(page.press('上一個', 1), 'a');
    page.rate(answer);
    assert.equal(page.word('a').errors, 1);
    assert.equal(page.play(4), 'b c d a');
  }
  // Another mode, where the answer counts at once.
  page = await lesson(t, { bank: marked(), ui: { filter: 'review', mode: 'produce' } });
  page.type('awort');
  page.next();
  page.button('上一題').onClick();
  page.type('falsch');
  page.next();
  assert.equal(page.title(), '意思b');
});

test('the first card of 重練這幾個字 has nothing before it', async t => {
  const page = await lesson(t);
  page.play(10, letter => !'ace'.includes(letter));
  page.result().onRetry();
  assert.equal(page.play(2), 'a c');
  assert.equal(page.press('上一個', 4), 'c a a a');
  assert.equal(page.press('跳過', 1), 'e', 'the run goes on where it was');
});

test('a missed word is asked again after a look at another mode', async t => {
  const page = await lesson(t);
  page.rate(false);
  page.mode('聽寫');
  page.mode('四選一');
  assert.equal(page.play(3), 'b c d');
  assert.deepEqual([page.letter(), page.quiz().again], ['a', true]);
});

test('跳過 leaves a question without a record; afterwards only one button goes on', async t => {
  const page = await lesson(t, { bank: mixed('abcdefgh', 'c') });
  page.button('跳過').onClick();
  assert.deepEqual([page.letter(), page.cues, page.word('a').attempts], ['b', [], 1]);
  page.choose(false);
  assert.deepEqual([page.button('跳過'), page.button('下一')], [undefined, undefined]);
  page.quiz().onNext();
  assert.equal(page.letter(), 'c+');
  assert.deepEqual([page.button('跳過'), page.button('下一')], [undefined, undefined]);
});

/* ---------- What an answer writes ---------- */

test('會了, 其實是猜的 and wrong', async t => {
  const due = { ...emptyRecord(), b: 2, r: 4, c: 3, d: TODAY, t: 1 };
  const page = await lesson(t, { bank: bankOf(LETTERS, { attempts: 4, correct: 3, errors: 2 }), review: { 'lex-a': due, 'lex-b': due, 'lex-c': due } });
  page.rate(true); page.rate('guess'); page.choose(false);
  const state = letter => { const w = page.word(letter); return [w.errors, w.attempts, w.correct]; };
  assert.deepEqual([state('a'), state('b'), state('c')], [[0, 5, 4], [2, 5, 4], [3, 5, 3]]);
  assert.deepEqual(['a', 'b', 'c'].map(letter => page.records[`lex-${letter}`].b), [3, 1, 1]);
  assert.equal(page.records['lex-c'].me, 1, 'a wrong choice is saved at once');
  page.quiz().onNext();
  assert.equal(page.play(4), 'd e b c', 'the guessed one comes back like the wrong one');
  const late = await lesson(t, { bank: fresh('abcde') });
  late.play(4);
  late.rate('guess');
  assert.equal(late.word('a').errors, 1, 'a guessed word is marked even when it had no mark');
});

test('a guess moves only a new or a due word', () => {
  const at = record => applyLessonAnswer('x', record, { mode: 'card', correct: true, guessed: true }, { today: TODAY, now: 5 });
  const later = { ...emptyRecord(), b: 3, d: TODAY + 1 };
  assert.equal(at(later), later);
  assert.deepEqual([at({ ...later, d: TODAY }).b, at(undefined).b, at(undefined).r, at(undefined).me], [2, 0, 1, 0]);
});

test('a second look: the same options elsewhere, only 下一個, and neither mark nor review record change', async t => {
  const page = await lesson(t);
  const { options } = page.quiz();
  page.rate(false);
  page.play(3);
  const before = [page.word('a').errors, { ...page.records['lex-a'] }];
  assert.deepEqual([page.letter(), page.quiz().again, page.quiz().options], ['a', true, turnOptions(options, 1)]);
  page.choose();
  assert.equal(page.ratingKeys().enabled, false);
  page.quiz().onRate(RATINGS.KNOW);
  assert.equal(page.quiz().picked, 'lex-a', 'nothing to rate');
  page.quiz().onNext();
  assert.deepEqual([page.word('a').errors, page.records['lex-a']], before);
  assert.equal(page.recorded.filter(([id]) => id === 'id-a').length, 1);
});

test('the note about a word missed often counts the misses before this answer', async t => {
  const review = { 'lex-a': { ...emptyRecord(), b: 1, r: 3, me: 3, d: TODAY } };
  const page = await lesson(t, { review });
  page.choose(false);
  page.synced(w => ({ ...w }));
  assert.deepEqual([page.records['lex-a'].me, page.quiz().misses], [4, 0]);
});

test('double taps and presses count once', async t => {
  const page = await lesson(t);
  const { onChoose, id } = page.quiz();
  const other = page.wrong();
  onChoose(id); onChoose(other); onChoose(id);
  const { onRate } = page.quiz();
  onRate(RATINGS.KNOW); onRate(RATINGS.KNOW); onRate(RATINGS.UNSURE);
  assert.deepEqual([page.cues, page.word('a').attempts, page.word('a').errors, page.recorded, page.letter()], [[true], 2, 0, [['id-a', true]], 'b']);
  page.choose(false);
  const { onNext } = page.quiz();
  onNext();
  assert.deepEqual([page.cues, page.letter()], [[true, false], 'c']);
});

test('an answer adds to what another device saved meanwhile', async t => {
  const page = await lesson(t, { bank: bankOf(LETTERS, { attempts: 1, correct: 1 }) });
  page.choose();
  page.synced(w => (w.id === 'id-a' ? { ...w, attempts: 8, correct: 5 } : w));
  assert.equal(page.quiz().picked, 'lex-a');
  page.quiz().onRate(RATINGS.KNOW);
  assert.deepEqual([page.word('a').attempts, page.word('a').correct], [9, 6]);
});

test('a question that changes under the finger is a new card, whose first moments count no tap', async t => {
  const page = await lesson(t, { bank: bankOf([...'abcdef'], { attempts: 2, errors: 1 }), ui: { filter: 'review' } });
  const before = page.cardKey();
  page.synced(w => (w.id === 'id-a' ? { ...w, errors: 0 } : w));
  assert.equal(page.letter(), 'b');
  assert.notEqual(page.cardKey(), before);
  const answered = page.cardKey();
  page.choose();
  page.synced(w => (w.id === 'id-b' ? { ...w, errors: 0 } : w));
  assert.deepEqual([page.cardKey(), page.quiz().picked], [answered, 'lex-b'], 'an answered card stays');
});

test('no rating by key while another bank is loading over the answer', async t => {
  const page = await lesson(t);
  page.choose();
  assert.equal(page.ratingKeys().enabled, true);
  globalThis.fetch = () => new Promise(() => {});
  page.pick({ id: 'other', path: '/other.json' });
  assert.deepEqual([page.quiz(), page.ratingKeys().enabled], [undefined, false]);
});

test('the tenth answer keeps its explanation; the result comes after the rating', async t => {
  const page = await lesson(t);
  page.play(9);
  page.choose();
  assert.equal(page.result(), undefined);
  assert.equal(page.quiz().picked, 'lex-j');
  assert.equal(page.button('上一個').disabled, true, 'going back would lose the answer');
  page.quiz().onRate(RATINGS.KNOW);
  assert.equal(page.result().summary.total, 10);
  assert.equal(page.word('j').attempts, 2);
  const wrong = await lesson(t);
  wrong.play(9);
  wrong.choose(false);
  assert.equal(wrong.quiz().nextLabel, '看結果');
  wrong.quiz().onNext();
  assert.equal(wrong.result().missed, 1);
});

test('重練這幾個字 leaves introduced words waiting for their first question', async t => {
  const page = await lesson(t, { bank: mixed(LETTERS, 'ij') });
  page.play(8, letter => letter !== 'h');
  assert.equal(page.play(4), 'i+ j+ k h');
  page.result().onRetry();
  assert.deepEqual([page.letter(), page.quiz().again], ['h', true]);
  page.rate(true);
  assert.equal(page.play(4), 'l i j m');
  assert.deepEqual(page.recorded.filter(([id]) => /[hij]/.test(id.slice(3))).map(([id]) => id), ['id-h', 'id-i', 'id-j']);
});

test('重練這幾個字 is left by the filter that is on, and another mode does not cost the words still waiting', async t => {
  const page = await lesson(t, { bank: mixed(LETTERS, 'ij') });
  page.play(8, letter => letter !== 'h');
  page.play(4);
  page.result().onRetry();
  page.mode('聽寫');
  assert.doesNotMatch(page.meta(), /重練/);
  page.mode('四選一');
  assert.match(page.play(4), /i j/, 'asked, not introduced again');
  const other = await lesson(t);
  other.play(10, letter => letter !== 'a');
  const place = other.ui().index;
  other.result().onRetry();
  other.filter('全部');
  assert.deepEqual([other.letter(), other.ui().index], [LETTERS[place], place]);
});

test('mixed-up words are remembered by their lexicon ids', async t => {
  const page = await lesson(t);
  const picked = page.wrong();
  page.rate(false);
  assert.deepEqual(page.box.get(CONFUSIONS_KEY).pairs.map(pair => pair.slice(0, 3)), [['lex-a', picked, 1]]);
});

test('冠詞沒想對 waits for the rating of a right answer', async t => {
  const page = await lesson(t, { bank: fresh('b') });
  page.rate();
  page.choose();
  page.quiz().onNoteArticle();
  assert.equal(page.records['lex-b'], undefined);
  assert.equal(page.quiz().articleNoted, true);
  page.quiz().onRate(RATINGS.KNOW);
  assert.deepEqual([page.records['lex-b'].b, page.records['lex-b'].ae], [1, 1]);
});

test('the star works on an introduction, a question and an explanation', async t => {
  const page = await lesson(t, { bank: mixed('ab', 'a') });
  const star = props => props.star.props.children[0].props;
  star(page.intro()).onClick();
  assert.equal(page.word('a').starred, true);
  page.rate();
  page.choose(false);
  star(page.quiz()).onClick();
  assert.equal(page.word('b').starred, true);
  assert.equal(star(page.quiz())['aria-pressed'], true);
});

test('keys: ← and → before an answer only, and not twice in a row', async t => {
  const page = await lesson(t, { bank: mixed('abcdefgh', 'd') });
  page.key('ArrowRight');
  page.key('ArrowRight');
  assert.equal(page.letter(), 'b', 'a second press right after a card appeared does not skip it');
  page.key('ArrowLeft');
  assert.equal(page.letter(), 'a');
  page.choose();
  page.clock.now += 350;
  assert.deepEqual([page.key('ArrowRight'), page.key('ArrowLeft'), page.letter()], [false, false, 'a']);
  page.quiz().onRate(RATINGS.KNOW);
  page.play(2);
  page.clock.now += 350;
  assert.deepEqual([page.letter(), page.key('ArrowRight')], ['d+', false], 'an introduction has its own key');
});

test('the mode that is open does nothing when pressed again', async t => {
  const page = await lesson(t);
  page.choose();
  page.mode('四選一');
  assert.equal(page.quiz().picked, 'lex-a');
});

/* ---------- Where the options come from ---------- */

test('only the levels a word needs are fetched, with a short notice meanwhile', async t => {
  let arrive;
  const page = await lesson(t, { network: () => new Promise(resolve => { arrive = resolve; }) });
  assert.deepEqual([page.fetched, page.empty(), page.quiz()], [['A2,B1'], '正在準備題目…', undefined]);
  arrive();
  await settle();
  assert.equal(page.quiz().options.length, 4);
});

test('offline the bank supplies the options, down to two; below that the word is only shown', async t => {
  const offline = { network: async () => { throw new Error('offline'); } };
  for (const [letters, count] of [['abcdef', 4], ['abc', 3], ['ab', 2]]) {
    const page = await lesson(t, { bank: bankOf([...letters]), ...offline });
    assert.equal(page.quiz().options.length, count);
    page.rate(true);
    assert.deepEqual([page.letter(), page.records['lex-a'].b], ['b', 1]);
  }
  const single = await lesson(t, { bank: bankOf(['a']), ...offline });
  assert.match(single.intro().hint, /湊不出選項/);
  single.rate();
  assert.deepEqual([single.letter(), single.cues], ['a+', []]);
  // Without even the index: no ids, so nothing for the daily review, but the page still asks.
  const cut = await lesson(t, { index: async () => { throw new Error('offline'); } });
  cut.rate(false);
  assert.deepEqual([cut.word('a').errors, cut.box.get(CONFUSIONS_KEY)], [1, undefined]);
  assert.equal(cut.letter(), 'b');
});

test('files that take too long are not waited for, and arriving late they change nothing on screen', async t => {
  const waits = [];
  const real = globalThis.setTimeout;
  globalThis.setTimeout = (run, ms) => (ms === 6000 ? waits.push(run) : real(run, ms));
  t.after(() => { globalThis.setTimeout = real; });
  let arrive;
  const bank = bankOf([...'abcde']);
  const page = await lesson(t, { bank, network: () => new Promise(resolve => { arrive = resolve; }) });
  assert.equal(page.quiz(), undefined);
  waits.at(-1)();
  const { options } = page.quiz();
  assert.ok(options.every(id => bank.some(w => `lex-${w.word[0]}` === id)), 'the bank\'s own words');
  arrive();
  await settle();
  assert.deepEqual(page.quiz().options, options);
  assert.notDeepEqual((await lesson(t, { bank })).quiz().options, options, 'the files would have given others');
});

test('midnight leaves the question on screen as it is', async t => {
  const page = await lesson(t);
  const { options } = page.quiz();
  page.clock.day += 1;
  page.synced(w => ({ ...w }));
  assert.deepEqual(page.quiz().options, options);
  page.button('跳過').onClick();
  page.button('上一個').onClick();
  assert.equal(page.letter(), 'a');
  assert.notDeepEqual(page.quiz().options, options, 'the next card takes the new day');
});

test('imported words the lexicon lacks are asked, too, and never noted as mixed up', async t => {
  const page = await lesson(t, { bank: [word('own', 'Zwickmühle', '兩難', { article: 'die', attempts: 1, custom: true }), ...bankOf(['b'])] });
  assert.deepEqual([page.quiz().id, page.quiz().options.length, page.quiz().onNoteArticle], ['die|Zwickmühle|兩難', 4, undefined]);
  page.rate(false);
  assert.equal(page.box.get(CONFUSIONS_KEY), undefined);
  assert.equal(page.letter(), 'b');
});

const read = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const rows = read('src/data/lexicon/site/index.json');
const details = Object.assign({}, ...['A1', 'A2', 'B1', 'B2', 'C1'].map(level => read(`src/data/lexicon/site/${level}.json`)));
const lexicon = { rows: new Map(rows.map(row => [row[0], row])), resolve: buildResolver(rows) };
const pools = new Map();
const poolFor = level => pools.get(level) || pools.set(level, lexiconPool(lexicon, details, level)).get(level);
const ask = (w, more) => { const id = lexicon.resolve(w); return lessonQuestion({ word: w, lexicon, details, pool: poolFor(id ? lexicon.rows.get(id)[3] : 'B1'), day: TODAY, ...more }); };
const banks = read('public/vocab/index.json').flatMap(preset => normalizeVocabulary(read(`public${preset.path}`)));

test('a bank word is asked in the bank\'s wording, with no second right answer by either wording', () => {
  const differs = banks.filter(w => details[lexicon.resolve(w)][1] !== w.meaning);
  const unlisted = banks.filter(w => !lexicon.rows.get(lexicon.resolve(w))[6]);
  assert.ok(differs.length > 100 && unlisted.length > 300);
  for (const w of [...differs, ...unlisted.filter((_, i) => i % 5 === 0)]) {
    const question = ask(w);
    assert.equal(question.options.length, 4, w.word);
    assert.equal(new Set(question.options).size, 4);
    assert.deepEqual([question.details[question.id][1], question.details[question.id][2]], [w.meaning, w.example]);
    const senses = new Set([...meaningParts(w.meaning), ...meaningParts(details[question.id][1])]);
    for (const id of question.options.filter(option => option !== question.id)) {
      assert.ok(!meaningParts(question.details[id][1]).some(part => senses.has(part)), `${w.word} / ${question.details[id][1]}`);
    }
  }
});

test('a wrong answer the lexicon would call right is not offered either', () => {
  const entries = [['lex', '乙'], ['also', '乙'], ['w1', '丙'], ['w2', '丁']];
  const small = new Map(entries.map(([id]) => [id, [id, '', id, 'B1', 'general', 'verb', 1]]));
  const said = Object.fromEntries(entries.map(([id, meaning]) => [id, ['', meaning, '', '', 0]]));
  const few = { rows: small, resolve: () => 'lex' };
  const { options } = lessonQuestion({ word: word('1', 'lex', '甲'), lexicon: few, details: said, pool: lexiconPool(few, said, 'B1'), day: 1 });
  assert.deepEqual([...options].sort(), ['lex', 'w1', 'w2']);
});

test('a word worded as in the lexicon gets the daily review\'s own question', () => {
  for (const w of banks.filter((_, i) => i % 40 === 0)) {
    const id = lexicon.resolve(w);
    if (!lexicon.rows.get(id)[6] || details[id][1] !== w.meaning) continue;
    const pool = buildQuizPool(rows, details, lexicon.rows.get(id)[3]);
    for (const b of [0, 4]) assert.deepEqual(ask(w, { record: { b } }).options, quizOptions(pool, id, { day: TODAY, box: b }).map(option => option.id));
  }
});

test('options read alike whatever the bank uses as separators', () => {
  assert.equal(lessonOption('國家/政府'), '國家；政府');
  assert.equal(lessonOption('朋友(女)'), '朋友（女）');
  assert.equal(lessonOption('因為（引導從句）'), '因為');
  // Notes and full stops only the banks write: the one option with them would be the right one.
  const plain = { '雖然（從句）': '雖然', '每個（主格／受格／與格）': '每個', '您的；她的；他們的（需依語境及大小寫判斷）': '您的；她的；他們的', '工資（不一定專指時薪）': '工資',
    '沒有人知道。': '沒有人知道', '保重！': '保重', '哎呀！竟然這樣！': '哎呀！竟然這樣', '哪一個？（陽性受格等形式）': '哪一個',
    '學生（以星號表示性別包容）': '學生', '在山上（位置，與格）': '在山上', '三樓（德式算法，地面層不算）': '三樓' };
  for (const [meaning, option] of Object.entries(plain)) assert.equal(lessonOption(meaning), option);
  for (const kept of ['你（受格）', '哪裡（方向）', '朋友（女）', '乾的；不甜的（酒）', '（動詞）', '！']) assert.equal(lessonOption(kept), kept);
  for (const w of banks) assert.ok(lessonOption(w.meaning).trim(), w.word);
});

test('an option does not repeat what the question already shows', () => {
  for (const w of banks) {
    const shown = (lessonOption(w.meaning).match(/[a-zäöüß\d]{2,}/gi) || []).filter(part => w.word.toLowerCase().includes(part.toLowerCase()));
    assert.deepEqual(shown, [], `${w.article} ${w.word}: ${w.meaning}`);
  }
});

test('a note to the editor, empty patterns and the meaning once more are left out', () => {
  const said = practice => wordExtras({ meaning: '墜入愛河（口語）', note: '補', practice }).map(([label, value]) => label + value);
  assert.deepEqual(said({ pattern: 'v. refl.', usageNoteZh: '墜入愛河(口語)' }), ['補充補']);
  assert.deepEqual(said({ pattern: 'Das ist ... / ein ...er ... / eine ...e ...', usageNoteZh: '動詞練習建議同時練：現在式六人稱、Perfekt、常見介系詞/格位。' }), ['補充補']);
  assert.deepEqual(said({ examplePattern: 'auf + Akk. achten', case: 'Akkusativ', sentencePosition: '句首', usageNoteZh: '表示白天期間。' }), ['補充補', '用法auf + Akk. achten', '格位Akkusativ', '位置句首', '表示白天期間。']);
  assert.deepEqual(said({ examplePattern: 'sich um + Akk. bewerben', reflexiveCase: 'Akkusativ' }), ['補充補', '用法sich um + Akk. bewerben', 'sich 的格位Akkusativ']);
  // The word itself, the example again, and 表示 before what the meaning already says.
  const again = { word: 'zunächst', meaning: '首先；一開始', example: 'Zunächst lesen wir den Text.' };
  for (const practice of [{ pattern: 'Zunächst lesen wir den Text.' }, { pattern: 'zunächst' }, { usageNoteZh: '表示一開始、首先。' }]) assert.deepEqual(wordExtras({ ...again, practice }), []);
  assert.deepEqual(wordExtras({ ...again, practice: { usageNoteZh: '表示首先、最初。' } }), [['', '表示首先、最初。']]);
  assert.deepEqual(wordExtras({ meaning: 'x', practice: 'verb' }), []);
  const shown = banks.flatMap(wordExtras).map(([, value]) => value);
  assert.ok(shown.length > 100);
  for (const value of shown) assert.doesNotMatch(value, /動詞練習建議|練習時注意|sein\/werden|idiom|^(v|n|m|f|adv|adj)\.|\.\.\.er/);
});

test('a card shows what the bank has: plural, forms, level, no dash for a missing plural', () => {
  const card = wordCard({ word: 'fangen', meaning: '抓', plural: '-', pos: 'verb', practice: { perfekt_3sg: 'hat gefangen', praeteritum_3sg: 'fing' } }, null);
  assert.deepEqual([card.id, card.known, card.row[3], card.detail], ['|fangen|抓', false, '', ['', '抓', '', '', ['', 'fing', 'hat gefangen']]]);
});

test('the bank\'s own pool never offers another entry of the same lexicon word', () => {
  const twice = [word('1', 'Band', '樂團', { article: 'die' }), word('2', 'Band', '樂隊；樂團', { article: 'die' }), word('3', 'Hund', '狗', { article: 'der' })];
  const question = lessonQuestion({ word: twice[0], lexicon, pool: bankPool(twice, lexicon), day: 1 });
  assert.deepEqual(question.options.map(id => question.details[id][1]).sort(), ['樂團', '狗'].sort());
});

test('a first question waits like a second look but is told apart from one', () => {
  const introduced = addRetry([], 'a', { first: true });
  assert.deepEqual([introduced, addRetry(introduced, 'a')], [[{ key: 'a', wait: 3, first: true }], [{ key: 'a', wait: 3 }]]);
  assert.equal(nextQuestion({ keys: [...'abc'], index: 0, retries: introduced, shown: 'a', answered: true }).retries[0].first, true);
});
