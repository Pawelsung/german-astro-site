import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Settings } from 'lucide-react';
import { useGermanSpeech } from '../hooks/useGermanSpeech';
import { answerCue, ignorePracticeKey } from '../lib/answerFeedback';
import { genderKey } from '../lib/grammarColors.mjs';
import { readJSON, writeJSON } from '../lib/progressStorage';
import { RATINGS, DEFAULT_DAILY_GOAL, dayNumber, decodeReview, emptyRecord, isLeech, isWaiting, markArticleWrong, mergeReview, rateWord } from '../lib/reviewStore.mjs';
import {
  DEFAULT_NEW_PER_DAY, EXTRA_BATCH, LEVELS, TODAY_KEY, advanceToday, buildDailyQueue, currentItem, doneToday, newTodayState, newWordsToday,
  pickPlacement, pickWeeklyCheck, placementPassed, planToday, rateQueueItem, reconcileToday, shortDayGoal, weeklyCheckDue, withBaseline, withDayDone,
  withoutBaseline
} from '../lib/reviewQueue.mjs';
import { STATS_KEY, tallyOutcome } from '../lib/reviewStats.mjs';
import { loadLevelDetails, loadLexicon, migrateLessonProgress, readStoredReview, saveReview } from '../lib/reviewBridge.js';
import { BackHome, ChoiceGrid, Notice, PageFrame } from './review/ReviewParts.jsx';
import ReviewSettings, { LEVEL_CHOICES } from './review/ReviewSettings.jsx';
import WordCard from './review/WordCard.jsx';

const RATING_BUTTONS = [
  { rating: RATINGS.DONT_KNOW, label: '不會', tone: 'miss' },
  { rating: RATINGS.UNSURE, label: '有點印象', tone: 'unsure' },
  { rating: RATINGS.KNOW, label: '會了', tone: 'know' }
];

const readToday = today => {
  const stored = readJSON(TODAY_KEY, null);
  return stored?.day === today && Array.isArray(stored.items) ? stored : null;
};

export default function ReviewApp() {
  const [phase, setPhase] = useState('loading');
  const [error, setError] = useState('');
  const [state, setState] = useState(null);
  const [details, setDetails] = useState({});
  const [revealed, setRevealed] = useState(false);
  const [articleNoted, setArticleNoted] = useState(false);
  const [placement, setPlacement] = useState({ ids: [], index: 0, known: 0, missed: [] });
  const [version, setVersion] = useState(0);
  const lexicon = useRef(null);
  const review = useRef(decodeReview(null));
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

  const ensureDetails = useCallback(async items => {
    const levels = [...new Set(items.map(it => lexicon.current.rows.get(it.id)?.[3]).filter(Boolean))];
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

  // Always builds the queue for the real current date (also used as a click handler, so anything but a number is ignored).
  const startSession = useCallback(async (day) => {
    day = typeof day === 'number' ? day : dayNumber();
    setToday(day);
    const goal = review.current.settings.dailyGoal || DEFAULT_DAILY_GOAL;
    let current = reconcileToday(readToday(day) || newTodayState(day, goal), review.current, day);
    const plan = planToday(current, review.current.settings, day);
    if (plan.needed > 0) current = (await extendQueue(current, plan.needed)) || current;
    else await ensureDetails(current.items.slice(current.pos));
    // Little due and the new-word limit used up: today is complete at what there is to do.
    const short = plan.settled ? (plan.short ? plan.goal : 0) : shortDayGoal(current, goal);
    current = { ...current, goal: short || goal, short: !!short };
    persistState(current);
    setRevealed(false);
    setArticleNoted(false);
    setPhase(currentItem(current) ? 'session' : 'done');
  }, [ensureDetails, extendQueue, persistState]);

  const beginPlacement = useCallback(async () => {
    const ids = pickPlacement({ pool: lexicon.current.pool, review: review.current, seed: today });
    await loadLevelDetails(['A2']).then(loaded => setDetails(prev => ({ ...prev, ...loaded })));
    setPlacement({ ids, index: 0, known: 0, missed: [] });
    setRevealed(false);
    setPhase(ids.length ? 'placement' : 'done');
  }, [today]);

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
        if (alive) { setError('字庫載入失敗，請確認網路後重新整理。'); setPhase('error'); }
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

  const item = state ? currentItem(state) : null;

  const rate = useCallback(async rating => {
    if (!item || !revealed) return;
    const day = freshDay();
    const [, article, word] = lexicon.current.rows.get(item.id);
    // Only 會了 makes a sound: not knowing a word here is information, not a failure.
    const cue = () => answerCue(rating !== RATINGS.DONT_KNOW, `${article ? `${article} ` : ''}${word}`, { silent: rating !== RATINGS.KNOW });
    if (day !== state.day) {
      // Past midnight: the rating counts for the new day, whose queue is built afresh (yesterday's stays as it was).
      if (!item.repeat) {
        review.current.words[item.id] = rateQueueItem(item, review.current.words[item.id], rating, { today: day });
        if (item.kind !== 'weekly') review.current.settings = withDayDone(review.current.settings, day, doneToday(review.current.settings, day) + 1, Date.now());
        persistReview();
      }
      cue();
      await startSession(day);
      return;
    }
    const next = advanceToday(state, rating);
    if (!item.repeat) {
      const before = review.current.words[item.id];
      if (item.kind === 'due' && before) writeJSON(STATS_KEY, tallyOutcome(readJSON(STATS_KEY, null), before.b, rating, day));
      review.current.words[item.id] = rateQueueItem(item, before, rating, { today: day });
      if (next.done !== state.done) review.current.settings = withDayDone(review.current.settings, day, next.done, Date.now(), state.short ? state.goal : 0);
      persistReview();
    }
    cue();
    persistState(next);
    setRevealed(false);
    setArticleNoted(false);
    if (!currentItem(next)) setPhase('done');
  }, [freshDay, item, persistReview, persistState, revealed, startSession, state]);

  const noteArticle = useCallback(() => {
    if (!item || articleNoted) return;
    review.current.words[item.id] = markArticleWrong(review.current.words[item.id] || emptyRecord());
    persistReview();
    setArticleNoted(true);
  }, [articleNoted, item, persistReview]);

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
    await startSession();
  }, [persistReview, placement.missed, startSession, today]);

  const moreWords = useCallback(async () => {
    const day = freshDay();
    if (day !== state.day) { await startSession(day); return; }
    const extended = await extendQueue(state, EXTRA_BATCH, { extra: true });
    if (!extended) { setPhase('empty'); return; }
    persistState(extended);
    setRevealed(false);
    setPhase('session');
  }, [extendQueue, freshDay, persistState, startSession, state]);

  const startWeekly = useCallback(async () => {
    const exclude = new Set(state.items.map(it => it.id));
    const items = pickWeeklyCheck({ pool: lexicon.current.pool, review: review.current, today, exclude });
    updateSettings({ weeklyDone: today });
    if (!items.length) return;
    await ensureDetails(items);
    persistState({ ...state, items: [...state.items, ...items] });
    setRevealed(false);
    setPhase('session');
  }, [ensureDetails, persistState, state, today, updateSettings]);

  useEffect(() => {
    if (phase !== 'session') return undefined;
    const onKey = event => {
      if (ignorePracticeKey(event)) return;
      if (!revealed && event.key === ' ') { event.preventDefault(); setRevealed(true); return; }
      const button = RATING_BUTTONS[Number(event.key) - 1];
      if (revealed && button) rate(button.rating);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, rate, revealed]);

  const settings = review.current.settings;
  const gear = <button type="button" className="calm-icon" aria-label="設定" onClick={() => setPhase('settings')}><Settings size={21} /></button>;

  if (phase === 'loading') return <PageFrame left={<BackHome />}><p className="calm-loading">準備今天的字…</p></PageFrame>;
  if (phase === 'error') return <PageFrame left={<BackHome />}><Notice title="暫時打不開" body={error} /></PageFrame>;

  if (phase === 'settings') {
    return (
      <ReviewSettings
        key={version} review={review.current} onSave={updateSettings} onClose={startSession} onRetest={beginPlacement}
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
            <button type="button" className="calm-primary" onClick={() => (LEVELS.indexOf(settings.level) >= 2 ? setPhase('placement-offer') : startSession())}>下一步</button>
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
          <button type="button" className="calm-secondary" onClick={startSession}>先跳過</button>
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
    return <PageFrame left={<BackHome />} right={gear}><Notice title="今天沒有更多字了" body="到期的字和新字都做完了。"><a className="calm-primary" href="/">回首頁</a></Notice></PageFrame>;
  }

  if (phase === 'done') {
    const reached = state && state.done >= state.goal;
    const weekly = weeklyCheckDue(settings, today);
    // Words the learner added (from a mind map) that are still waiting for a new-word place.
    const waiting = Object.values(review.current.words).filter(isWaiting).length;
    return (
      <PageFrame left={<BackHome />} right={gear}>
        <Notice
          title={reached ? '今天完成了' : '先到這裡'}
          body={`今天已經複習 ${state?.done || 0} 個字${!reached ? '。' : state.short ? '，今天要做的都做完了。' : `，達成 ${state.goal} 字目標。`}${waiting ? `還有 ${waiting} 個你加入的字在排隊，每天會照新字上限出現，想先學就再做幾個。` : ''}`}
        >
          <button type="button" className="calm-primary" onClick={moreWords}>再做 {EXTRA_BATCH} 個</button>
          {weekly && <button type="button" className="calm-secondary" onClick={startWeekly}>每週抽考舊字</button>}
          <a className="calm-link" href="/">回首頁</a>
        </Notice>
      </PageFrame>
    );
  }

  const row = lexicon.current.rows.get(item.id);
  const total = Math.max(state.goal, state.done + state.items.slice(state.pos).filter(it => !it.repeat && it.kind !== 'weekly').length);
  return (
    <PageFrame left={<BackHome />} center={item.kind === 'weekly' ? '每週抽考' : `${Math.min(state.done + 1, total)} / ${total}`} right={gear}>
      <div className="calm-progress" aria-hidden="true"><span style={{ transform: `scaleX(${Math.min(1, state.done / total)})` }} /></div>
      <div className="calm-session">
        <WordCard key={`${item.id}-${state.pos}`} row={row} detail={details[item.id]} revealed={revealed} onReveal={() => setRevealed(true)} speak={speak} misses={isLeech(review.current.words[item.id]) ? review.current.words[item.id].me : 0} />
        {revealed ? (
          <div className="calm-answer-actions fx-enter">
            {row[1] && genderKey(row[1]) && (
              <button type="button" className="calm-link" disabled={articleNoted} onClick={noteArticle}>{articleNoted ? '已記下冠詞' : '冠詞沒想對'}</button>
            )}
            <div className="calm-actions">
              {RATING_BUTTONS.map((button, index) => (
                <button key={button.rating} type="button" className="calm-rate" data-tone={button.tone} onClick={() => rate(button.rating)}>
                  {button.label}<kbd className="kbd-hint">{index + 1}</kbd>
                </button>
              ))}
            </div>
          </div>
        ) : <div className="calm-actions-spacer" />}
      </div>
    </PageFrame>
  );
}
