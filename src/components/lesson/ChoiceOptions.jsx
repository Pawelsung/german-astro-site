import React from 'react';
import { CheckCircle, XCircle } from 'lucide-react';

// The answer buttons of a multiple-choice question: lessons 2–9 (ChoiceCard) and the daily review (review/QuizCard).
export default function ChoiceOptions({ options, picked, answer, wide, lang, formatOption = option => option, onChoose }) {
  return <div className={`lc-options${wide ? ' is-wide' : ''}`}>
    {options.map((option, index) => {
      const state = !picked ? 'open' : option === answer ? 'right' : option === picked ? 'wrong' : 'muted';
      return <button key={option} type="button" data-answer-option data-state={state} disabled={!!picked} lang={lang} onClick={() => onChoose(option)}
        className={`lc-option${state === 'right' ? ' fx-correct' : state === 'wrong' ? ' fx-wrong' : ''}`}>
        {index < 9 && <span className="kbd-hint" style={{ visibility: picked ? 'hidden' : undefined }} aria-hidden="true">{index + 1}</span>}
        {state === 'right' && <CheckCircle size={20} className="lc-option-mark" aria-hidden="true"/>}
        {state === 'wrong' && <XCircle size={20} className="lc-option-mark" aria-hidden="true"/>}
        <span>{formatOption(option)}</span>
      </button>;
    })}
  </div>;
}
