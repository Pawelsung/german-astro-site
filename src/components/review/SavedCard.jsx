import React from 'react';
import SpeakButton from '../lesson/SpeakButton.jsx';
import { CardShell } from './ReviewParts.jsx';
import { KIND_LABELS, clock } from '../../lib/savedCards.mjs';
import { phraseSize } from '../../lib/wordSize.mjs';

// A card the learner saved from a video (savedCards.mjs), in any language: `lang` marks its text for screen readers.
export default function SavedCard({ card, lang, revealed, onReveal, speak }) {
  const facts = [
    ['這句裡', card.contextMeaning === card.meaning ? '' : card.contextMeaning],
    ...(card.kind === 'slang' ? [['字面', card.literal], ['語氣', card.tone], ['場合', card.usage]] : [])
  ].filter(([, value]) => value);
  return (
    <CardShell word={card.word} revealed={revealed} onReveal={onReveal} speak={speak}>
      <div className="calm-word-block">
        <h1 className="calm-word" data-size={phraseSize(card.word)} lang={lang}>{card.word}</h1>
      </div>
      {revealed ? (
        <div className="calm-answer fx-enter">
          <p className="calm-meaning">{card.meaning}</p>
          <p className="calm-tags"><span>{KIND_LABELS[card.kind]}</span></p>
        </div>
      ) : <p className="calm-hint">點一下看意思</p>}
      {card.sentence && (
        <div className="calm-example">
          <p lang={lang}>{card.sentence}
            <SpeakButton small label="播放影片裡的句子" onSpeak={() => speak(card.sentence)}/>
          </p>
          {revealed && card.sentenceZh && <p className="calm-example-zh fx-enter">{card.sentenceZh}</p>}
        </div>
      )}
      {revealed && <>
        {facts.length > 0 && (
          <dl className="calm-facts fx-enter">
            {facts.map(([label, value]) => <React.Fragment key={label}><dt>{label}</dt><dd>{value}</dd></React.Fragment>)}
          </dl>
        )}
        {card.examples.map(example => (
          <div key={example.text} className="calm-example fx-enter">
            <p lang={lang}>{example.text}
              <SpeakButton small label="播放例句" onSpeak={() => speak(example.text)}/>
            </p>
            {example.zh && <p className="calm-example-zh">{example.zh}</p>}
          </div>
        ))}
        {card.source && (
          <a className="calm-link calm-source" href={card.source.url} target="_blank" rel="noopener noreferrer">
            看影片：{card.source.title}{card.source.seconds > 0 && `（${clock(card.source.seconds)}）`}
          </a>
        )}
        <p className="calm-note">解釋由 AI 產生，未經校對。</p>
      </>}
    </CardShell>
  );
}
