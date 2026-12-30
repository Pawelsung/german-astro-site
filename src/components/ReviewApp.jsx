import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Settings } from 'lucide-react';
import { useGermanSpeech } from '../hooks/useGermanSpeech';
import LanguageSwitch from './LanguageSwitch.jsx';
import { KEY_PAUSE, answerCue } from '../lib/answerFeedback';
import { buildQuizPool, quizLevels, quizOptions, turnOptions } from '../lib/confusables.mjs';
import { CONFUSIONS_KEY, confusedWith, noteConfusion } from '../lib/confusions.mjs';
import { readJSON, writeJSON } from '../lib/progressStorage';
import { RATINGS, DEFAULT_DAILY_GOAL, dayNumber, decodeReview, emptyRecord, isLeech, isWaiting, markArticleWrong, mergeReview, rateWord } from '../lib/reviewStore.mjs';
import {
  DEFAULT_NEW_PER_DAY, EXTRA_BATCH, LEVELS, RETRIES, TODAY_KEY, advanceToday, boxOf, buildDailyQueue, currentItem, doneToday, introduceToday,
  meetInTime, needsIntro, newTodayState, newWordsToday, pickPlacement, pickWeeklyCheck, placementPassed, planToday, rateQueueItem, reconcileToday, remainingToday,
  shortDayGoal, weeklyCheckDue, weeklyResult, withBaseline, withDayDone, withoutBaseline
} from '../lib/reviewQueue.mjs';
import { STATS_KEY, tallyOutcome } from '../lib/reviewStats.mjs';
import { loadLevelDetails, loadLexicon, migrateLessonProgress, readStoredReview, saveReview } from '../lib/reviewBridge.js';
import { BackHome, CONFIRM_BUTTONS, ChoiceGrid, Notice, PageFrame, useRatingKeys } from './review/ReviewParts.jsx';
import IntroCard from './review/IntroCard.jsx';
import QuizCard from './review/QuizCard.jsx';
import ReviewSettings, { LEVEL_CHOICES } from './review/ReviewSettings.jsx';
import WordCard from './review/WordCard.jsx';

const readToday = today => {
  const stored = readJSON(TODAY_KEY, null);
  return stored?.day === today && Array.isArray(stored.items) ? stored : null;
};

// What the header shows for the card `item`: its place among today's words and how much is done. A first look and a
// second look have no place of their own; they say what they are, or the number would seem stuck.
function placeOf(state, item) {
  if (item.kind === 'weekly') {
    const { total, answered } = weeklyResult(state);
    return { label: `每週抽考 · ${item.repeat ? '再考一次' : `${answered + 1} / ${total}`}`, part: answered / total };
  }
  const total = Math.max(state.goal, state.done + remainingToday(state));
  const label = item.repeat ? '再考一次' : needsIntro(item) ? '新字' : `${Math.min(state.done + 1, total)} / ${total}`;
  return { label, part: Math.min(1, state.done / total) };
}
const LOAD_ERROR = '字庫載入失敗，請確認網路後重新整理。';
const sameCard = (a, b) => !!a && !!b && a.id === b.id && a.kind === b.kind && Number(a.repeat || 0) === Number(b.repeat || 0);

export default function ReviewApp() {
  const [phase, setPhase] = useState('loading');
  const [error, setError] = useState('');
  const [state, setState] = useState(null);
  const [details, setDetails] = useState({});
  const [revealed, setRevealed] = useState(false); // the placement check's card
  // The question on screen once an option was picked: { item, picked, correct, saved, articleNoted, at, place, options }.
  // A wrong answer is saved at once, so the queue has already moved on while its explanation is still being read.
  const [answer, setAnswerState] = useState(null);
  const answerNow = useRef(null);
  const setAnswer = useCallback(next => { answerNow.current = next; setAnswerState(next); }, []);
  const [placement, setPlacement] = useState({ ids: [], index: 0, known: 0, missed: [] });
  const [version, setVersion] = useState(0);
  const lexicon = useRef(null);
  const review = useRef(decodeReview(null));
  const pools = useRef(new Map());
  const questions = useRef(new Map());
  // The day changes while the page stays open overnight; rating and "more words" check it again (see freshDay).
  const [today, setToday] = useState(() => dayNumber());
  const { speak } = useGermanSpeech();

  const persistReview = useCallback(() => {
    // The cloud copy may have landed in storage after this page loaded; saving must not drop it.
    review.current = mergeReview(review.current, decodeReview(readStoredReview()));
    saveReview(review.current);
    setVersion(v => v + 1);
  }, []);
  const persistState = useCallback(next => { setState(next); writeJSON(TODAY_KEY, next); }, []);
  const updateSettings = useCallback(patch => {
    review.current.settings = { ...review.current.settings, ...patch, t: Date.now() };
    persistReview();
  }, [persistReview]);

  // Everything the questions for these words need: the wrong options come from other levels too.
  const ensureDetails = useCallback(async items => {
    const levels = [...new Set(items.map(it => lexicon.current.rows.get(it.id)?.[3]).filter(Boolean).flatMap(quizLevels))];
    const loaded = await loadLevelDetails(levels);
    setDetails(prev => ({ ...prev, ...loaded }));
  }, []);

  // The day's own queue keeps to the new-word limit. `extra` is the learner asking for more: words that are due
  // come first, and only when none are left does it go on to new words past the limit.
  const extendQueue = useCallback(async (base, count, { extra = false } = {}) => {
    const exclude = new Set(base.items.map(it => it.id));
    const perDay = review.current.settings.newPerDay ?? DEFAULT_NEW_PER_DAY;
    const limits = extra ? { minNew: 0 } : { newLimit: Math.max(0, perDay - newWordsToday(base)) };
    const { items, slot } = buildDailyQueue({
      pool: lexicon.current.pool, review: review.current, today: base.day, goal: count, exclude, slot: review.current.settings.slot || 0, ...limits
    });
    if (!items.length) return null;
    await ensureDetails([...base.items.slice(base.pos), ...items]);
    review.current.settings = { ...review.current.settings, slot, t: Date.now() };
    persistReview();
    return { ...base, items: [...base.items, ...items] };
  }, [ensureDetails, persistReview]);

  // Whatever needs a word file that is not here yet; without it (offline) the page says so instead of doing nothing.
  const tryLoading = useCallback(async run => {
    try { await run(); } catch (e) { console.error(e); setError(LOAD_ERROR); setPhase('error'); }
  }, []);

  // Builds the queue for the real current date. `replanned` marks the one repeat allowed below.
  const startSession = useCallback(async (day = dayNumber(), replanned = false) => {
    setToday(day);
    const goal = review.current.settings.dailyGoal || DEFAULT_DAILY_GOAL;
    let current = reconcileToday(readToday(day) || newTodayState(day, goal), review.current, day);
    // An update of the word list may have dropped a word queued earlier today.
    if (current.items.some(it => !lexicon.current.rows.get(it.id)?.[6])) {
      current = { ...current, items: current.items.filter((it, index) => index < current.pos || lexicon.current.rows.get(it.id)?.[6]) };
    }
    const plan = planToday(current, review.current.settings, day);
    if (plan.needed > 0) current = (await extendQueue(current, plan.needed)) || current;
    await ensureDetails(current.items.slice(current.pos));
    // Another device's work arrived while the word files were loading: plan again with it. Only once: should the two
    // ever disagree about a word, the page must still open.
    const landed = reconcileToday(current, review.current, day);
    if (landed !== current && !replanned) return startRef.current(day, true);
    current = landed;
    // Little due and the new-word limit used up: today is complete at what there is to do.
    const short = plan.settled ? (plan.short ? plan.goal : 0) : shortDayGoal(current, goal);
    current = { ...current, goal: short || goal, short: !!short };
    if (!answerNow.current) current = meetInTime(current);
    persistState(current);
    // Planning the day again (another device's work arrived, settings closed) must not take away an explanation being
    // read. A right answer not yet rated stays only while its card is still the next one.
    const open = answerNow.current;
    const stays = open && (open.saved || (day === open.day && sameCard(open.item, currentItem(current))));
    if (open && !stays) setAnswer(null);
    setPhase(stays || currentItem(current) ? 'session' : 'done');
  }, [ensureDetails, extendQueue, persistState, setAnswer]);

  const openSession = useCallback(() => tryLoading(() => startSession()), [startSession, tryLoading]);

  const beginPlacement = useCallback(() => tryLoading(async () => {
    const ids = pickPlacement({ pool: lexicon.current.pool, review: review.current, seed: today });
    await loadLevelDetails(['A2']).then(loaded => setDetails(prev => ({ ...prev, ...loaded })));
    setPlacement({ ids, index: 0, known: 0, missed: [] });
    setRevealed(false);
    setAnswer(null);
    setPhase(ids.length ? 'placement' : 'done');
  }), [setAnswer, today, tryLoading]);

  // Loads once; startSession changes with the day, which must not reload the lexicon.
  const startRef = useRef(startSession);
  startRef.current = startSession;
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await migrateLessonProgress();
        lexicon.current = await loadLexicon();
        review.current = decodeReview(readStoredReview());
        if (!alive) return;
        if (!review.current.settings.level) setPhase('level');
        else await startRef.current();
      } catch (e) {
        console.error(e);
        if (alive) { setError(LOAD_ERROR); setPhase('error'); }
      }
    })();
    return () => { alive = false; };
  }, []);

  // Today's date, read again; when midnight has passed since the page opened, `today` moves on with it.
  const freshDay = useCallback(() => {
    const day = dayNumber();
    if (day !== today) setToday(day);
    return day;
  }, [today]);

  // Another device's work arrives a moment after this page has already started.
  const live = useRef({});
  live.current = { phase, state };
  useEffect(() => {
    const onCloudUpdate = event => {
      if (event.detail?.key || !lexicon.current) return;
      review.current = mergeReview(review.current, decodeReview(readStoredReview()));
      setVersion(v => v + 1);
      const { phase: now, state: shown } = live.current;
      const changed = shown && reconcileToday(shown, review.current, today) !== shown;
      if ((now === 'level' && review.current.settings.level) || (['session', 'done'].includes(now) && changed)) startSession();
    };
    window.addEventListener('learning-progress-updated', onCloudUpdate);
    return () => window.removeEventListener('learning-progress-updated', onCloudUpdate);
  }, [startSession, today]);

  const item = answer ? answer.item : state ? currentItem(state) : null;

  // The options of a question, worked out once: they are the same all day, one place further on at each second look.
  const optionsFor = asked => {
    const key = `${state.day}:${asked.id}`;
    if (!questions.current.has(key)) {
      const { rows, familyOf } = lexicon.current;
      const level = rows.get(asked.id)[3];
      if (!pools.current.has(level)) pools.current.set(level, buildQuizPool([...rows.values()], details, level, familyOf));
      questions.current.set(key, quizOptions(pools.current.get(level), asked.id, {
        day: state.day, box: boxOf(asked, review.current.words[asked.id]), confused: confusedWith(readJSON(CONFUSIONS_KEY, null), asked.id, state.day)
      }).map(option => option.id));
    }
    return turnOptions(questions.current.get(key), asked.repeat);
  };

  // Writes one rating: the word's record, today's count and the queue. Returns the queue that follows, or null past
  // midnight. A second look changes no record.
  const saveRating = useCallback((item, rating, articleWrong) => {
    const day = freshDay();
    const before = review.current.words[item.id];
    const rated = () => {
      const record = rateQueueItem(item, before, rating, { today: day });
      return articleWrong ? markArticleWrong(record) : record;
    };
    if (day !== state.day) {
      // Past midnight: the rating counts for the new day, whose queue is built afresh (yesterday's stays as it was).
      if (!item.repeat) {
        review.current.words[item.id] = rated();
        if (item.kind !== 'weekly') review.current.settings = withDayDone(review.current.settings, day, doneToday(review.current.settings, day) + 1, Date.now());
        persistReview();
      }
      return null;
    }
    const next = advanceToday(state, rating, { ...RETRIES, box: boxOf(item, before) });
    if (!item.repeat) {
      if (item.kind === 'due' && before) writeJSON(STATS_KEY, tallyOutcome(readJSON(STATS_KEY, null), before.b, rating, day));
      review.current.words[item.id] = rated();
      if (next.done !== state.done) review.current.settings = withDayDone(review.current.settings, day, next.done, Date.now(), state.short ? state.goal : 0);
      persistReview();
    }
    persistState(next);
    return next;
  }, [freshDay, persistReview, persistState, state]);

  // Midnight passed while the page was open. Yesterday's card is taken away first: its queue may be at its end, and
  // while today's words load it must not be there to be answered again.
  const startNewDay = useCallback(async () => {
    setPhase('loading');
    setAnswer(null);
    await tryLoading(() => startSession(dayNumber()));
  }, [setAnswer, startSession, tryLoading]);

  // On to the next card; `next` is the queue after this one, null when a new day has begun.
  const goOn = useCallback(async next => {
    window.scrollTo(0, 0); // the explanation had scrolled the page down
    if (!next || next.day !== freshDay()) { await startNewDay(); return; }
    if (!currentItem(next)) setPhase('done');
    setAnswer(null);
  }, [freshDay, setAnswer, startNewDay]);

  const choose = useCallback(picked => {
    if (!item || answerNow.current || needsIntro(item)) return;
    const correct = picked === item.id;
    const [, article, word] = lexicon.current.rows.get(item.id);
    setAnswer({ item, picked, correct, saved: !correct, articleNoted: false, at: Date.now(), day: state.day, place: placeOf(state, item), options: optionsFor(item) });
    // Only a right answer makes a sound: not knowing a word here is information, not a failure.
    answerCue(correct, `${article ? `${article} ` : ''}${word}`, { silent: !correct });
    if (correct) return;
    writeJSON(CONFUSIONS_KEY, noteConfusion(readJSON(CONFUSIONS_KEY, null), item.id, picked));
    saveRating(item, RATINGS.DONT_KNOW);
  }, [item, details, saveRating, setAnswer, state]);

  // 會了 or 其實是猜的, after a right answer.
  const rate = useCallback(async rating => {
    const open = answerNow.current;
    if (!open?.correct || open.saved) return;
    answerNow.current = { ...open, saved: true }; // a double tap counts once
    await goOn(saveRating(open.item, rating, open.articleNoted));
  }, [goOn, saveRating]);

  const meetWord = useCallback(async () => {
    window.scrollTo(0, 0);
    if (freshDay() !== state.day) { await startNewDay(); return; }
    persistState(introduceToday(state));
  }, [freshDay, persistState, startNewDay, state]);

  // Before the rating a wrong article is only remembered: a record made now would hide that the word is new.
  const noteArticle = useCallback(() => {
    const open = answerNow.current;
    if (!open || open.articleNoted) return;
    if (open.saved || open.item.repeat) {
      review.current.words[open.item.id] = markArticleWrong(review.current.words[open.item.id] || emptyRecord());
      persistReview();
    }
    setAnswer({ ...open, articleNoted: true });
  }, [persistReview, setAnswer]);

  const answerPlacement = useCallback(known => {
    setRevealed(false);
    setPlacement(prev => {
      const id = prev.ids[prev.index];
      const next = { ...prev, index: prev.index + 1, known: prev.known + (known ? 1 : 0), missed: known ? prev.missed : [...prev.missed, id] };
      if (next.index >= next.ids.length) setPhase('placement-result');
      return next;
    });
  }, []);

  const finishPlacement = useCallback(async markKnown => {
    for (const id of placement.missed) {
      if (!review.current.words[id]) review.current.words[id] = rateWord(id, undefined, RATINGS.DONT_KNOW, { today });
    }
    review.current.settings = {
      ...(markKnown ? withBaseline(review.current.settings, today, Date.now()) : { ...review.current.settings, placedAt: today, t: Date.now() })
    };
    persistReview();
    await openSession();
  }, [openSession, persistReview, placement.missed, today]);

  const moreWords = useCallback(async () => {
    if (freshDay() !== state.day) { await startNewDay(); return; }
    await tryLoading(async () => {
      const extended = await extendQueue(state, EXTRA_BATCH, { extra: true });
      if (!extended) { setPhase('empty'); return; }
      persistState(meetInTime(extended));
      setPhase('session');
    });
  }, [extendQueue, freshDay, persistState, startNewDay, state, tryLoading]);

  const startWeekly = useCallback(async () => {
    if (freshDay() !== state.day) { await startNewDay(); return; }
    const exclude = new Set(state.items.map(it => it.id));
    const items = pickWeeklyCheck({ pool: lexicon.current.pool, review: review.current, today, exclude });
    await tryLoading(async () => {
      await ensureDetails(items);
      updateSettings({ weeklyDone: today }); // only once its words are here, or a failed start would use up the week's check
      if (!items.length) return;
      persistState({ ...state, items: [...state.items, ...items] });
      setPhase('session');
    });
  }, [ensureDetails, freshDay, persistState, startNewDay, state, today, tryLoading, updateSettings]);

  useRatingKeys({
    enabled: phase === 'session' && !!answer?.correct && !answer.item.repeat, revealed: true, onRate: rate, buttons: CONFIRM_BUTTONS,
    ready: () => Date.now() - (answerNow.current?.at ?? 0) >= KEY_PAUSE
  });

  const settings = review.current.settings;
  const gear = <button type="button" className="calm-icon" aria-label="設定" onClick={() => setPhase('settings')}><Settings size={21} /></button>;

  if (phase === 'loading') return <PageFrame left={<BackHome />}><p className="calm-loading">準備今天的字…</p></PageFrame>;
  if (phase === 'error') return <PageFrame left={<BackHome />}><Notice title="暫時打不開" body={error} /></PageFrame>;

  if (phase === 'settings') {
    return (
      <ReviewSettings
        key={version} review={review.current} onSave={updateSettings} onClose={openSession} onRetest={beginPlacement}
        onUndoBaseline={() => { review.current.settings = withoutBaseline(review.current.settings, Date.now()); persistReview(); }}
      />
    );
  }

  if (phase === 'level') {
    return (
      <PageFrame left={<BackHome />}>
        <Notice title="你現在大約在哪個程度？" body="新字會主要從這個程度挑選，之後隨時可以改。">
          <ChoiceGrid value={settings.level} options={LEVEL_CHOICES} onChange={level => updateSettings({ level })} />
          {settings.level && (
            <button type="button" className="calm-primary" onClick={() => (LEVELS.indexOf(settings.level) >= 2 ? setPhase('placement-offer') : openSession())}>下一步</button>
          )}
        </Notice>
      </PageFrame>
    );
  }

  if (phase === 'placement-offer') {
    return (
      <PageFrame left={<BackHome />}>
        <Notice title="要先檢測 A2 的字嗎？" body="約 40 個字，只要判斷認不認識。大多認識的話，A1 和 A2 就只會偶爾抽考。">
          <button type="button" className="calm-primary" onClick={beginPlacement}>開始檢測</button>
          <button type="button" className="calm-secondary" onClick={openSession}>先跳過</button>
        </Notice>
      </PageFrame>
    );
  }

  if (phase === 'placement') {
    const id = placement.ids[placement.index];
    const row = lexicon.current.rows.get(id);
    return (
      <PageFrame left={<BackHome />} center={`${placement.index + 1} / ${placement.ids.length}`}>
        <div className="calm-session">
          <WordCard row={row} detail={details[id]} revealed={revealed} onReveal={() => setRevealed(true)} speak={speak} />
          <div className="calm-actions calm-actions-two">
            <button type="button" className="calm-rate" data-tone="miss" onClick={() => answerPlacement(false)}>不認識</button>
            <button type="button" className="calm-rate" data-tone="know" onClick={() => answerPlacement(true)}>認識</button>
          </div>
        </div>
      </PageFrame>
    );
  }

  if (phase === 'placement-result') {
    const passed = placementPassed(placement.known, placement.ids.length);
    return (
      <PageFrame left={<BackHome />}>
        <Notice
          title={`認識 ${placement.known} / ${placement.ids.length} 個字`}
          body={passed ? '基礎很穩。要把 A1 和 A2 標記為學會嗎？之後只會偶爾抽考，也可以在設定裡取消。' : '不認識的字已經放進複習，會從這些字開始。'}
        >
          {passed && <button type="button" className="calm-primary" onClick={() => finishPlacement(true)}>標記為學會</button>}
          <button type="button" className={passed ? 'calm-secondary' : 'calm-primary'} onClick={() => finishPlacement(false)}>{passed ? '先不要' : '開始複習'}</button>
        </Notice>
      </PageFrame>
    );
  }

  if (phase === 'empty') {
    return <PageFrame left={<BackHome />} center={<LanguageSwitch current="de" />} right={gear}><Notice title="今天沒有更多字了" body="到期的字和新字都做完了。"><a className="calm-primary" href="/">回首頁</a></Notice></PageFrame>;
  }

  if (phase === 'done') {
    const reached = state && state.done >= state.goal;
    const weekly = weeklyCheckDue(settings, today);
    // Words the learner added (from a mind map) that are still waiting for a new-word place.
    const waiting = Object.values(review.current.words).filter(isWaiting).length;
    const check = weeklyResult(state);
    const missed = check ? check.answered - check.right : 0;
    return (
      <PageFrame left={<BackHome />} center={<LanguageSwitch current="de" />} right={gear}>
        <Notice
          title={reached ? '今天完成了' : '先到這裡'}
          body={`今天已經複習 ${state?.done || 0} 個字${!reached ? '。' : state.short ? '，今天要做的都做完了。' : `，達成 ${state.goal} 字目標。`}${waiting ? `還有 ${waiting} 個你加入的字在排隊，每天會照新字上限出現，想先學就再做幾個。` : ''}${check ? `每週抽考 ${check.answered} 個字，${missed ? `答對 ${check.right} 個，答錯的已放回複習。` : '全部答對。'}` : ''}`}
        >
          <button type="button" className="calm-primary" onClick={moreWords}>再做 {EXTRA_BATCH} 個</button>
          {weekly && <button type="button" className="calm-secondary" onClick={startWeekly}>每週抽考舊字</button>}
          <a className="calm-link" href="/">回首頁</a>
        </Notice>
      </PageFrame>
    );
  }

  const row = lexicon.current.rows.get(item.id);
  const place = answer?.place || placeOf(state, item);
  return (
    <PageFrame left={<BackHome />} center={place.label} right={gear}>
      <div className="calm-progress" aria-hidden="true"><span style={{ transform: `scaleX(${place.part})` }} /></div>
      <div className="calm-session">
        {!answer && needsIntro(item) ? (
          <IntroCard key={`${item.id}-${state.pos}`} row={row} detail={details[item.id]} speak={speak} families={lexicon.current.families} onNext={meetWord} />
        ) : (
          <QuizCard
            key={`${item.id}-${Number(item.repeat || 0)}`} id={item.id} options={answer?.options || optionsFor(item)} picked={answer?.picked || null}
            rows={lexicon.current.rows} details={details} families={lexicon.current.families} speak={speak} articleNoted={!!answer?.articleNoted}
            misses={isLeech(review.current.words[item.id]) ? review.current.words[item.id].me : 0}
            again={!!item.repeat} onChoose={choose} onRate={rate} onNext={() => (answer?.correct ? rate(RATINGS.KNOW) : goOn(state))} onNoteArticle={noteArticle}
          />
        )}
      </div>
    </PageFrame>
  );
}
