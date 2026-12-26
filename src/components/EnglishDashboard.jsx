import React, { useEffect, useMemo, useReducer, useState } from 'react';
import KindFilter from './KindFilter.jsx';
import SavingSteps from './review/SavingSteps.jsx';
import TodayCard from './TodayCard.jsx';
import { useCardsNotice } from '../hooks/useCardsNotice';
import { useEnglishCards } from '../hooks/useEnglishCards';
import { readEnglishSnapshot } from '../lib/englishReview';
import { onProgressChange } from '../lib/progressEvents';
import { ALL_KINDS, KIND_LABELS, kindIn } from '../lib/savedCards.mjs';
import { nextDueText } from '../lib/savedReview.mjs';

// name: the type picked, or '' for all. done and the goal count every type, so with a filter on the big number is
// what is left of that type and never the day's total.
function cardText({ done, left, again, total, more, nextIn }, name) {
  const soFar = !done ? '' : name ? `今天各類型共完成 ${done} 張。` : `已完成 ${done} 張。`;
  if (left) {
    return {
      headline: name ? `${name}還有 ${left} 張` : `今日複習 ${total} 張`,
      subline: !done ? '看字、想一下、翻開，一次一個就好。' : name ? soFar : `已完成 ${done} 張，還剩 ${left} 張。`,
      cta: done ? '繼續複習' : '開始複習'
    };
  }
  // Only cards missed earlier today are left, waiting for their second look.
  if (again) return { headline: `還有 ${again} 張要再看一次`, subline: `${soFar}剛才不會的再看一次。`, cta: '繼續複習' };
  return {
    headline: name ? `${name}都複習完了` : done ? '今天完成了' : '今天沒有要複習的',
    subline: `${name ? soFar : done ? `已複習 ${done} 張。` : ''}${more ? '想多做可以繼續。' : nextDueText(nextIn)}` || '\u00a0',
    cta: more ? '再做幾張' : ''
  };
}

export default function EnglishDashboard() {
  const saved = useEnglishCards();
  const notice = useCardsNotice(saved);
  const [picked, setPicked] = useState(ALL_KINDS);
  const [version, refresh] = useReducer(count => count + 1, 0);
  useEffect(() => onProgressChange(refresh), []);

  const { cards } = saved;
  const kind = kindIn(cards, picked);
  // version: the record is read again whenever it may have changed.
  const today = useMemo(() => (cards.length ? readEnglishSnapshot(cards, kind) : null), [cards, kind, version]);

  if (notice) {
    return (
      <TodayCard headline={notice.title} subline={notice.body} cta={notice.button} above={<SavingSteps {...notice} />}>
        {notice.failed && <p role="alert" className="lf-field-error">{notice.failed}</p>}
        {notice.action !== 'open' && <a href="/">回德文首頁</a>}
      </TodayCard>
    );
  }
  const text = today ? cardText(today, KIND_LABELS[kind] || '') : { headline: '今日複習', subline: '讀取收藏中…', cta: '開始複習' };
  return (
    <TodayCard
      {...text}
      done={today?.done ?? 0}
      goal={today ? today.total : 15}
      href={kind === ALL_KINDS ? '/en/review/' : `/en/review/?kind=${kind}`}
      above={today && <KindFilter cards={cards} value={kind} onChange={setPicked} />}
    >
      {today && <span>{KIND_LABELS[kind] || '收藏'}共 {today.cards} 張，解釋由 AI 產生，未經校對。</span>}
      {saved.stale && <>
        <span role="status">連不上 LangLoop，先用上次讀到的收藏。</span>
        <button type="button" className="calm-link" onClick={saved.retry}>{saved.busy ? '讀取中…' : '再試一次'}</button>
      </>}
    </TodayCard>
  );
}
