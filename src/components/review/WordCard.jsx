import React from 'react';
import { wordSize } from '../../lib/wordSize.mjs';
import SpeakButton from '../lesson/SpeakButton.jsx';
import { genderKey } from '../../lib/grammarColors.mjs';
import { POS_LABELS } from '../../lib/vocabulary.mjs';

// `misses` is set for a word forgotten many times, so the learner sees which ones need another approach.
export default function WordCard({ row, detail, revealed, onReveal, speak, misses = 0 }) {
  const [, article, word, level, , pos, , , altArticle] = row;
  const [plural, meaning, exampleDe, exampleZh, verb] = detail || ['', '', '', '', 0];
  const gender = genderKey(article);
  // The card is not a button, so its German word is read out; revealing is a separate button covering the card
  // underneath its content (which lets taps through), with the speaker buttons as siblings, not nested inside.
  return (
    <div className={`calm-card ${revealed ? 'is-revealed' : 'has-hit'}`}>
      {!revealed && <button type="button" className="calm-card-hit" aria-label="點一下看意思" onClick={onReveal}/>}
      <SpeakButton className="calm-card-sound" label={`播放 ${word}`} onSpeak={() => speak(word)}/>
      <div className="calm-word-block">
        {revealed && article && (altArticle
          // das／der Virus: each article keeps its own gender colour.
          ? <span className="calm-article fx-enter" lang="de">
              <span data-gender={gender || undefined}>{article}</span>／<span data-gender={genderKey(altArticle) || undefined}>{altArticle}</span>
            </span>
          : <span className="calm-article fx-enter" lang="de" data-gender={gender || undefined}>{article}</span>)}
        <h1 className="calm-word" data-size={wordSize(word)} lang="de">{word}</h1>
      </div>
      {revealed ? (
        <div className="calm-answer fx-enter">
          <p className="calm-meaning">{meaning}</p>
          <p className="calm-tags">
            <span>{POS_LABELS[pos] || pos}</span><span>{level}</span>
            {plural && <span lang="de">{plural}</span>}
            {misses > 0 && <span>忘過 {misses} 次</span>}
          </p>
          {verb ? <p className="calm-forms" lang="de">{verb.filter(Boolean).join(' · ')}</p> : null}
        </div>
      ) : <p className="calm-hint">點一下看意思</p>}
      {exampleDe && (
        <div className="calm-example">
          <p lang="de">{exampleDe}
            <SpeakButton small label="播放例句" onSpeak={() => speak(exampleDe)}/>
          </p>
          {revealed && exampleZh && <p className="calm-example-zh fx-enter">{exampleZh}</p>}
        </div>
      )}
    </div>
  );
}
