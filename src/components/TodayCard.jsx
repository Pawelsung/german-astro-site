import React, { useEffect, useState } from 'react';
import { ArrowRight, Flame } from 'lucide-react';

function greeting(date) {
  const hour = date.getHours();
  if (hour < 5) return '夜深了，還在努力';
  if (hour < 11) return '早安';
  if (hour < 14) return '午安';
  if (hour < 18) return '下午好';
  return '晚安';
}

// The one big card at the top of both home pages: today's review and the button that starts it.
// `cta` is a link's text (with href), or { label, onClick, disabled } for a button; `above` sits right over it.
export default function TodayCard({ headline, subline, streak = 0, done = 0, goal = 0, href, cta, above, children }) {
  const [hello, setHello] = useState('\u00a0');
  useEffect(() => { setHello(greeting(new Date())); }, []);
  const percent = Math.min(100, Math.round((done / goal) * 100));
  return (
    <section className="today-card">
      <div className="today-top">
        <p>{hello}</p>
        {streak > 0 && <span className="today-streak"><Flame size={15} />{streak} 天</span>}
      </div>
      <h1>{headline}</h1>
      <p className="today-sub">{subline}</p>
      {goal > 0 && <div className="today-bar" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(done, goal)} aria-label="今日複習進度"><span style={{ transform: `scaleX(${percent / 100})` }} /></div>}
      {above}
      {cta && (cta.label
        ? <button type="button" className="today-cta" onClick={cta.onClick} disabled={cta.disabled}>{cta.label}</button>
        : <a href={href} className="today-cta">{cta}<ArrowRight size={18} /></a>)}
      {/* Always rendered so the card keeps its height while the saved progress loads. */}
      <div className="today-more">{children}</div>
    </section>
  );
}
