// The daily review as it is used, without a browser: what is written when, and what is asked next.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as feedback from '../src/lib/confusions.mjs';
import * as confusables from '../src/lib/confusables.mjs';
import * as queue from '../src/lib/reviewQueue.mjs';
import * as stats from '../src/lib/reviewStats.mjs';
import * as store from '../src/lib/reviewStore.mjs';
import { familyIndex } from '../src/lib/wordParts.mjs';
import { all, load, mount, ofClass, ofType, settle } from './mount.mjs';

const { RATINGS, decodeReview, emptyRecord, emptyReview, encodeReview } = store;
const read = name => JSON.parse(readFileSync(new URL(`../src/data/lexicon/site/${name}.json`, import.meta.url), 'utf8'));
const rows = read('index');
const details = Object.assign({}, ...['A1', 'A2', 'B1', 'B2'].map(read));
const families = read('families');
const B1 = rows.filter(row => row[3] === 'B1' && row[6]).map(row => row[0]);

// One device: its storage outlives the pages opened on it. `clock.day` is the date; every page reads it afresh.
function device(t, { review, today: stored } = {}) {
  const box = new Map(Object.entries({ review: encodeReview(review), ...(stored ? { [queue.TODAY_KEY]: stored } : {}) }));
  const clock = { day: 20000 };
  const cues = [];
  const listeners = new Map();
  globalThis.window = { scrollTo() {}, addEventListener: (type, run) => listeners.set(type, run), removeEventListener() {} };
  t.after(() => { delete globalThis.window; });
  const copy = value => (value === undefined ? null : structuredClone(value));
  const own = {
    clock, cues,
    network: async () => {}, // replaced by a test that needs a slow or a missing connection
    review: () => decodeReview(copy(box.get('review'))),
    today: () => copy(box.get(queue.TODAY_KEY)),
    get: key => copy(box.get(key)),
    async open() {
      const parts = Object.fromEntries(['LanguageSwitch', 'BackHome', 'ChoiceGrid', 'Notice', 'PageFrame', 'IntroCard', 'QuizCard', 'ReviewSettings', 'WordCard', 'Settings'].map(name => [name, name]));
      let keys;
      const { default: ReviewApp } = await load('components/ReviewApp.jsx', {
        ...parts, ...feedback, ...confusables, ...queue, ...stats, ...store,
        dayNumber: date => (date ? store.dayNumber(date) : clock.day),
        rateWord: (id, record, rating, options) => store.rateWord(id, record, rating, options),
        LEVEL_CHOICES: [], CONFIRM_BUTTONS: [], KEY_PAUSE: 350,
        useGermanSpeech: () => ({ speak() {} }),
        useRatingKeys: options => { keys = options; },
        answerCue: (correct, label, options) => { cues.push([correct, options?.silent]); },
        readJSON: (key, fallback) => copy(box.get(key)) ?? fallback,
        writeJSON: (key, value) => box.set(key, structuredClone(value)),
        readStoredReview: () => copy(box.get('review')),
        saveReview: value => box.set('review', structuredClone(encodeReview(value))),
        migrateLessonProgress: async () => {},
        loadLexicon: async () => ({ rows: new Map(rows.map(row => [row[0], row])), pool: rows.filter(row => row[6]).map(row => ({ id: row[0], level: row[3] })), families, familyOf: familyIndex(families) }),
        loadLevelDetails: async levels => { await own.network(); return Object.fromEntries(rows.filter(row => levels.includes(row[3])).map(row => [row[0], details[row[0]]])); }
      });
      const page = mount(() => ReviewApp());
      await settle();
      const one = type => all(page.out, ofType(type))[0]?.props;
      return {
        page, keys: () => keys,
        intro: () => one('IntroCard'), quiz: () => one('QuizCard'), notice: () => one('Notice'),
        header: () => one('PageFrame').center,
        word: () => (one('IntroCard')?.row[0]) ?? one('QuizCard')?.id,
        wrong() { const quiz = one('QuizCard'); return quiz.options.find(id => id !== quiz.id); },
        async tap(run) { await run(); await settle(); },
        async cloud(change) { const next = own.review(); change(next); box.set('review', encodeReview(next)); listeners.get('learning-progress-updated')({ detail: {} }); await settle(); }
      };
    }
  };
  return own;
}

// `due` words in box 2, no new words unless asked for.
function learner({ due = 6, newPerDay = 0, goal = 15, b = 2 } = {}) {
  const review = emptyReview();
  review.settings = { ...review.settings, level: 'B1', dailyGoal: goal, newPerDay, t: 1 };
  for (const id of B1.slice(0, due)) review.words[id] = { ...emptyRecord(), b, d: 19990, r: 3, t: 1 };
  return review;
}

test('right, then 會了: nothing is written before the learner says so, and it counts once', async t => {
  const phone = device(t, { review: learner() });
  const page = await phone.open();
  const id = page.word();
  assert.equal(page.quiz().options.length, 4);
  assert.equal(page.quiz().picked, null);
  await page.tap(() => page.quiz().onChoose(id));
  assert.equal(page.quiz().picked, id);
  assert.equal(phone.review().words[id].b, 2);
  assert.equal(phone.today().done, 0);
  const { onRate } = page.quiz();
  await page.tap(() => { onRate(RATINGS.KNOW); onRate(RATINGS.KNOW); });
  assert.equal(phone.review().words[id].b, 3);
  assert.deepEqual([phone.today().done, phone.today().pos], [1, 1]);
  assert.notEqual(page.word(), id);
  assert.deepEqual(phone.cues, [[true, false]]);
  assert.equal(phone.get(feedback.CONFUSIONS_KEY), null);
  assert.equal(phone.review().settings.dayDone.done, 1);
});

test('the cards get the word families, and the options prefer them', async t => {
  const review = learner({ due: 0 });
  review.words.schiefgehen = { ...emptyRecord(), b: 2, d: 19990, r: 3, t: 1 };
  const page = await device(t, { review }).open();
  assert.deepEqual([page.word(), page.quiz().families], ['schiefgehen', families]);
  // By spelling alone none of them would be offered.
  const kin = page.quiz().options.filter(id => familyIndex(families).get(id)?.includes('gehen'));
  assert.ok(kin.length > 2, kin.join());
  const start = await device(t, { review: learner({ due: 0, newPerDay: 1 }) }).open();
  assert.equal(start.intro().families, families);
});

test('right but guessed: the word does not move up', async t => {
  const phone = device(t, { review: learner() });
  const page = await phone.open();
  const id = page.word();
  const expected = queue.rateQueueItem({ id, kind: 'due' }, phone.review().words[id], RATINGS.UNSURE, { today: 20000 });
  await page.tap(() => page.quiz().onChoose(id));
  await page.tap(() => page.quiz().onRate(RATINGS.UNSURE));
  const record = phone.review().words[id];
  assert.deepEqual([record.b, record.d], [expected.b, expected.d]);
  assert.ok(record.b < 3);
  assert.equal(phone.today().done, 1);
});

test('wrong is written the moment it is picked, and a reload cannot ask the word afresh', async t => {
  const phone = device(t, { review: learner() });
  let page = await phone.open();
  const id = page.word();
  const picked = page.wrong();
  const options = page.quiz().options;
  const { onChoose } = page.quiz();
  await page.tap(() => { onChoose(picked); onChoose(id); });
  assert.deepEqual([page.quiz().id, page.quiz().picked, page.header()], [id, picked, '1 / 6'], 'the explanation stays');
  const record = phone.review().words[id];
  assert.deepEqual([record.b, record.d], [1, 20001]);
  assert.equal(phone.today().done, 1);
  assert.deepEqual(phone.cues, [[false, true]]);
  assert.deepEqual(phone.get(feedback.CONFUSIONS_KEY).pairs.map(pair => pair.slice(0, 3)), [[id, picked, 1]]);
  page.page.unmount();

  page = await phone.open();
  assert.notEqual(page.word(), id);
  assert.equal(phone.today().done, 1);
  // Three other cards, then the second look: the same options in other places, no record, no count.
  for (let i = 0; i < 3; i++) {
    assert.notEqual(page.word(), id);
    await page.tap(() => page.quiz().onChoose(page.word()));
    await page.tap(() => page.quiz().onRate(RATINGS.KNOW));
  }
  assert.equal(page.word(), id);
  assert.deepEqual(page.quiz().options, confusables.turnOptions(options, 1));
  assert.deepEqual([page.quiz().again, page.header()], [true, '再考一次']);
  await page.tap(() => page.quiz().onChoose(id));
  assert.equal(page.keys().enabled, false, 'nothing to rate at a second look');
  await page.tap(() => page.quiz().onNext());
  assert.notEqual(page.word(), id);
  assert.deepEqual(phone.review().words[id], record);
  assert.equal(phone.today().done, 4);
  assert.equal(phone.today().items.filter(item => item.id === id).length, 2);
});

test('the day ends after two second looks, and the done page counts every word once', async t => {
  const phone = device(t, { review: learner({ due: 2 }) });
  const page = await phone.open();
  let questions = 0;
  while (page.quiz()) {
    questions += 1;
    await page.tap(() => page.quiz().onChoose(page.wrong()));
    await page.tap(() => page.quiz().onNext());
    assert.ok(questions < 10);
  }
  assert.equal(questions, 6);
  assert.match(page.notice().body, /已經複習 2 個字/);
  assert.equal(phone.cues.length, 6);
});

test('a new word is shown, asked after three other cards and counted once, reloads included', async t => {
  const phone = device(t, { review: learner({ due: 4, newPerDay: 1 }) });
  // The new word first, as in a queue that was stored half-way.
  let page = await phone.open();
  const stored = phone.today();
  const fresh = stored.items.find(item => item.kind !== 'due');
  page.page.unmount();
  const reordered = device(t, { review: phone.review(), today: { ...stored, items: [fresh, ...stored.items.filter(item => item !== fresh)] } });
  page = await reordered.open();
  assert.equal(page.intro().row[0], fresh.id);
  assert.equal(page.header(), '新字');
  await page.tap(() => page.intro().onNext());
  assert.deepEqual([reordered.today().done, queue.newWordsToday(reordered.today()), queue.remainingToday(reordered.today())], [0, 1, 5]);
  assert.equal(reordered.review().words[fresh.id], undefined, 'being shown is not a rating');
  assert.deepEqual(reordered.cues, []);
  assert.equal(page.header(), '1 / 5');
  page.page.unmount();
  page = await reordered.open();
  assert.equal(reordered.today().items.length, 5);
  for (let i = 0; i < 3; i++) {
    assert.ok(page.quiz() && page.word() !== fresh.id);
    await page.tap(() => page.quiz().onChoose(page.word()));
    await page.tap(() => page.quiz().onRate(RATINGS.KNOW));
  }
  assert.equal(page.quiz().id, fresh.id);
  assert.equal(page.header(), '4 / 5');
  await page.tap(() => page.quiz().onChoose(fresh.id));
  await page.tap(() => page.quiz().onRate(RATINGS.KNOW));
  assert.equal(page.header(), '5 / 5');
  assert.equal(reordered.today().done, 4);
  assert.ok(reordered.review().words[fresh.id].b > 0);
});

test('past midnight: a wrong answer counts for the new day, once, and the new day starts after it was read', async t => {
  const phone = device(t, { review: learner() });
  const page = await phone.open();
  const id = page.word();
  phone.clock.day = 20001;
  await page.tap(() => page.quiz().onChoose(page.wrong()));
  assert.equal(page.quiz().id, id);
  assert.deepEqual(phone.review().settings.dayDone, { day: 20001, done: 1 });
  assert.equal(phone.review().words[id].d, 20002);
  await page.tap(() => page.quiz().onNext());
  assert.deepEqual([phone.today().day, phone.today().done], [20001, 1]);
  assert.notEqual(page.word(), id);
  assert.deepEqual(phone.review().settings.dayDone.done, 1);
});

test('past midnight: the last explanation of the day leads into the new day, not to an empty page', async t => {
  const phone = device(t, { review: learner({ due: 1 }) });
  const page = await phone.open();
  for (const look of [0, 1, 2]) {
    await page.tap(() => page.quiz().onChoose(page.wrong()));
    if (look < 2) await page.tap(() => page.quiz().onNext());
  }
  assert.equal(queue.currentItem(phone.today()), null);
  phone.clock.day = 20001;
  await page.tap(() => page.quiz().onNext());
  assert.equal(phone.today().day, 20001);
  assert.equal(phone.today().done, 0);
  assert.equal(page.quiz().picked, null); // the word missed yesterday is due today
});

test('past midnight: while the new day loads, the card just rated is not there to be answered again', async t => {
  const phone = device(t, { review: learner() });
  const page = await phone.open();
  const id = page.word();
  await page.tap(() => page.quiz().onChoose(id));
  phone.clock.day = 20001;
  let arrive;
  phone.network = () => new Promise(done => { arrive = done; });
  await page.tap(() => { page.quiz().onRate(RATINGS.KNOW); });
  assert.equal(page.quiz(), undefined);
  assert.equal(phone.review().words[id].b, 3);
  phone.network = async () => {};
  await page.tap(() => arrive());
  assert.notEqual(page.word(), id);
  assert.deepEqual([phone.today().day, phone.today().done], [20001, 1]);
});

test('past midnight without a connection: the page says so', async t => {
  const phone = device(t, { review: learner() });
  const page = await phone.open();
  await page.tap(() => page.quiz().onChoose(page.word()));
  phone.clock.day = 20001;
  phone.network = async () => { throw new Error('offline'); };
  t.mock.method(console, 'error', () => {});
  await page.tap(() => page.quiz().onRate(RATINGS.KNOW));
  assert.equal(page.notice().title, '暫時打不開');
});

test('past midnight: a first look at a new word starts the new day without a rating', async t => {
  const phone = device(t, { review: learner({ due: 0, newPerDay: 3 }) });
  const page = await phone.open();
  assert.ok(page.intro());
  phone.clock.day = 20001;
  await page.tap(() => page.intro().onNext());
  assert.equal(phone.today().day, 20001);
  assert.equal(queue.newWordsToday(phone.today()), 3);
  assert.equal(Object.keys(phone.review().words).length, 0);
});

test('another device: work arriving while an explanation is read neither closes it nor counts twice', async t => {
  const phone = device(t, { review: learner() });
  const page = await phone.open();
  const [first, second] = phone.today().items.map(item => item.id);
  await page.tap(() => page.quiz().onChoose(page.wrong()));
  await page.cloud(review => {
    review.words[second] = queue.rateQueueItem({ id: second, kind: 'due' }, review.words[second], RATINGS.KNOW, { today: 20000 });
    review.settings = queue.withDayDone(review.settings, 20000, 2, Date.now() + 5);
  });
  assert.equal(page.quiz().id, first);
  assert.ok(page.quiz().picked);
  await page.tap(() => page.quiz().onNext());
  assert.notEqual(page.word(), first);
  assert.notEqual(page.word(), second);
  assert.equal(phone.today().done, 2);
  assert.equal(queue.remainingToday(phone.today()), 4);
});

test('another device: work arriving while the word files load is planned in, not asked again', async t => {
  const phone = device(t, { review: learner() });
  let arrive;
  phone.network = () => new Promise(done => { arrive = done; });
  const page = await phone.open();
  const [first] = B1;
  await page.cloud(review => {
    review.words[first] = queue.rateQueueItem({ id: first, kind: 'due' }, review.words[first], RATINGS.KNOW, { today: 20000 });
    review.settings = queue.withDayDone(review.settings, 20000, 1, Date.now() + 5);
  });
  phone.network = async () => {};
  await page.tap(() => arrive());
  assert.ok(page.quiz());
  assert.equal(phone.today().done, 1);
  assert.ok(!phone.today().items.some(item => item.id === first));
  assert.equal(phone.review().words[first].b, 3);
});

test('another device rated the very word whose right answer waits here: it is not rated again', async t => {
  const phone = device(t, { review: learner() });
  const page = await phone.open();
  const id = page.word();
  await page.tap(() => page.quiz().onChoose(id));
  await page.cloud(review => {
    review.words[id] = queue.rateQueueItem({ id, kind: 'due' }, review.words[id], RATINGS.KNOW, { today: 20000 });
    review.settings = queue.withDayDone(review.settings, 20000, 1, Date.now() + 5);
  });
  assert.notEqual(page.word(), id);
  assert.equal(page.quiz().picked, null);
  assert.equal(phone.review().words[id].b, 3);
  assert.equal(phone.today().done, 1);
});

test('冠詞沒想對 before the rating is written together with the rating', async t => {
  const review = learner();
  const phone = device(t, { review });
  const page = await phone.open();
  const asked = page.word();
  await page.tap(() => page.quiz().onChoose(asked));
  await page.tap(() => page.quiz().onNoteArticle());
  assert.equal(page.quiz().articleNoted, true);
  assert.equal(phone.review().words[asked].b, 2);
  await page.tap(() => page.quiz().onRate(RATINGS.KNOW));
  const plain = queue.rateQueueItem({ id: asked, kind: 'due' }, review.words[asked], RATINGS.KNOW, { today: 20000 });
  assert.deepEqual({ ...phone.review().words[asked], t: 0 }, { ...store.markArticleWrong(plain), t: 0 });
});

test('the rating keys work only after a right answer, and not at once', async t => {
  const phone = device(t, { review: learner() });
  const page = await phone.open();
  assert.equal(page.keys().enabled, false);
  await page.tap(() => page.quiz().onChoose(page.word()));
  assert.equal(page.keys().enabled, true);
  assert.equal(page.keys().ready(), false);
  await page.tap(() => page.keys().onRate(RATINGS.KNOW));
  await page.tap(() => page.quiz().onChoose(page.wrong()));
  assert.equal(page.keys().enabled, false);
});

test('the weekly check is asked the same way and does not count towards the day', async t => {
  const phone = device(t, { review: learner({ due: 1 }) });
  const page = await phone.open();
  await page.tap(() => page.quiz().onChoose(page.word()));
  await page.tap(() => page.quiz().onRate(RATINGS.KNOW));
  const weekly = all(page.page.out, ofClass('calm-secondary'))[0];
  await page.tap(() => weekly.props.onClick());
  assert.equal(page.header(), '每週抽考 · 1 / 10');
  assert.equal(page.quiz().options.length, 4);
  const id = page.word();
  await page.tap(() => page.quiz().onChoose(id));
  await page.tap(() => page.quiz().onRate(RATINGS.KNOW));
  assert.equal(phone.today().done, 1);
  assert.ok(phone.review().words[id].b >= 5);
  // One wrong answer in the rest: its second looks are named as such, and the done page tells the result.
  assert.equal(page.header(), '每週抽考 · 2 / 10');
  const missed = page.word();
  await page.tap(() => page.quiz().onChoose(page.wrong()));
  await page.tap(() => page.quiz().onNext());
  const headers = [];
  while (page.quiz()) {
    headers.push(page.header());
    assert.ok(headers.length < 20);
    const again = page.quiz().again;
    if (page.word() === missed) assert.equal(page.header(), '每週抽考 · 再考一次');
    await page.tap(() => page.quiz().onChoose(page.word()));
    await page.tap(() => (again ? page.quiz().onNext() : page.quiz().onRate(RATINGS.KNOW)));
  }
  assert.equal(headers.filter(header => header.endsWith('再考一次')).length, 1);
  assert.equal(headers.at(-1), '每週抽考 · 10 / 10');
  assert.match(JSON.stringify(page.notice()), /每週抽考 10 個字，答對 9 個，答錯的已放回複習/);
  assert.equal(phone.today().done, 1);
});

test('the weekly check that could not load its words is still offered', async t => {
  const phone = device(t, { review: learner({ due: 1 }) });
  const page = await phone.open();
  await page.tap(() => page.quiz().onChoose(page.word()));
  await page.tap(() => page.quiz().onRate(RATINGS.KNOW));
  phone.network = async () => { throw new Error('offline'); };
  t.mock.method(console, 'error', () => {});
  await page.tap(() => all(page.page.out, ofClass('calm-secondary'))[0].props.onClick());
  assert.equal(page.notice().title, '暫時打不開');
  assert.equal(phone.review().settings.weeklyDone, undefined);
});

test('a word added on a device that is a day ahead does not keep the review from opening', async t => {
  const { review } = store.queueNewWords(learner({ due: 2, newPerDay: 3 }), [B1.at(-1)], new Set(B1), { today: 20001 });
  const phone = device(t, { review });
  let loads = 0;
  phone.network = async () => { loads += 1; if (loads > 20) throw new Error('plans the day over and over'); };
  const page = await phone.open();
  assert.ok(page.quiz());
  assert.ok(phone.today().items.some(item => item.id === B1.at(-1)));
});

test('another device keeps rating while the word files load: the day is planned again once, then the page opens', async t => {
  const phone = device(t, { review: learner() });
  const arrivals = [];
  phone.network = () => new Promise(done => arrivals.push(done));
  const page = await phone.open();
  // One more word rated elsewhere during every load, for as long as there are any.
  let loads = 0;
  while (arrivals.length) {
    const word = B1[loads++];
    assert.ok(loads < 6);
    await page.cloud(review => { review.words[word] = queue.rateQueueItem({ id: word, kind: 'due' }, review.words[word], RATINGS.KNOW, { today: 20000 }); });
    await page.tap(() => arrivals.shift()());
  }
  assert.equal(loads, 4, 'two loads for each time the day is planned');
  assert.deepEqual(phone.today().items.map(item => item.id).sort(), B1.slice(4, 6).sort());
  assert.ok(page.quiz());
});

test('the weekly check asked for the morning after starts the new day instead', async t => {
  const phone = device(t, { review: learner({ due: 1 }) });
  const page = await phone.open();
  await page.tap(() => page.quiz().onChoose(page.word()));
  await page.tap(() => page.quiz().onRate(RATINGS.KNOW));
  phone.clock.day = 20001;
  await page.tap(() => all(page.page.out, ofClass('calm-secondary'))[0].props.onClick());
  assert.equal(phone.today().day, 20001);
  assert.ok(!phone.today().items.some(item => item.kind === 'weekly'));
  assert.equal(phone.review().settings.weeklyDone, undefined);
});

test('leaving the settings without a connection says so when words are missing', async t => {
  const phone = device(t, { review: learner() });
  const page = await phone.open();
  await page.tap(() => all(page.page.out, ofType('PageFrame'))[0].props.right.props.onClick());
  const settings = all(page.page.out, ofType('ReviewSettings'))[0].props;
  phone.network = async () => { throw new Error('offline'); };
  t.mock.method(console, 'error', () => {});
  await page.tap(() => settings.onClose({ type: 'click' }));
  assert.equal(page.notice().title, '暫時打不開');
});

test('再做 5 個: each new word again has three other cards before its question', async t => {
  const phone = device(t, { review: learner({ due: 3, newPerDay: 0, goal: 1 }) });
  const page = await phone.open();
  await page.tap(() => page.quiz().onChoose(page.word()));
  await page.tap(() => page.quiz().onRate(RATINGS.KNOW));
  await page.tap(() => all(page.page.out, ofClass('calm-primary'))[0].props.onClick());
  const met = new Map();
  const gaps = [];
  for (let at = 0; page.word(); at++) {
    const id = page.word();
    if (page.intro()) { met.set(id, at); await page.tap(() => page.intro().onNext()); continue; }
    if (met.has(id)) gaps.push(at - met.get(id) - 1);
    await page.tap(() => page.quiz().onChoose(id));
    await page.tap(() => page.quiz().onRate(RATINGS.KNOW));
  }
  assert.equal(gaps.length, 3);
  assert.ok(gaps.every(gap => gap >= 3), String(gaps));
  assert.equal(phone.today().done, 6);
});
