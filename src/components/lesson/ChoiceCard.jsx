import React, { useRef, useState } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import ChoiceOptions from './ChoiceOptions.jsx';
import SpeakButton from './SpeakButton.jsx';
import { useAnswerShortcuts, useRevealOnShow } from '../../lib/answerFeedback';
import { shuffle } from '../../lib/lessonRound.mjs';

// The feedback title for a wrong answer, with the German answer marked for screen readers and hyphenation.
export const answerTitle = (answer, lang = 'de') => <>正確答案：<span lang={lang}>{answer}</span></>;

// One multiple-choice question. Mount with a new key per question: options are shuffled once on mount.
export default function ChoiceCard({ tag, level, hint, prompt, options, answer, wide, optionLang = 'de', formatOption = option => option, actions, solved, solvedLang = 'de', translation, explain, extra, wrongTitle, onChoose, onNext, onPrev, onSkip, onSpeak, isLast }) {
  const [order] = useState(() => shuffle(options));
  const [picked, setPicked] = useState(null);
  // The prompt grows to fill the screen; once answered it keeps that height, so the options stay where they were tapped
  // and the feedback below is scrolled into view instead of pushing them up.
  const promptRef = useRef(null);
  const [promptHeight, setPromptHeight] = useState(0);
  const correct = picked === answer;

  function choose(option) {
    if (picked) return;
    setPromptHeight(promptRef.current?.offsetHeight || 0);
    setPicked(option);
    onChoose(option, option === answer);
  }

  useAnswerShortcuts({ options: order, answered: !!picked, onSelect: choose, onNext });
  const feedbackRef = useRevealOnShow(picked);

  return <div className="lc fx-question">
    <div ref={promptRef} className="lc-prompt" style={promptHeight ? { flex: 'none', height: promptHeight } : undefined}>
      <div className="lc-top">
        <p className="lc-tags">{tag && <span>{tag}</span>}{level && <span>{level}</span>}</p>
        {actions && <div className="lc-actions">{actions}</div>}
      </div>
      {hint && <p className="lc-hint" style={{ visibility: picked ? 'hidden' : undefined }} aria-hidden={!!picked}>{hint}</p>}
      <div className="lc-body">{prompt(picked)}</div>
    </div>
    <ChoiceOptions options={order} picked={picked} answer={answer} wide={wide} lang={optionLang} formatOption={formatOption} onChoose={choose}/>
    {picked ? <div ref={feedbackRef} role="status" className="lc-feedback fx-enter" data-correct={correct}>
      <p className="lc-verdict">{correct ? <CheckCircle size={20}/> : <XCircle size={20}/>}{correct ? '答對了' : wrongTitle}</p>
      {solved && <p className="lc-solved" lang={solvedLang}>
        {onSpeak && <SpeakButton small label="再聽一次" onSpeak={onSpeak}/>}
        <span>{solved}</span>
      </p>}
      {translation && <p className="lc-note">{translation}</p>}
      {explain && <p className="lc-note">{explain}</p>}
      {extra}
      <button type="button" className="calm-primary" onClick={onNext}>{isLast ? '看結果' : '下一題'}<span className="kbd-hint" aria-hidden="true">Enter</span></button>
    </div> : <div className="lc-nav">
      {onPrev && <button type="button" className="calm-link" onClick={onPrev}>上一題</button>}
      {onSkip && <button type="button" className="calm-link" onClick={onSkip}>跳過</button>}
    </div>}
  </div>;
}
