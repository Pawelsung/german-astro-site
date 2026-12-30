import React, { useRef, useState } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import ChoiceOptions from '../lesson/ChoiceOptions.jsx';
import SpeakButton from '../lesson/SpeakButton.jsx';
import { KEY_PAUSE, useAnswerShortcuts, useRevealOnShow } from '../../lib/answerFeedback';
import { optionText } from '../../lib/confusables.mjs';
import { nounGender } from '../../lib/grammarColors.mjs';
import { POS_LABELS } from '../../lib/vocabulary.mjs';
import { wordSize } from '../../lib/wordSize.mjs';
import { CONFIRM_BUTTONS, RatingButtons } from './ReviewParts.jsx';
import { WordArticle, WordExample, WordFacts } from './WordCard.jsx';
import WordParts from './WordParts.jsx';

// Meanings longer than this wrap badly in two columns on a phone.
const SHORT_MEANING = 7;

function Contrast({ row, detail, before, after }) {
  return (
    <div>
      <p>{before}</p>
      <p className="quiz-word" lang="de"><WordArticle row={row} detail={detail}/>{row[1] && ' '}<span>{row[2]}</span></p>
      <p>{after}<strong>{detail[1]}</strong></p>
    </div>
  );
}

// German word → Chinese meaning, four options. `options` are ids in the order shown; `rows` and `details` know them all.
// `picked` is the id chosen, or null; `again` marks a second look, whose answer changes no record. `families` is what
// 「字的組成」 is read from (WordParts). Mount with a new key per question. Lesson 1 also passes `star` (a control for the
// card's corner), `extra` (what its banks say beyond the lexicon), its own option wording and next label, and no
// onNoteArticle for a word without a review record.
export default function QuizCard({
  id, options, picked, again, rows, details, families, speak, misses, articleNoted, onChoose, onRate, onNext, onNoteArticle,
  star, extra, formatMeaning = optionText, nextLabel = '下一個'
}) {
  const row = rows.get(id);
  const detail = details[id];
  const word = row[2];
  const correct = picked === id;
  // As in the lessons: the card keeps its height once answered, so the options stay where they were tapped.
  const cardRef = useRef(null);
  const [cardHeight, setCardHeight] = useState(0);
  const [shownAt] = useState(() => Date.now());
  const pickedAt = useRef(0);
  const choose = option => {
    // A wrong choice is saved at once, so a double tap or key press meant for the card before must not make one.
    if (picked || Date.now() - shownAt < KEY_PAUSE) return;
    setCardHeight(cardRef.current?.offsetHeight || 0);
    pickedAt.current = Date.now();
    onChoose(option);
  };
  // The second half of a double tap or key press must not close the explanation it has just opened.
  const settled = run => (...args) => { if (Date.now() - pickedAt.current >= KEY_PAUSE) run(...args); };
  const next = settled(onNext);
  // A right answer has no default key: 1 and 2 say whether it was known (ReviewApp). At a second look there is
  // nothing to tell apart, so it simply goes on.
  const asksHow = correct && !again;
  useAnswerShortcuts({ options, answered: !!picked, onSelect: choose, onNext: asksHow ? undefined : next });
  const feedbackRef = useRevealOnShow(picked);
  const texts = Object.fromEntries(options.map(option => [option, formatMeaning(details[option][1])]));
  const wide = options.some(option => texts[option].length > SHORT_MEANING);
  // Words that only exist in the plural have no article to know.
  const hasArticle = ['der', 'die', 'das'].includes(nounGender({ article: row[1], word, plural: detail[0] }));

  return (
    <>
      <div ref={cardRef} className="calm-card is-quiz" style={cardHeight ? { flex: 'none', height: cardHeight } : undefined}>
        <SpeakButton className="calm-card-sound" label={`播放 ${word}`} onSpeak={() => speak(word)}/>
        {star}
        <div className="calm-word-block">
          <h1 className="calm-word" data-size={wordSize(word)} lang="de">{word}</h1>
        </div>
        <p className="calm-hint">{POS_LABELS[row[5]] || row[5]}，是什麼意思？{hasArticle && '順便想一下冠詞。'}</p>
      </div>
      <ChoiceOptions options={options} picked={picked} answer={id} wide={wide} formatOption={option => texts[option]} onChoose={choose}/>
      {picked && (
        <div ref={feedbackRef} role="status" className="lc-feedback quiz-feedback fx-enter" data-correct={correct}>
          <p className="lc-verdict">{correct ? <CheckCircle size={20} aria-hidden="true"/> : <XCircle size={20} aria-hidden="true"/>}{correct ? '答對了' : '不是這個意思'}</p>
          {correct
            ? <p className="quiz-word" lang="de"><WordArticle row={row} detail={detail}/>{row[1] && ' '}{word}</p>
            : <div className="quiz-contrast">
                <Contrast row={rows.get(picked)} detail={details[picked]} before="你選的是" after="的意思："/>
                <Contrast row={row} detail={detail} before="這題的" after="是："/>
              </div>}
          <WordFacts row={row} detail={detail} misses={misses} showMeaning={correct}/>
          <WordExample row={row} detail={detail} speak={speak}/>
          <WordParts data={families} id={id}/>
          {extra}
          {hasArticle && onNoteArticle && (
            <button type="button" className="calm-link" disabled={articleNoted} onClick={onNoteArticle}>{articleNoted ? '已記下冠詞' : '冠詞沒想對'}</button>
          )}
          {asksHow && <p className="calm-hint">真的記得，還是猜的？猜的字會多考幾次。</p>}
          <div className="quiz-next">
            {asksHow
              ? <RatingButtons onRate={settled(onRate)} buttons={CONFIRM_BUTTONS}/>
              : <button type="button" className="calm-primary" onClick={next}>{nextLabel}<span className="kbd-hint" aria-hidden="true">Enter</span></button>}
          </div>
        </div>
      )}
    </>
  );
}
