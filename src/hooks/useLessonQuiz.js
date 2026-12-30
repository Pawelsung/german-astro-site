import { useEffect, useMemo, useRef, useState } from 'react';
import { quizLevels } from '../lib/confusables.mjs';
import { CONFUSIONS_KEY, confusedWith } from '../lib/confusions.mjs';
import { bankPool, isNewWord, lessonQuestion, lexiconId, lexiconLevel, lexiconPool, wordCard } from '../lib/lessonQuiz.mjs';
import { readJSON } from '../lib/progressStorage';
import { loadLessonLexicon, loadLevelDetails, readReviewRecord } from '../lib/reviewBridge.js';
import { dayNumber } from '../lib/reviewStore.mjs';
import { wordKey } from '../lib/vocabulary.mjs';

// How long a question waits for the word files before the bank's own words stand in.
export const PATIENCE = 6000;

// What lesson 1 needs to ask `word` (null while nothing is asked). The files of a level are fetched when a word of
// that level comes up. `turn` changes with every card shown.
export function useLessonQuiz({ word, words, turn }) {
  const [lexicon, setLexicon] = useState(null);
  const [loaded, setLoaded] = useState({ levels: [], details: {} });
  // Once the files failed, questions no longer wait for them; every new word tries again in the background.
  const [gaveUp, setGaveUp] = useState(false);
  // Anew with every lexicon: the verb families, which decide what comes first, may arrive after the first questions.
  const pools = useMemo(() => new Map(), [lexicon]);
  const questions = useRef(new Map());
  const key = word ? wordKey(word) : '';

  useEffect(() => {
    if (!key) return undefined;
    let current = true;
    const giveUp = () => { if (current) setGaveUp(true); };
    const timer = setTimeout(giveUp, PATIENCE);
    (async () => {
      const found = await loadLessonLexicon();
      setLexicon(found);
      const levels = quizLevels(lexiconLevel(word, found));
      const details = await loadLevelDetails(levels);
      setLoaded(prev => (levels.every(level => prev.levels.includes(level)) ? prev
        : { levels: [...new Set([...prev.levels, ...levels])], details: { ...prev.details, ...details } }));
      setGaveUp(false);
    })().catch(giveUp).finally(() => clearTimeout(timer));
    return () => { current = false; clearTimeout(timer); };
  }, [key]);

  // As it was when the card came up: answering must not turn the card on screen into another one.
  const record = useMemo(() => {
    const id = word && lexiconId(word, lexicon);
    return id ? readReviewRecord(id) : undefined;
  }, [key, turn, lexicon]);

  // The day the card came up: midnight must not change the options of a question already on screen.
  const day = useMemo(() => dayNumber(), [key, turn]);

  // The question for `word`, the same one all day: undefined while its files are loading, null when there are too few
  // words to make one.
  function question() {
    const name = `${day}:${key}`;
    if (questions.current.has(name)) return questions.current.get(name);
    const level = lexiconLevel(word, lexicon);
    const ready = !!lexicon && quizLevels(level).every(one => loaded.levels.includes(one));
    if (!ready && !gaveUp) return undefined;
    if (ready && !pools.has(level)) pools.set(level, lexiconPool(lexicon, loaded.details, level));
    const id = lexiconId(word, lexicon);
    const made = lessonQuestion({
      word, lexicon, details: loaded.details, pool: ready ? pools.get(level) : bankPool(words, lexicon), day, record,
      confused: id ? confusedWith(readJSON(CONFUSIONS_KEY, null), id, day) : []
    });
    if (made) questions.current.set(name, made);
    return made;
  }

  return { ready: !!lexicon || gaveUp, families: lexicon?.families, card: word && wordCard(word, lexicon), isNew: !!word && isNewWord(word, record), record, question };
}
