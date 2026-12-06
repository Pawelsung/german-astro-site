import React, { useEffect, useMemo, useRef, useState } from 'react';
import { wordSize } from '../lib/wordSize.mjs';
import { CheckCircle, Star, XCircle } from 'lucide-react';
import LessonApp from './lesson/LessonApp.jsx';
import ChoiceCard, { answerTitle } from './lesson/ChoiceCard.jsx';
import FlipCard from './lesson/FlipCard.jsx';
import VoiceSettings from './lesson/VoiceSettings.jsx';
import SpeakButton from './lesson/SpeakButton.jsx';
import UmlautKeys from './lesson/UmlautKeys.jsx';
import { useGermanSpeech } from '../hooks/useGermanSpeech';
import { useStoredProgress } from '../hooks/useStoredProgress';
import { needsReview as itemNeedsReview, readProgressMap } from '../lib/progressStorage';
import { useAnswerShortcuts, useRevealOnShow } from '../lib/answerFeedback';
import { shuffle } from '../lib/lessonRound.mjs';
import { irregularVerbs } from '../data/irregular-verbs';

const STORAGE_KEY = 'irregular-verbs-trainer-v3';
// The first entry is the default, so a lesson opens on a quiz; flashcards are for reviewing.
const PRACTICE_LABELS = { typing: '拼寫測驗', aux: '助動詞測驗', modal: '情態動詞測驗', flash: '字卡' };
const LEVELS = [...new Set(irregularVerbs.map(verb => verb.level))];
const FILTERS = [
  { id: 'practice', label: '練習方式', onStart: true, options: Object.entries(PRACTICE_LABELS).map(([id, label]) => ({ id, label })) },
  { id: 'level', label: '程度', options: [{ id: 'all', label: '全部等級' }, ...LEVELS.map(id => ({ id, label: id }))] },
  { id: 'type', label: '動詞類型', options: [{ id: 'all', label: '全部類型' }, { id: 'strong', label: '強變化' }, { id: 'mixed', label: '混合變化' }, { id: 'modal', label: '情態動詞' }, { id: 'special', label: '特殊核心' }] },
  { id: 'aux', label: 'Perfekt 助動詞', options: [{ id: 'all', label: '全部助動詞' }, { id: 'hat', label: 'haben' }, { id: 'ist', label: 'sein' }] },
  { id: 'only', label: '篩選', onStart: true, options: [{ id: 'all', label: '全部動詞' }, { id: 'wrong', label: '錯誤紀錄' }, { id: 'hard', label: '需要複習' }, { id: 'starred', label: '已收藏' }],
    emptyNotes: {
      wrong: ['還沒有答錯的動詞，先做幾題測驗吧。', '這個範圍沒有答錯的動詞，把範圍改回全部就看得到。'],
      hard: ['還沒有需要複習的動詞。答錯或點題目右上角的「複習」，就會放到這裡。', '這個範圍沒有需要複習的動詞，把範圍改回全部就看得到。'],
      starred: ['還沒有收藏的動詞。練習時點題目右上角的星號，就能收藏起來在這裡練。', '這個範圍沒有收藏的動詞，把範圍改回全部就看得到。']
    } },
  { id: 'order', label: '字卡順序', options: [{ id: 'seq', label: '依序' }, { id: 'random', label: '隨機' }] }
];
const MODAL_FORMS = ['darf', 'kann', 'mag', 'muss', 'soll', 'will'];

function normalizeText(value = '') {
  // NFC first: an ü typed as u + combining diaeresis (some keyboards, pasted text) must equal the stored ü.
  return value.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');
}

function splitPerfekt(perfekt = '') {
  const parts = perfekt.split(' ');
  if (parts.length < 2) {
    return { aux: '', participle: perfekt };
  }
  return {
    aux: parts[0],
    participle: parts.slice(1).join(' ')
  };
}

function loadProgress() {
  return readProgressMap(STORAGE_KEY);
}


function stripEndingForCompare(word = '') {
  const lower = word.toLowerCase();
  if (lower.endsWith('en')) return lower.slice(0, -2);
  if (lower.endsWith('n')) return lower.slice(0, -1);
  if (lower.endsWith('et')) return lower.slice(0, -2);
  if (lower.endsWith('t')) return lower.slice(0, -1);
  return lower;
}

function firstVowelGroup(word = '') {
  const match = word.match(/ie|ei|au|äu|eu|[aäeéiíoöuü]/i);
  return match ? match[0] : '';
}

function highlightChangedVowel(baseWord = '', targetWord = '') {
  if (!targetWord) return targetWord;

  const baseStem = stripEndingForCompare(baseWord);
  const targetStem = stripEndingForCompare(targetWord);

  const baseVowel = firstVowelGroup(baseStem);
  const targetVowel = firstVowelGroup(targetStem);

  if (!targetVowel) return targetWord;

  const shouldHighlight =
    baseVowel &&
    targetVowel &&
    baseVowel.toLowerCase() !== targetVowel.toLowerCase();

  if (!shouldHighlight) return targetWord;

  const index = targetWord.toLowerCase().indexOf(targetVowel.toLowerCase());
  if (index === -1) return targetWord;

  return (
    <>
      {targetWord.slice(0, index)}
      <span className="font-black text-rose-ink underline decoration-2 underline-offset-4">
        {targetWord.slice(index, index + targetVowel.length)}
      </span>
      {targetWord.slice(index + targetVowel.length)}
    </>
  );
}

function renderPerfektWithAuxHighlight(perfekt = '') {
  if (!perfekt) return perfekt;

  const { aux, participle } = splitPerfekt(perfekt);

  const auxClass =
    aux === 'ist'
      ? 'bg-emerald-soft text-emerald-ink border-emerald-line'
      : 'bg-sky-soft text-sky-ink border-sky-line';

  return (
    <span className="flex flex-wrap items-center gap-2">
      <span className={`px-2 py-0.5 rounded-lg border text-sm font-black ${auxClass}`}>
        {aux}
      </span>
      <span>{participle}</span>
    </span>
  );
}

function getTypeMeta(type) {
  const map = {
    strong: {
      label: '強變化',
      cls: 'bg-rose-soft text-rose-ink border-rose-line'
    },
    mixed: {
      label: '混合變化',
      cls: 'bg-amber-soft text-amber-ink border-amber-line'
    },
    modal: {
      label: '情態動詞',
      cls: 'bg-indigo-soft text-indigo-ink border-indigo-line'
    },
    special: {
      label: '特殊核心',
      cls: 'bg-violet-soft text-violet-ink border-violet-line'
    }
  };

  return map[type] || {
    label: '未分類',
    cls: 'bg-surface-muted text-ink-soft border-line'
  };
}

function inferAuxHint(verb) {
  if (verb?.auxiliary === 'ist') {
    return {
      label: 'Perfekt 用 sein',
      cls: 'bg-emerald-soft text-emerald-ink border-emerald-line'
    };
  }

  if (verb?.auxiliary === 'hat') {
    return {
      label: 'Perfekt 用 haben',
      cls: 'bg-sky-soft text-sky-ink border-sky-line'
    };
  }

  return null;
}

function deriveLearningState(item = {}) {
  const seen = item.seenCount || 0;
  const correct = item.correctCount || 0;
  const pending = itemNeedsReview(item);

  if (correct >= 5 && !pending) {
    return { label: '已熟記', cls: 'bg-emerald-soft text-emerald-ink border-emerald-line' };
  }

  if (pending) {
    return { label: '需要複習', cls: 'bg-rose-soft text-rose-ink border-rose-line' };
  }

  if (seen > 0) {
    return { label: '學習中', cls: 'bg-violet-soft text-violet-ink border-violet-line' };
  }

  return { label: '未開始', cls: 'bg-surface-muted text-ink-soft border-line' };
}

const AudioPill = ({ onClick, label }) => <SpeakButton label={label} onSpeak={onClick}/>;

function matchesFilters(verb, { level, type, aux }) {
  return (level === 'all' || verb.level === level) && (type === 'all' || verb.type === type) && (aux === 'all' || verb.auxiliary === aux);
}

function VerbListPanel({ selection, progress, speak }) {
  const [search, setSearch] = useState('');
  const verbs = useMemo(() => {
    const query = normalizeText(search);
    return irregularVerbs.filter(verb => matchesFilters(verb, selection)
      && (!query || [verb.infinitive, verb.present3rd, verb.praeteritum, verb.perfekt, verb.meaningZh, verb.level, verb.group || '', verb.type || ''].join(' ').toLowerCase().includes(query)));
  }, [search, selection]);
  const renderStats = verb => {
    const item = progress[verb.id] || {};
    return { seen: item.seenCount || 0, correct: item.correctCount || 0, wrong: item.wrongCount || 0, starred: !!item.starred, hard: !!item.isHard };
  };
  return <>
    <div className="lf-form"><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="搜尋動詞、中文、時態..." aria-label="搜尋動詞"/></div>
    <p className="picker-status">共 {verbs.length} 個動詞</p>
    <div className="grid gap-3">
          {verbs.map((verb) => {
            const stats = renderStats(verb);
            const typeMeta = getTypeMeta(verb.type);
            const auxHint = inferAuxHint(verb);
            const learningState = deriveLearningState(progress[verb.id]);

            return (
              <div
                key={verb.id}
                className="bg-surface rounded-2xl border border-line p-4"
              >
                <div className="grid gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3 flex-wrap">
                      <div className="text-2xl font-black">{verb.infinitive}</div>
                      <AudioPill onClick={() => speak(verb.infinitive)} label="播放動詞發音" />

                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-3 py-1 rounded-full bg-violet-soft/60 text-violet-ink text-sm font-black border border-violet-line">
                          {verb.level}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-sm font-black border ${learningState.cls}`}>
                          {learningState.label}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-sm font-black border ${typeMeta.cls}`}>
                          {typeMeta.label}
                        </span>
                        {auxHint && (
                          <span className={`px-3 py-1 rounded-full text-sm font-black border ${auxHint.cls}`}>
                            {auxHint.label}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-surface-soft rounded-2xl p-3">
                        <div className="text-xs font-black text-ink-muted mb-1">3. Person</div>
                        <div className="font-black">
                          {highlightChangedVowel(verb.infinitive, verb.present3rd)}
                        </div>
                      </div>

                      <div className="bg-surface-soft rounded-2xl p-3">
                        <div className="text-xs font-black text-ink-muted mb-1">Präteritum</div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-black">
                            {highlightChangedVowel(verb.infinitive, verb.praeteritum)}
                          </div>
                          <AudioPill onClick={() => speak(verb.praeteritum)} label="播放過去式發音" />
                        </div>
                      </div>

                      <div className="bg-surface-soft rounded-2xl p-3">
                        <div className="text-xs font-black text-ink-muted mb-1">Perfekt</div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-black">{renderPerfektWithAuxHighlight(verb.perfekt)}</div>
                          <AudioPill onClick={() => speak(verb.perfekt)} label="播放完成式發音" />
                        </div>
                      </div>

                      <div className="bg-surface-soft rounded-2xl p-3">
                        <div className="text-xs font-black text-ink-muted mb-1">中文</div>
                        <div className="font-black">{verb.meaningZh}</div>
                      </div>
                    </div>

                    <div className="mt-4 bg-surface-soft rounded-2xl p-3">
                      <div className="text-xs font-black text-ink-muted mb-2">例句</div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="text-ink-soft font-medium flex-1">{verb.example}</div>
                        <AudioPill onClick={() => speak(verb.example)} label="播放例句發音" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-surface-soft rounded-2xl p-4">
                    <div className="text-sm font-black text-ink-muted mb-2">學習紀錄</div>
                    <div className="text-sm font-bold text-ink-soft">看過：{stats.seen}</div>
                    <div className="text-sm font-bold text-ink-soft">答對：{stats.correct}</div>
                    <div className="text-sm font-bold text-ink-soft">答錯：{stats.wrong}</div>
                    <div className="text-sm font-bold text-ink-soft">已收藏：{stats.starred ? '是' : '否'}</div>
                    <div className="text-sm font-bold text-ink-soft">需要複習：{stats.hard ? '是' : '否'}</div>
                  </div>
                </div>
              </div>
            );
          })}
    </div>
  </>;
}

function VerbForms({ verb, speak }) {
  return <div className="lf-forms">
    <div><small>3. Person</small><p lang="de">{highlightChangedVowel(verb.infinitive, verb.present3rd)}</p></div>
    <div><small>Präteritum</small><p lang="de">{highlightChangedVowel(verb.infinitive, verb.praeteritum)}</p><AudioPill onClick={() => speak(verb.praeteritum)} label="播放過去式發音"/></div>
    <div className="is-wide"><small>Perfekt</small><div lang="de" className="lf-perfekt">{renderPerfektWithAuxHighlight(verb.perfekt)}</div><AudioPill onClick={() => speak(verb.perfekt)} label="播放完成式發音"/></div>
  </div>;
}

function TypingCard({ verb, level, speak, actions, onResult, onNext, onPrev, isLast }) {
  const [past, setPast] = useState('');
  const [perfect, setPerfect] = useState('');
  const [result, setResult] = useState(null);
  const [field, setField] = useState('past');
  const pastInput = useRef(null);
  const perfectInput = useRef(null);
  useAnswerShortcuts({ answered: result !== null, onNext });
  const feedbackRef = useRevealOnShow(result !== null);
  const pastRight = normalizeText(past) === normalizeText(verb.praeteritum);
  const perfectRight = normalizeText(perfect) === normalizeText(verb.perfekt);

  // Only where a keyboard is attached: on phones the on-screen keyboard would cover the verb.
  useEffect(() => { if (window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) pastInput.current?.focus(); }, []);

  function submit(event) {
    event.preventDefault();
    if (result !== null || !past.trim() || !perfect.trim()) return;
    const correct = pastRight && perfectRight;
    setResult(correct);
    onResult(correct);
  }

  return <form className="lc fx-question" onSubmit={submit}>
    <div className="lc-prompt">
      <div className="lc-top"><p className="lc-tags"><span>{PRACTICE_LABELS.typing}</span><span>{level}</span></p><div className="lc-actions">{actions}</div></div>
      <div className="lc-body">
        <p className="lc-sentence is-center" lang="de">{verb.infinitive}</p>
        <p className="lc-sub is-center">{verb.meaningZh}</p>
        <div className="lc-center"><AudioPill onClick={() => speak(verb.infinitive)} label="播放動詞發音"/></div>
      </div>
    </div>
    <div className="lf-form">
      <label>Präteritum<input ref={pastInput} lang="de" autoCapitalize="none" autoComplete="off" spellCheck={false} disabled={result !== null} aria-invalid={result === false && !pastRight ? true : undefined} value={past} onFocus={() => setField('past')} onChange={event => setPast(event.target.value)} placeholder="請輸入過去式"/>{result === false && !pastRight && <small className="lf-field-error">這一格寫錯了</small>}</label>
      <label>Perfekt<input ref={perfectInput} lang="de" autoCapitalize="none" autoComplete="off" spellCheck={false} disabled={result !== null} aria-invalid={result === false && !perfectRight ? true : undefined} value={perfect} onFocus={() => setField('perfect')} onChange={event => setPerfect(event.target.value)} placeholder="請輸入完成式"/>{result === false && !perfectRight && <small className="lf-field-error">這一格寫錯了</small>}</label>
      {result === null && <UmlautKeys field={() => (field === 'past' ? pastInput : perfectInput).current} onChange={field === 'past' ? setPast : setPerfect}/>}
    </div>
    {result === null ? <>
      <button className="calm-primary" disabled={!past.trim() || !perfect.trim()}>檢查答案</button>
      <div className="lc-nav">
        {onPrev && <button type="button" className="calm-link" onClick={onPrev}>上一題</button>}
        <button type="button" className="calm-link" onClick={onNext}>跳過</button>
      </div>
    </> : <div ref={feedbackRef} role="status" className="lc-feedback fx-enter" data-correct={result}>
      <p className="lc-verdict">{result ? <CheckCircle size={20}/> : <XCircle size={20}/>}{result ? '答對了' : '正確答案如下'}</p>
      <p className="lc-solved" lang="de"><span>{verb.infinitive} – {verb.praeteritum} – {verb.perfekt}</span></p>
      <p className="lc-solved" lang="de"><SpeakButton small label="播放例句" onSpeak={() => speak(verb.example)}/><span>{verb.example}</span></p>
      <button type="button" className="calm-primary" onClick={onNext}>{isLast ? '看結果' : '下一題'}<span className="kbd-hint" aria-hidden="true">Enter</span></button>
    </div>}
  </form>;
}

export default function IrregularVerbTrainer() {
  const [progress, setProgress] = useStoredProgress(STORAGE_KEY, loadProgress);
  const [voice, setVoice] = useState('');
  const [rate, setRate] = useState(0.9);
  const [pitch, setPitch] = useState(1);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const { voices, speak, speechMessage } = useGermanSpeech({ voiceURI: voice, rate, pitch });

  const itemsFor = selection => irregularVerbs.filter(verb => {
    const item = progress[verb.id];
    return matchesFilters(verb, selection)
      && (selection.practice !== 'modal' || verb.type === 'modal')
      && (selection.only !== 'wrong' || itemNeedsReview(item))
      && (selection.only !== 'hard' || item?.isHard)
      && (selection.only !== 'starred' || item?.starred);
  });
  const reviewItems = () => irregularVerbs.filter(verb => itemNeedsReview(progress[verb.id]));

  function updateItem(id, updater) {
    setProgress(prev => ({ ...prev, [id]: { ...updater(prev[id] || {}), updatedAt: new Date().toISOString() } }));
  }
  const markSeen = id => updateItem(id, item => ({ ...item, seenCount: (item.seenCount || 0) + 1 }));
  const markCorrect = id => updateItem(id, item => ({ ...item, correctCount: (item.correctCount || 0) + 1, lastCorrect: true, isHard: false }));
  const markWrong = id => updateItem(id, item => ({ ...item, wrongCount: (item.wrongCount || 0) + 1, lastCorrect: false, isHard: true }));
  const markResult = (id, correct) => (correct ? markCorrect(id) : markWrong(id));

  const records = useMemo(() => {
    const items = Object.values(progress);
    return [
      ['練習過', items.filter(item => (item?.seenCount || 0) + (item?.correctCount || 0) + (item?.wrongCount || 0) > 0).length],
      ['需要複習', items.filter(itemNeedsReview).length],
      ['已收藏', items.filter(item => item?.starred).length]
    ];
  }, [progress]);

  const panels = [
    { id: 'list', title: '動詞列表', render: ({ selection }) => <VerbListPanel selection={selection} progress={progress} speak={speak}/> },
    { id: 'voice', title: '語音設定', render: () => <VoiceSettings voices={voices} voice={voice} onVoice={setVoice} rate={rate} onRate={setRate} pitch={pitch} onPitch={setPitch} autoSpeak={autoSpeak} onAutoSpeak={setAutoSpeak} speak={speak}/> }
  ];

  function flagButtons(verb) {
    const item = progress[verb.id] || {};
    return <>
      <button type="button" className="lc-flag" aria-label={item.starred ? '取消收藏' : '收藏'} aria-pressed={!!item.starred} onClick={() => updateItem(verb.id, current => ({ ...current, starred: !current.starred }))}><Star size={16} fill={item.starred ? 'currentColor' : 'none'}/></button>
      <button type="button" className="lc-flag" aria-pressed={!!item.isHard} onClick={() => updateItem(verb.id, current => ({ ...current, isHard: !current.isHard }))}>複習</button>
    </>;
  }

  function renderQuestion({ key, item: verb, isLast, report, next, prev, selection, review }) {
    const practice = review ? 'flash' : selection.practice;
    if (practice === 'flash') {
      const canClear = review || selection.only === 'wrong' || selection.only === 'hard';
      return <FlipCard
        key={key}
        tag={getTypeMeta(verb.type).label}
        level={verb.level}
        actions={flagButtons(verb)}
        front={<div className="calm-word-block">
          <AutoSpeak enabled={autoSpeak} text={verb.infinitive} speak={speak}/>
          <p className="calm-word" data-size={wordSize(verb.infinitive)} lang="de">{verb.infinitive}</p>
          <p className="lc-sub is-center">{verb.meaningZh}</p>
          <AudioPill onClick={() => speak(verb.infinitive)} label="播放動詞發音"/>
        </div>}
        back={<div className="calm-answer">
          <p className="lc-sentence is-center" lang="de">{verb.infinitive}</p>
          <p className="lc-sub is-center">{verb.meaningZh}</p>
          <VerbForms verb={verb} speak={speak}/>
          <div className="calm-example"><p lang="de">{verb.example} <SpeakButton small label="播放例句" onSpeak={() => speak(verb.example)}/></p></div>
        </div>}
        footer={<div className={`calm-actions${canClear ? ' calm-actions-two' : ' lc-single'}`}>
          {canClear && <button type="button" className="calm-rate" onClick={() => { markCorrect(verb.id); next(); }}>已掌握，移出複習</button>}
          <button type="button" className="calm-rate" data-tone="know" onClick={next}>{isLast ? '看結果' : '下一張'}</button>
        </div>}
        onFirstReveal={() => { markSeen(verb.id); report(null, ''); }}
        isLast={isLast}
        onNext={next}
        onPrev={prev}
      />;
    }
    if (practice === 'typing') {
      return <TypingCard key={key} verb={verb} level={verb.level} speak={speak} actions={flagButtons(verb)} isLast={isLast} onNext={next} onPrev={prev}
        onResult={correct => { report(correct, `${verb.infinitive} – ${verb.praeteritum} – ${verb.perfekt}`); markResult(verb.id, correct); }}/>;
    }
    const isAux = practice === 'aux';
    const answer = isAux ? verb.auxiliary : verb.present3rd;
    const options = isAux ? ['hat', 'ist'] : [verb.present3rd, ...shuffle(MODAL_FORMS.filter(form => form !== verb.present3rd)).slice(0, 3)];
    const label = isAux ? `${verb.infinitive} → ${verb.perfekt}` : `${verb.infinitive} → er ${verb.present3rd}`;
    return <ChoiceCard
      key={key}
      tag={PRACTICE_LABELS[practice]}
      level={verb.level}
      actions={flagButtons(verb)}
      hint={isAux ? 'Perfekt 要用 haben 還是 sein？' : 'er／sie／es 的現在式是？'}
      prompt={() => <>
        <p className="lc-sentence is-center" lang="de">{isAux ? `${verb.infinitive} · ${splitPerfekt(verb.perfekt).participle}` : verb.infinitive}</p>
        <p className="lc-sub is-center">{verb.meaningZh}</p>
        <div className="lc-center"><AudioPill onClick={() => speak(verb.infinitive)} label="播放動詞發音"/></div>
      </>}
      options={options}
      answer={answer}
      wrongTitle={answerTitle(answer)}
      solved={verb.example}
      onSpeak={() => speak(verb.example)}
      extra={<>
        <p className="lc-rule" lang="de">{label}</p>
        {!isAux && <VerbForms verb={verb} speak={speak}/>}
      </>}
      isLast={isLast}
      onPrev={prev}
      onSkip={next}
      onNext={next}
      onChoose={(_, correct) => { report(correct, label); markResult(verb.id, correct); }}
    />;
  }

  return <>
    {speechMessage && <p role="status" className="speech-toast">{speechMessage}</p>}
    <LessonApp
      lessonKey="l3"
      title="不規則動詞"
      blurb="Infinitiv、Präteritum、Perfekt 三態一起記。"
      filters={FILTERS}
      itemsFor={itemsFor}
      reviewItems={reviewItems}
      records={records}
      panels={panels}
      featuredPanels={['list']}
      unit={selection => (selection.practice === 'flash' ? '張' : '題')}
      isSequential={selection => selection.practice === 'flash' && selection.order === 'seq'}
      renderQuestion={renderQuestion}
    />
  </>;
}

function AutoSpeak({ enabled, text, speak }) {
  useEffect(() => {
    if (!enabled) return undefined;
    const timer = setTimeout(() => speak(text), 180);
    return () => clearTimeout(timer);
  }, [enabled, text]);
  return null;
}
