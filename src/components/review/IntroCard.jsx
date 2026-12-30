import React, { useState } from 'react';
import { KEY_PAUSE, useAnswerShortcuts } from '../../lib/answerFeedback';
import WordCard from './WordCard.jsx';
import WordParts from './WordParts.jsx';

// A new word is shown with everything about it before it is asked, a few cards later. Mount with a new key per word.
// `families` is what 「字的組成」 is read from (WordParts). `star` and `extra` are lesson 1's: a control for the card's
// corner, and what its banks say beyond the lexicon.
export default function IntroCard({ row, detail, families, speak, onNext, hint = '新字，先看一遍，等一下會考。', star, extra }) {
  const [shownAt] = useState(() => Date.now());
  // The Enter or double click that finished the card before must not skip this one unread.
  const next = () => { if (Date.now() - shownAt >= KEY_PAUSE) onNext(); };
  useAnswerShortcuts({ answered: true, onNext: next });
  return (
    <>
      <WordCard row={row} detail={detail} revealed speak={speak} star={star} extra={<><WordParts data={families} id={row[0]}/>{extra}</>}/>
      <div className="calm-answer-actions is-sticky">
        <p className="calm-hint">{hint}</p>
        <button type="button" className="calm-primary" onClick={next}>下一個<span className="kbd-hint" aria-hidden="true">Enter</span></button>
      </div>
    </>
  );
}
