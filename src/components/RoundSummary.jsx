import React, { useEffect, useState } from 'react';
import { ROUND_PROGRESS_EVENT, roundProgress, useRevealOnShow } from '../lib/answerFeedback';
import { getActivity } from '../lib/dailyActivity.mjs';
import { readTodayReview } from '../lib/todayReview';
import { roundVerdict } from '../lib/lessonRound.mjs';
import { openConcept } from './lesson/LessonMenu.jsx';

// Lesson 1 runs on without a start page, so the header shows how far the current round of ten has come.
export function RoundPill() {
  const [progress, setProgress] = useState(() => roundProgress());
  useEffect(() => {
    const onProgress = (event) => setProgress(event.detail);
    window.addEventListener(ROUND_PROGRESS_EVENT, onProgress);
    return () => window.removeEventListener(ROUND_PROGRESS_EVENT, onProgress);
  }, []);

  return (
    <span className="round-pill" title="每 10 題為一輪，做完會顯示結算；重新整理會重新開始一輪" aria-label={`本輪進度 ${progress.answered} / ${progress.size}`}>
      <span>本輪</span>
      <span className="round-pill-bar"><span style={{ transform: `scaleX(${progress.answered / progress.size})` }} /></span>
      <span>{progress.answered}/{progress.size}</span>
    </span>
  );
}

// Same page as the result of lessons 2–9 (LessonApp); data-round-summary keeps the practice keys off while it is shown.
// `missed` is how many words of this round can be practised again right away.
export function RoundResult({ summary, onAgain, missed = 0, onRetry }) {
  const [activity] = useState(() => getActivity());
  const [today] = useState(() => readTodayReview());
  const actionRef = useRevealOnShow(summary);
  // A word missed twice in the round is listed once.
  const mistakes = [...new Set(summary.mistakes)];

  return <section className="lf-start fx-enter" data-round-summary>
    <p className="lf-kicker">這一輪完成</p>
    <h1>{roundVerdict(summary.correct, summary.total)}</h1>
    <p className="lf-score"><strong>{summary.correct}</strong> / {summary.total}</p>
    {today && <p className="lf-today">今日複習 <strong>{today.done} / {today.goal}</strong> 個字{today.reached ? '，今天的目標完成了' : ''}</p>}
    {activity && <p className="lf-today-sub">今天共作答 {activity.todayAnswered} 題 · 連續 {activity.streak || 1} 天</p>}
    <button ref={actionRef} type="button" className="calm-primary" onClick={onAgain}>再來一輪</button>
    {missed > 0 && <button type="button" className="calm-secondary" onClick={onRetry}>重練這幾個字</button>}
    <div className="lf-links">
      <button type="button" className="calm-link" onClick={openConcept}>看 1 分鐘重點</button>
      {today && !today.reached && <a className="calm-link" href="/review/">去完成今日複習</a>}
      <a className="calm-link" href="/">回首頁</a>
    </div>
    {mistakes.length > 0 && <div className="lf-mistakes">
      <p>這幾題再看一次：</p>
      <ul>{mistakes.map(label => <li key={label} lang="de">{label}</li>)}</ul>
    </div>}
  </section>;
}
