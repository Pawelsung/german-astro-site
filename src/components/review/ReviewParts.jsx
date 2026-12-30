import React, { useEffect, useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import SpeakButton from '../lesson/SpeakButton.jsx';
import { ignorePracticeKey } from '../../lib/answerFeedback';
import { RATINGS } from '../../lib/reviewStore.mjs';

// What the German and the English daily review share: the page frame, the card and the three ratings.

export const RATING_BUTTONS = [
  { rating: RATINGS.DONT_KNOW, label: '不會', tone: 'miss' },
  { rating: RATINGS.UNSURE, label: '有點印象', tone: 'unsure' },
  { rating: RATINGS.KNOW, label: '會了', tone: 'know' }
];

// After the right meaning was picked in the German review: knowing it and guessing it are told apart by the learner.
export const CONFIRM_BUTTONS = [
  { rating: RATINGS.UNSURE, label: '其實是猜的', tone: 'unsure' },
  { rating: RATINGS.KNOW, label: '會了', tone: 'know' }
];

export function PageFrame({ left, center, right, children }) {
  return (
    <div className="calm-page">
      <header className="calm-bar">
        <div className="calm-bar-side">{left}</div>
        <div className="calm-bar-center">{center}</div>
        <div className="calm-bar-side calm-bar-end">{right}</div>
      </header>
      <main className="calm-main">{children}</main>
    </div>
  );
}

export const BackHome = ({ href = '/' }) => <a className="calm-icon" href={href} aria-label="回首頁"><ArrowLeft size={22} /></a>;

export function Notice({ title, body, children }) {
  return (
    <div className="calm-notice fx-enter">
      <h1>{title}</h1>
      {body && <p>{body}</p>}
      <div className="calm-stack">{children}</div>
    </div>
  );
}

export function ChoiceGrid({ value, options, onChange, format = String }) {
  return (
    <div className="calm-choices">
      {options.map(option => (
        <button key={option} type="button" className={option === value ? 'is-on' : ''} aria-pressed={option === value} onClick={() => onChange(option)}>
          {format(option)}
        </button>
      ))}
    </div>
  );
}

// The card is not a button, so its word is read out; revealing is a separate button covering the card
// underneath its content (which lets taps through), with the speaker buttons as siblings, not nested inside.
export function CardShell({ word, revealed, onReveal, speak, star, children }) {
  return (
    <div className={`calm-card ${revealed ? 'is-revealed' : 'has-hit'}`}>
      {!revealed && <button type="button" className="calm-card-hit" aria-label="點一下看意思" onClick={onReveal}/>}
      <SpeakButton className="calm-card-sound" label={`播放 ${word}`} onSpeak={() => speak(word)}/>
      {star}
      {children}
    </div>
  );
}

export function RatingButtons({ onRate, buttons = RATING_BUTTONS }) {
  return (
    <div className={`calm-actions${buttons.length === 2 ? ' calm-actions-two' : ''}`}>
      {buttons.map((button, index) => (
        <button key={button.rating} type="button" className="calm-rate" data-tone={button.tone} onClick={() => onRate(button.rating)}>
          {button.label}<kbd className="kbd-hint">{index + 1}</kbd>
        </button>
      ))}
    </div>
  );
}

// Space reveals, 1–3 rate. `ready` says whether a rating key counts yet (KEY_PAUSE after a new card or answer).
export function useRatingKeys({ enabled, revealed, onReveal, onRate, buttons = RATING_BUTTONS, ready = () => true }) {
  const latest = useRef({});
  latest.current = { revealed, onReveal, onRate, buttons, ready };
  useEffect(() => {
    if (!enabled) return undefined;
    const onKey = event => {
      if (ignorePracticeKey(event)) return;
      const now = latest.current;
      if (!now.revealed && event.key === ' ') { event.preventDefault(); now.onReveal(); return; }
      const button = now.buttons[Number(event.key) - 1];
      if (now.revealed && button && now.ready()) now.onRate(button.rating);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled]);
}
