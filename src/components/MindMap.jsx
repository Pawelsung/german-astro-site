import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Clock3, X } from 'lucide-react';
import SpeakButton from './lesson/SpeakButton.jsx';
import { useGermanSpeech } from '../hooks/useGermanSpeech';
import { GENDER_LABELS, nounGender } from '../lib/grammarColors.mjs';
import { learnFromMap } from '../lib/reviewBridge.js';
import { MASTERY_LABELS, MASTERY_STEPS, PROGRESS_EVENT, readMastery } from '../lib/mindmapProgress.js';
import { mapStats } from '../lib/mindmapStats.mjs';

// Wide-screen canvas, in SVG user units. Narrow screens ignore these and show the same branches as a list.
const W = 1200;
const MIN_H = 560;
const PAD = 40;
const HUB_X = { left: 408, right: 792 };
const LEAF_X = { left: 318, right: 882 };
const HUB_HALF = 66;
const LEAF_STEP = 38;
const BRANCH_MIN = 78;
const BRANCH_GAP = 34;
const TONES = ['sky', 'rose', 'teal', 'emerald', 'violet', 'amber'];

// Long compounds get a smaller size inside the fixed-width centre and branch nodes.
const nodeSize = text => {
  const longest = Math.max(...String(text).split(/[\s-]+/).map(part => part.length));
  return longest >= 13 ? 'xlong' : longest >= 10 ? 'long' : undefined;
};

const pct = (value, total) => `${(value / total) * 100}%`;
const curve = (x1, y1, x2, y2) => `M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`;
const branchHeight = branch => Math.max(BRANCH_MIN, branch.words.length * LEAF_STEP);
const sideHeight = list => list.reduce((sum, branch) => sum + branchHeight(branch), 0) + BRANCH_GAP * Math.max(0, list.length - 1);

// Branches alternate left and right; each side is stacked by how many words it holds and centred on the canvas.
function layoutMap(branches) {
  const toned = branches.map((branch, i) => ({ ...branch, tone: TONES[i % TONES.length], side: i % 2 ? 'right' : 'left' }));
  const sides = { left: toned.filter(b => b.side === 'left'), right: toned.filter(b => b.side === 'right') };
  const height = Math.max(MIN_H, sideHeight(sides.left) + PAD * 2, sideHeight(sides.right) + PAD * 2);
  const hubY = new Map();
  for (const list of Object.values(sides)) {
    let y = (height - sideHeight(list)) / 2;
    for (const branch of list) {
      hubY.set(branch, y + branchHeight(branch) / 2);
      y += branchHeight(branch) + BRANCH_GAP;
    }
  }
  return {
    height,
    center: { x: W / 2, y: height / 2 },
    branches: toned.map(branch => {
      const y = hubY.get(branch);
      return {
        ...branch,
        sign: branch.side === 'left' ? -1 : 1,
        hubPos: { x: HUB_X[branch.side], y },
        leaves: branch.words.map((word, i) => ({ word, x: LEAF_X[branch.side], y: y + (i - (branch.words.length - 1) / 2) * LEAF_STEP }))
      };
    })
  };
}

const CARD_W = 320;

// Where the selected word's card goes on the canvas: beside the word, on its inner edge, above it in the lower part of the map.
function cardPlace(id, map, { height, center, branches }) {
  let spot = map.center?.id === id ? { ...center, kind: 'center', gap: 82 } : null;
  for (const branch of branches) {
    if (branch.hub?.id === id) spot = { ...branch.hubPos, kind: 'hub', gap: 40 };
    const leaf = branch.leaves.find(item => item.word.id === id);
    if (leaf) spot = { x: leaf.x, y: leaf.y, kind: branch.side, gap: 22 };
  }
  if (!spot) return null;
  const x = pct(spot.x, W);
  const above = spot.y > height * 0.5;
  const left = spot.kind === 'left' ? `max(0px, calc(${x} - ${CARD_W}px))`
    : spot.kind === 'right' ? `min(calc(100% - ${CARD_W}px), ${x})`
    : `calc(${x} - ${CARD_W / 2}px)`;
  return { left, top: `calc(${pct(spot.y, height)} ${above ? '-' : '+'} ${spot.gap}px)`, transform: above ? 'translateY(-100%)' : undefined, width: CARD_W };
}

function Mastery({ status }) {
  return (
    <span className="mm-mastery" data-step={MASTERY_STEPS[status]} role="img" aria-label={MASTERY_LABELS[status]} title={MASTERY_LABELS[status]}>
      {status === 'queued' ? <Clock3 size={14} aria-hidden="true" /> : <><i /><i /><i /></>}
    </span>
  );
}

function Detail({ entry, status, onSpeak, onClose }) {
  const gender = nounGender(entry);
  return (
    <div className="mm-detail-body">
      <div className="mm-detail-head">
        <p className="mm-detail-word" lang="de">
          {entry.article && <span className={`g-${gender}`}>{entry.article} </span>}{entry.word}
        </p>
        <span className="mm-detail-actions">
          <SpeakButton small label={`播放 ${entry.word}`} onSpeak={() => onSpeak(entry.word)} />
          {onClose && <button type="button" className="mm-detail-close" aria-label="關閉" onClick={onClose}><X size={18} aria-hidden="true" /></button>}
        </span>
      </div>
      <p className="mm-detail-meta">
        <span>{entry.level}</span>
        {entry.article && <span>{GENDER_LABELS[gender]}</span>}
        {entry.plural && gender !== 'pl' && <span lang="de">{entry.plural}</span>}
        {entry.review && <span>{MASTERY_LABELS[status]}</span>}
      </p>
      {entry.forms && <p className="mm-detail-forms" lang="de">{entry.forms.join(' · ')}</p>}
      <p className="mm-detail-meaning">{entry.meaning}</p>
      {entry.exampleDe && (
        <div className="mm-detail-example">
          <p lang="de">{entry.exampleDe}</p>
          <p className="mm-detail-example-zh">{entry.exampleZh}</p>
          <SpeakButton small label="播放例句" onSpeak={() => onSpeak(entry.exampleDe)} />
        </div>
      )}
    </div>
  );
}

export default function MindMap({ map }) {
  const params = new URLSearchParams(window.location.search);
  const entries = [map.center, ...map.branches.flatMap(branch => [branch.hub, ...branch.words])].filter(Boolean);
  const [mode, setMode] = useState(() => params.has('hideDe') ? 'hideDe' : params.has('hideZh') ? 'hideZh' : null);
  const hideZh = mode === 'hideZh';
  const hideDe = mode === 'hideDe';
  const [selected, setSelected] = useState(() => mode ? null : entries.find(entry => entry.id === params.get('word')) || null);
  const search = params.get('q') ? `?q=${encodeURIComponent(params.get('q'))}` : '';
  const pagerSuffix = search + (mode ? `${search ? '&' : '?'}${mode}=1` : '');
  const toggleMode = target => {
    const next = target === mode ? null : target;
    const url = new URL(window.location.href);
    for (const key of ['hideZh', 'hideDe', 'word']) url.searchParams.delete(key);
    if (next) url.searchParams.set(next, '1');
    window.history.replaceState(window.history.state, '', url);
    setSelected(null);
    setMode(next);
  };
  const canvas = useRef(null);
  useEffect(() => {
    const trigger = canvas.current.querySelector('[aria-pressed="true"]');
    trigger?.focus({ preventScroll: true });
    trigger?.scrollIntoView({ block: 'center' });
  }, []);
  const closeCard = () => {
    canvas.current.querySelector('[aria-pressed="true"]')?.focus();
    setSelected(null);
  };
  const handleKeys = event => {
    if (!selected) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeCard();
      return;
    }
    if (event.key !== 'Tab') return;
    const card = canvas.current.querySelector('.mm-detail-canvas');
    if (!card.offsetWidth) return; // Inline cards already follow their word in the tab order.
    const trigger = canvas.current.querySelector('[aria-pressed="true"]');
    const controls = card.querySelectorAll('button');
    if (!event.shiftKey && event.target === trigger) {
      event.preventDefault();
      controls[0].focus();
    } else if (event.shiftKey && event.target === controls[0]) {
      event.preventDefault();
      trigger.focus();
    } else if (!event.shiftKey && event.target === controls[controls.length - 1]) {
      // Let the browser continue from the original word to the next focusable element.
      closeCard();
    }
  };
  const [mastery, setMastery] = useState(() => () => 'new');
  const [addState, setAddState] = useState({ busy: false, added: null });
  const { speak, speechMessage } = useGermanSpeech();
  const reviewLink = useRef(null);
  useEffect(() => { if (addState.added !== null && addState.added >= 0) reviewLink.current?.focus(); }, [addState]);
  useEffect(() => {
    const refresh = () => setMastery(() => readMastery());
    refresh();
    window.addEventListener(PROGRESS_EVENT, refresh);
    return () => window.removeEventListener(PROGRESS_EVENT, refresh);
  }, []);

  const laidOut = layoutMap(map.branches);
  const { height, center, branches } = laidOut;
  // Only words the review can schedule (entry.review) show a level or can be added.
  const unseen = entries.filter(entry => entry.review && mastery(entry.id) === 'new');
  const { learned, inReview } = mapStats(entries.filter(entry => entry.review).map(entry => entry.id), mastery);
  const outside = entries.filter(entry => !entry.review).length;
  // Group names carry no gender dot, so the legend explains the hollow one only when a word on the map has it.
  const dotted = [map.center, ...map.branches.flatMap(branch => branch.words)].filter(Boolean);
  const pick = entry => setSelected(current => (current?.id === entry.id ? null : entry));
  const statusOfSelected = selected ? mastery(selected.id) : 'new';

  const addUnseen = async () => {
    setAddState({ busy: true, added: null });
    const added = await learnFromMap(unseen.map(entry => entry.id)).catch(() => -1);
    setMastery(() => readMastery());
    setAddState({ busy: false, added });
  };

  const wordButton = (entry, className, sized = false) => (
    <button type="button" className={className} aria-pressed={selected?.id === entry.id} onClick={() => pick(entry)}>
      {!hideDe && entry.article && <span className={`g-dot g-${nounGender(entry)}`} aria-hidden="true" />}
      {!hideDe && <span className="mm-de" lang="de" data-size={sized ? nodeSize(entry.word) : entry.word.length > 20 ? 'compact' : undefined}>{entry.article && <span className={`mm-art g-${nounGender(entry)}`}>{entry.article} </span>}{entry.word}</span>}
      <span className="mm-zh">{entry.meaning}</span>
      {entry.review && <Mastery status={mastery(entry.id)} />}
    </button>
  );
  const inlineDetail = entry => selected?.id === entry.id && (
    <div className="mm-detail mm-detail-inline"><Detail entry={selected} status={statusOfSelected} onSpeak={speak} /></div>
  );

  return (
    <div className="calm-page mm" data-hide-zh={hideZh || undefined} data-hide-de={hideDe || undefined}>
      <header className="calm-bar">
        <div className="calm-bar-side"><a className="calm-icon" href={`/mindmap/${search}`} aria-label="回主題清單"><ArrowLeft size={22} /></a></div>
        <div className="calm-bar-center">{map.topicLabel}</div>
        <div className="calm-bar-side calm-bar-end" />
      </header>
      <main className="mm-main">
        <div className="mm-intro">
          <div>
            <h1>{hideDe ? map.zh : <><span lang="de">{map.de}</span> {!hideZh && <small>{map.zh}</small>}</>}</h1>
            <p className="mm-count">{entries.length} 個字，已熟 {learned} 個。{mode ? '先回想答案，再點字核對。' : '點一個字看例句、聽發音。'}</p>
          </div>
          <div className="mm-tools">
            <button type="button" className="mm-toggle" aria-pressed={hideZh} onClick={() => toggleMode('hideZh')}>
              {hideZh ? '顯示中文' : '遮住中文'}
            </button>
            <button type="button" className="mm-toggle" aria-pressed={hideDe} onClick={() => toggleMode('hideDe')}>
              {hideDe ? '顯示德文' : '遮住德文'}
            </button>
            {unseen.length > 0 && (
              <button type="button" className="mm-add" disabled={addState.busy} onClick={addUnseen}>
                把 {unseen.length} 個還沒學的字加入複習
              </button>
            )}
            {inReview > 0 && <a ref={reviewLink} className="mm-toggle" href="/review/">去今日複習</a>}
            {addState.added !== null && (
              <p className="mm-added" role="status">
                {addState.added > 0 && `已加入 ${addState.added} 個字。`}
                {addState.added === 0 && '這些字都已經在複習裡。'}
                {addState.added < 0 && '沒有加入成功，請再試一次。'}
              </p>
            )}
          </div>
        </div>
        {speechMessage && <p className="mm-added" role="status">{speechMessage}</p>}
        <p className="mm-legend">
          {!hideDe && ['der', 'die', 'das'].map(article => <span key={article}><span className={`g-dot g-${article}`} aria-hidden="true" />{article}</span>)}
          {!hideDe && dotted.some(entry => nounGender(entry) === 'pl') && <span><span className="g-dot g-pl" aria-hidden="true" />{GENDER_LABELS.pl}</span>}
          <span><Mastery status="new" />還沒學</span>
          {entries.some(entry => entry.review && mastery(entry.id) === 'queued') && (
            <span><Mastery status="queued" />已加入待練</span>
          )}
          <span><Mastery status="learning" />學習中</span>
          <span><Mastery status="almost" />快記住了</span>
          <span><Mastery status="learned" />已熟</span>
          {outside > 0 && <span>沒有小點的字不在複習字庫</span>}
        </p>

        <div className="mm-canvas" ref={canvas} onKeyDown={handleKeys} style={{ '--mm-ratio': `${W} / ${height}` }}>
          <svg className="mm-lines" viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" aria-hidden="true">
            {branches.map(branch => (
              <g key={branch.de} data-tone={branch.tone}>
                <path className="mm-trunk" d={curve(center.x + branch.sign * 70, center.y, branch.hubPos.x - branch.sign * HUB_HALF, branch.hubPos.y)} />
                {branch.leaves.map(leaf => (
                  <path key={leaf.word.id} d={curve(branch.hubPos.x + branch.sign * HUB_HALF, branch.hubPos.y, leaf.x, leaf.y)} />
                ))}
              </g>
            ))}
          </svg>

          <div className="mm-center" style={{ left: pct(center.x, W), top: pct(center.y, height) }}>
            {map.center
              ? wordButton(map.center, 'mm-center-node', true)
              : <p className="mm-center-node">{!hideDe && <span className="mm-de" lang="de" data-size={nodeSize(map.de)}>{map.de}</span>}<span className="mm-zh">{map.zh}</span></p>}
            {map.center && inlineDetail(map.center)}
          </div>

          {branches.map(branch => (
            <section key={branch.de} className="mm-branch" data-tone={branch.tone} data-side={branch.side}>
              <div className="mm-hub" style={{ left: pct(branch.hubPos.x, W), top: pct(branch.hubPos.y, height) }}>
                {branch.hub
                  ? <button type="button" className="mm-hub-node" aria-pressed={selected?.id === branch.hub.id} onClick={() => pick(branch.hub)}>
                      {!hideDe && <span lang="de" data-size={nodeSize(branch.de)}>{branch.de}</span>}
                      <span className="mm-hub-meta">
                        <small>{hideDe ? branch.hub.meaning : branch.zh}</small>
                        {branch.hub.review && <Mastery status={mastery(branch.hub.id)} />}
                      </span>
                    </button>
                  : <h2 className="mm-hub-node">{!hideDe && <span lang="de" data-size={nodeSize(branch.de)}>{branch.de}</span>}<small>{branch.zh}</small></h2>}
              </div>
              {branch.hub && inlineDetail(branch.hub)}
              <ul className="mm-leaves">
                {branch.leaves.map(leaf => (
                  <li key={leaf.word.id} style={{ left: pct(leaf.x, W), top: pct(leaf.y, height) }}>
                    {wordButton(leaf.word, 'mm-leaf')}
                    {inlineDetail(leaf.word)}
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <aside className="mm-detail mm-detail-canvas" aria-live="polite" style={selected ? cardPlace(selected.id, map, laidOut) : undefined}>
            {selected && <Detail entry={selected} status={statusOfSelected} onSpeak={speak} onClose={closeCard} />}
          </aside>
        </div>

        {(map.prev || map.next) && (
          <nav className="mm-pager" aria-label="同主題的其他圖">
            {map.prev ? <a href={`/mindmap/${map.prev.slug}${pagerSuffix}`}><ChevronLeft size={18} aria-hidden="true" /><span lang="de">{map.prev.de}</span></a> : <span />}
            {map.next ? <a href={`/mindmap/${map.next.slug}${pagerSuffix}`}><span lang="de">{map.next.de}</span><ChevronRight size={18} aria-hidden="true" /></a> : <span />}
          </nav>
        )}
      </main>
    </div>
  );
}
