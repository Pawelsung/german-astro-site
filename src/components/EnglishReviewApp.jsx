import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BackHome, Notice, PageFrame, RatingButtons, useRatingKeys } from './review/ReviewParts.jsx';
import SavedCard from './review/SavedCard.jsx';
import SavingSteps from './review/SavingSteps.jsx';
import LanguageSwitch from './LanguageSwitch.jsx';
import { useCardsNotice } from '../hooks/useCardsNotice';
import { useEnglishCards } from '../hooks/useEnglishCards';
import { useEnglishSpeech } from '../hooks/useEnglishSpeech';
import { playAnswerSound } from '../lib/answerFeedback';
import { readEnglishReview, readEnglishToday, saveEnglishReview, saveEnglishToday } from '../lib/englishReview';
import { EXTRA_BATCH, currentItem } from '../lib/reviewQueue.mjs';
import { RATINGS, dayNumber, mergeReview } from '../lib/reviewStore.mjs';
import { ALL_KINDS, KIND_LABELS, kindIn, ofKind } from '../lib/savedCards.mjs';
import { canExtend, daysUntilNext, extendToday, nextDueText, planToday, rateCurrent, remaining, todaySnapshot } from '../lib/savedReview.mjs';

const HOME = '/en/';

// The English side's daily review: the cards saved from videos. Its answers go to its own record only
// (englishReview.js), so they never count towards the German goal, streak or activity.
export default function EnglishReviewApp() {
  const saved = useEnglishCards();
  const notice = useCardsNotice(saved);
  if (saved.status === 'loading') {
    return <PageFrame left={<BackHome href={HOME} />}><p className="calm-loading">讀取收藏中…</p></PageFrame>;
  }
  if (notice) {
    const { title, body, button, failed, action } = notice;
    return (
      <PageFrame left={<BackHome href={HOME} />} center={<LanguageSwitch current="en" />}>
        <Notice title={title} body={body}>
          <SavingSteps {...notice} />
          <button type="button" className="calm-primary" disabled={button.disabled} onClick={button.onClick}>{button.label}</button>
          {failed && <p role="alert" className="lf-field-error">{failed}</p>}
          {action === 'open' ? <a className="calm-link" href={HOME}>回首頁</a> : <a className="calm-link" href="/">回德文首頁</a>}
        </Notice>
      </PageFrame>
    );
  }
  return <Session cards={saved.cards} />;
}

// `cards` is replaced while the page is open: first this device's copy, a moment later what LangLoop has now.
function Session({ cards }) {
  const kind = kindIn(cards, new URLSearchParams(window.location.search).get('kind'));
  const pool = ofKind(cards, kind);
  const review = useRef(null);
  review.current ||= readEnglishReview();
  const plan = useCallback(stored => planToday({ cards, kind, review: review.current, stored, today: dayNumber() }), [cards, kind]);
  const [state, setState] = useState(() => plan(readEnglishToday()));
  const [revealed, setRevealed] = useState(false);
  const { speak, stop, speechMessage } = useEnglishSpeech();
  const item = currentItem(state);
  useEffect(() => stop, [item?.id, state.pos, stop]);
  // The queue is only saved with the first rating; until then the one on screen is today's.
  const replan = () => { const stored = readEnglishToday(); return plan(stored?.day === dayNumber() ? stored : state); };

  // A new list: the queue keeps its order, so the card on screen only changes if it was deleted in LangLoop.
  const [planned, setPlanned] = useState(cards);
  if (planned !== cards) {
    const next = plan(state);
    setPlanned(cards);
    setState(next);
    if (currentItem(next)?.id !== item?.id) setRevealed(false);
  }

  const show = useCallback(next => {
    saveEnglishToday(next);
    setState(next);
    setRevealed(false);
    window.scrollTo(0, 0); // a revealed card can be longer than the screen
  }, []);
  const reveal = useCallback(() => setRevealed(true), []);

  // Another device (a sync just finished) or another tab may have rated these cards, or a new day begun. The card on
  // screen stays, turned over or not, unless it is no longer up next.
  useEffect(() => {
    const refresh = makePlan => {
      review.current = mergeReview(review.current, readEnglishReview());
      const next = makePlan();
      saveEnglishToday(next);
      setState(next);
      if (currentItem(next)?.id !== item?.id) setRevealed(false);
    };
    const onShow = () => { if (document.visibilityState === 'visible') refresh(replan); };
    const onSync = event => { if (!event.detail?.key) refresh(() => plan(state)); }; // a key means one record saved on this page
    document.addEventListener('visibilitychange', onShow);
    window.addEventListener('learning-progress-updated', onSync);
    return () => {
      document.removeEventListener('visibilitychange', onShow);
      window.removeEventListener('learning-progress-updated', onSync);
    };
  });

  const rate = rating => {
    if (!item || !revealed) return;
    const result = rateCurrent({ state, review: review.current, rating, today: dayNumber() });
    if (result.review !== review.current) review.current = saveEnglishReview(result.review);
    // Only 會了 makes a sound, as in the German review. Not answerCue: that also records German activity.
    if (rating === RATINGS.KNOW) playAnswerSound(true);
    show(result.state || replan());
  };
  const more = () => show(dayNumber() === state.day ? extendToday(state, pool, review.current, EXTRA_BATCH) : replan());
  useRatingKeys({ enabled: Boolean(item), revealed, onReveal: reveal, onRate: rate });

  if (!item) {
    const canDoMore = canExtend(state, pool, review.current);
    const all = todaySnapshot({ cards, review: review.current, stored: state, today: state.day });
    const others = kind === ALL_KINDS ? 0 : all.left + all.again;
    const name = KIND_LABELS[kind] || '';
    return (
      <PageFrame left={<BackHome href={HOME} />} center={<LanguageSwitch current="en" />}>
        <Notice
          title={others ? `${name}複習完了` : state.done ? '今天完成了' : '今天沒有要複習的'}
          body={`${state.done ? `今天已經複習 ${state.done} 張。` : ''}${others ? `其他類型還有 ${others} 張。` : canDoMore ? '' : nextDueText(daysUntilNext(pool, review.current, state.day))}`}
        >
          {others > 0 && <a className="calm-primary" href="/en/review/">繼續複習其他類型</a>}
          {canDoMore && <button type="button" className={others ? 'calm-secondary' : 'calm-primary'} onClick={more}>再做幾張</button>}
          <a className={canDoMore || others ? 'calm-link' : 'calm-primary'} href={HOME}>回首頁</a>
        </Notice>
      </PageFrame>
    );
  }

  const left = remaining(state);
  const total = state.done + left;
  // done counts every type, so with a filter on only what is left of that type is shown.
  const place = kind === ALL_KINDS ? `${Math.min(state.done + 1, total)} / ${total}` : `${KIND_LABELS[kind]} · ${left ? `還有 ${left} 張` : '再看一次'}`;
  return (
    <PageFrame left={<BackHome href={HOME} />} center={place}>
      <div className="calm-progress" aria-hidden="true"><span style={{ transform: `scaleX(${state.done / total})` }} /></div>
      <div className="calm-session">
        <SavedCard key={`${item.id}-${state.pos}`} card={cards.find(card => card.id === item.id)} lang="en" revealed={revealed} onReveal={reveal} speak={speak} />
        {revealed
          ? <div className="calm-answer-actions is-sticky fx-enter"><RatingButtons onRate={rate} /></div>
          : <div className="calm-actions-spacer" />}
      </div>
      {speechMessage && <p role="status" className="speech-toast">{speechMessage}</p>}
    </PageFrame>
  );
}
