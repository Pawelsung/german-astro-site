import React, { useEffect, useRef, useState } from 'react';
import { ROUND_EVENT, ROUND_PROGRESS_EVENT, playAnswerSound, roundProgress } from '../lib/answerFeedback';
import { getActivity } from '../lib/dailyActivity.mjs';
import { readTodayReview } from '../lib/todayReview';
import { roundVerdict as verdict } from '../lib/lessonRound.mjs';

// Delay so the explanation of the tenth answer can be seen before the summary covers it.
const OPEN_DELAY_MS = 1200;

function ScoreRing({ correct, total }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="round-ring">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={radius} className="round-ring-track" />
        <circle cx="50" cy="50" r={radius} className="round-ring-value" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - correct / total)} />
      </svg>
      <div className="round-ring-label"><strong>{correct}</strong><span>/ {total}</span></div>
    </div>
  );
}

export default function RoundSummary() {
  const [progress, setProgress] = useState(() => roundProgress());
  const [summary, setSummary] = useState(null);
  const [activity, setActivity] = useState(null);
  const [today, setToday] = useState(null);
  const primary = useRef(null);
  const modal = useRef(null);

  useEffect(() => {
    let timer = null;
    const onProgress = (event) => setProgress(event.detail);
    const onComplete = (event) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        setSummary(event.detail);
        setActivity(getActivity());
        setToday(readTodayReview());
        if (event.detail.correct / event.detail.total >= 0.8) {
          playAnswerSound(true);
          setTimeout(() => playAnswerSound(true), 160);
        }
      }, OPEN_DELAY_MS);
    };
    window.addEventListener(ROUND_PROGRESS_EVENT, onProgress);
    window.addEventListener(ROUND_EVENT, onComplete);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(ROUND_PROGRESS_EVENT, onProgress);
      window.removeEventListener(ROUND_EVENT, onComplete);
    };
  }, []);

  useEffect(() => {
    if (!summary) return undefined;
    const returnTo = document.activeElement;
    primary.current?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') { setSummary(null); return; }
      if (event.key !== 'Tab') return;
      const items = [...(modal.current?.querySelectorAll('button, a[href]') || [])];
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (returnTo instanceof HTMLElement && returnTo.isConnected) returnTo.focus();
    };
  }, [summary]);

  function openConcept() {
    setSummary(null);
    document.getElementById('lesson-concept')?.showModal();
  }

  return (
    <>
      <span className="round-pill" title="每 10 題為一輪，做完會顯示結算；重新整理會重新開始一輪" aria-label={`本輪進度 ${progress.answered} / ${progress.size}`}>
        <span>本輪</span>
        <span className="round-pill-bar"><span style={{ transform: `scaleX(${progress.answered / progress.size})` }} /></span>
        <span>{progress.answered}/{progress.size}</span>
      </span>

      {summary && (
        <div className="round-overlay" data-round-summary onClick={(event) => { if (event.target === event.currentTarget) setSummary(null); }}>
          <section ref={modal} className="round-modal" role="dialog" aria-modal="true" aria-labelledby="round-title">
            <h2 id="round-title" className="round-title">第 {summary.round} 輪完成：{verdict(summary.correct, summary.total)}</h2>
            <div className="round-score">
              <ScoreRing correct={summary.correct} total={summary.total} />
              {activity && (
                <ul className="round-stats">
                  <li><strong>{Math.round((summary.correct / summary.total) * 100)}%</strong> 本輪正確率</li>
                  {today && <li><strong>{today.done} / {today.goal}</strong> 今日複習</li>}
                  <li><strong>{activity.todayAnswered}</strong> 今天共作答</li>
                  <li><strong>{activity.streak || 1}</strong> 天連續學習</li>
                </ul>
              )}
            </div>
            {summary.mistakes.length > 0 && (
              <div className="round-mistakes">
                <p>這幾題再看一次：</p>
                <ul>
                  {summary.mistakes.map((label, index) => <li key={`${label}-${index}`} lang="de">{label}</li>)}
                </ul>
              </div>
            )}
            <div className="round-actions">
              <button ref={primary} type="button" className="round-primary" onClick={() => setSummary(null)}>再來一輪</button>
              {document.getElementById('lesson-concept') && <button type="button" className="round-secondary" onClick={openConcept}>看重點卡</button>}
              {today && !today.reached && <a className="round-secondary" href="/review/">去完成今日複習</a>}
              <a className="round-secondary" href="/">回首頁</a>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
