import React from 'react';
import { wordSize } from '../../lib/wordSize.mjs';
import SpeakButton from '../lesson/SpeakButton.jsx';
import { genderKey, nounGender } from '../../lib/grammarColors.mjs';
import { POS_LABELS } from '../../lib/vocabulary.mjs';
import { findClozeTarget } from '../../lib/vocabPractice.mjs';
import { CardShell } from './ReviewParts.jsx';

const NO_DETAIL = ['', '', '', '', 0];

// The article in its gender colour. das／der Virus: each article keeps its own.
export function WordArticle({ row, detail, className = '' }) {
  const [, article, word, , , , , , altArticle] = row;
  if (!article) return null;
  const gender = nounGender({ article, word, plural: (detail || NO_DETAIL)[0] });
  return altArticle
    ? <span className={`calm-article${className}`} lang="de">
        <span data-gender={gender || undefined}>{article}</span>／<span data-gender={genderKey(altArticle) || undefined}>{altArticle}</span>
      </span>
    : <span className={`calm-article${className}`} lang="de" data-gender={gender || undefined}>{article}</span>;
}

// `misses` is set for a word forgotten many times, so the learner sees which ones need another approach.
export function WordFacts({ row, detail, misses = 0, showMeaning = true }) {
  const [, , , level, , pos] = row;
  const [plural, meaning, , , verb] = detail || NO_DETAIL;
  return (
    <div className="calm-answer fx-enter">
      {showMeaning && <p className="calm-meaning">{meaning}</p>}
      <p className="calm-tags">
        <span>{POS_LABELS[pos] || pos}</span>{level && <span>{level}</span>}
        {plural && <span lang="de">{plural}</span>}
        {misses > 0 && <span>忘過 {misses} 次</span>}
      </p>
      {verb ? <p className="calm-forms" lang="de">{verb.filter(Boolean).join(' · ')}</p> : null}
    </div>
  );
}

// The example sentence with the word marked in it; nothing is marked when it cannot be found for certain.
export function WordExample({ row, detail, speak }) {
  const [plural, , example, exampleZh, verb] = detail || NO_DETAIL;
  if (!example) return null;
  const practice = verb ? { praesens_3sg: verb[0], praeteritum_3sg: verb[1], perfekt_3sg: verb[2] } : undefined;
  const found = findClozeTarget({ word: row[2], plural, example, practice });
  return (
    <div className="calm-example fx-enter">
      <p lang="de">{found ? <>{found.before}<span className="lc-filled">{found.answer}</span>{found.after}</> : example}
        <SpeakButton small label="播放例句" onSpeak={() => speak(example)}/>
      </p>
      {exampleZh && <p className="calm-example-zh">{exampleZh}</p>}
    </div>
  );
}

// The whole word on one card: turned over in the placement check, open from the start for a word being introduced.
export default function WordCard({ row, detail, revealed, onReveal, speak, star, extra }) {
  const word = row[2];
  return (
    <CardShell word={word} revealed={revealed} onReveal={onReveal} speak={speak} star={star}>
      <div className="calm-word-block">
        {revealed && <WordArticle row={row} detail={detail} className=" fx-enter"/>}
        <h1 className="calm-word" data-size={wordSize(word)} lang="de">{word}</h1>
      </div>
      {revealed ? <WordFacts row={row} detail={detail}/> : <p className="calm-hint">點一下看意思</p>}
      {revealed && <WordExample row={row} detail={detail} speak={speak}/>}
      {revealed && extra}
    </CardShell>
  );
}
