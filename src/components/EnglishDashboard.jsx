import React, { useEffect, useState } from 'react';
import TodayCard from './TodayCard.jsx';
import { readEnglishCards } from '../lib/englishCards';
import { readEnglishSnapshot } from '../lib/englishReview';
import { onProgressChange } from '../lib/progressEvents';
import { NO_CARDS, nextDueText } from '../lib/savedReview.mjs';

function cardText(today) {
  if (!today) return { headline: '今日複習', subline: '\u00a0', cta: '開始複習' };
  const { cards, done, left, again, total, more, nextIn } = today;
  if (!cards) return { headline: NO_CARDS.title, subline: NO_CARDS.body };
  if (left) return { headline: `今日複習 ${total} 張`, subline: done ? `已完成 ${done} 張，還剩 ${left} 張。` : '看字、想一下、翻開，一次一個就好。', cta: done ? '繼續複習' : '開始複習' };
  // Only cards missed earlier today are left, waiting for their second look.
  if (again) return { headline: `還有 ${again} 張要再看一次`, subline: `已完成 ${done} 張，剛才不會的再看一次。`, cta: '繼續複習' };
  return {
    headline: done ? '今天完成了' : '今天沒有要複習的',
    subline: `${done ? `已複習 ${done} 張。` : ''}${more ? '想多做可以繼續。' : nextDueText(nextIn)}` || '\u00a0',
    cta: more ? '再做幾張' : ''
  };
}

export default function EnglishDashboard() {
  // Empty until mounted, like LearningDashboard, so the server render matches.
  const [today, setToday] = useState(null);
  useEffect(() => {
    const refresh = () => setToday(readEnglishSnapshot(readEnglishCards()));
    refresh();
    return onProgressChange(refresh);
  }, []);
  return (
    <TodayCard {...cardText(today)} done={today?.done ?? 0} goal={today ? today.total : 15} href="/en/review/">
      {today?.cards > 0 && <span>收藏共 {today.cards} 張，解釋由 AI 產生，未經校對。</span>}
    </TodayCard>
  );
}
