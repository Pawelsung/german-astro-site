import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BackHome, Notice, PageFrame, RatingButtons, useRatingKeys } from './review/ReviewParts.jsx';
import SavedCard from './review/SavedCard.jsx';
import LanguageSwitch from './LanguageSwitch.jsx';
import { useEnglishSpeech } from '../hooks/useEnglishSpeech';
import { playAnswerSound } from '../lib/answerFeedback';
import { readEnglishCards } from '../lib/englishCards';
import { readEnglishReview, readEnglishToday, saveEnglishReview, saveEnglishToday } from '../lib/englishReview';
import { EXTRA_BATCH, currentItem } from '../lib/reviewQueue.mjs';
import { RATINGS, dayNumber } from '../lib/reviewStore.mjs';
import { NO_CARDS, canExtend, daysUntilNext, extendToday, nextDueText, planToday, rateCurrent, remaining } from '../lib/savedReview.mjs';

const HOME = '/en/';

// The English side's daily review: the cards saved from videos. Its answers go to its own record only
// (englishReview.js), so they never count towards the German goal, streak or activity.
export default function EnglishReviewApp() {
  const [cards] = useState(readEnglishCards);
  const review = useRef(null);
  review.current ||= readEnglishReview();
  const plan = useCallback(() => planToday({ cards, review: review.current, stored: readEnglishToday(), today: dayNumber() }), [cards]);
  const [state, setState] = useState(plan);
  const [revealed, setRevealed] = useState(false);
  const { speak, speechMessage } = useEnglishSpeech();

  const show = useCallback(next => {
    saveEnglishToday(next);
    setState(next);
    setRevealed(false);
    window.scrollTo(0, 0); // a revealed card can be longer than the screen
  }, []);
  const reveal = useCallback(() => setRevealed(true), []);

  // Looked at again: another tab may have rated these cards, or a new day begun. A card already turned over stays.
  useEffect(() => {
    const onShow = () => {
      if (document.visibilityState !== 'visible' || (revealed && dayNumber() === state.day)) return;
      review.current = readEnglishReview();
      show(plan());
    };
    document.addEventListener('visibilitychange', onShow);
    return () => document.removeEventListener('visibilitychange', onShow);
  }, [plan, revealed, show, state.day]);

  const item = currentItem(state);
  const rate = rating => {
    if (!item || !revealed) return;
    const result = rateCurrent({ state, review: review.current, rating, today: dayNumber() });
    if (result.review !== review.current) review.current = saveEnglishReview(result.review);
    // Only 會了 makes a sound, as in the German review. Not answerCue: that also records German activity.
    if (rating === RATINGS.KNOW) playAnswerSound(true);
    show(result.state || plan());
  };
  const more = () => show(dayNumber() === state.day ? extendToday(state, cards, review.current, EXTRA_BATCH) : plan());
  useRatingKeys({ enabled: Boolean(item), revealed, onReveal: reveal, onRate: rate });

  if (!cards.length) {
    return (
      <PageFrame left={<BackHome href={HOME} />} center={<LanguageSwitch current="en" />}>
        <Notice {...NO_CARDS}><a className="calm-primary" href={HOME}>回首頁</a></Notice>
      </PageFrame>
    );
  }

  if (!item) {
    const canDoMore = canExtend(state, cards, review.current);
    return (
      <PageFrame left={<BackHome href={HOME} />} center={<LanguageSwitch current="en" />}>
        <Notice
          title={state.done ? '今天完成了' : '今天沒有要複習的'}
          body={`${state.done ? `今天已經複習 ${state.done} 張。` : ''}${canDoMore ? '' : nextDueText(daysUntilNext(cards, review.current, state.day))}`}
        >
          {canDoMore && <button type="button" className="calm-primary" onClick={more}>再做幾張</button>}
          <a className={canDoMore ? 'calm-link' : 'calm-primary'} href={HOME}>回首頁</a>
        </Notice>
      </PageFrame>
    );
  }

  const total = state.done + remaining(state);
  return (
    <PageFrame left={<BackHome href={HOME} />} center={`${Math.min(state.done + 1, total)} / ${total}`}>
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
