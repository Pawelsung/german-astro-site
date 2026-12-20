import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { PROGRESS_EVENT, readMastery } from '../lib/mindmapProgress.js';

// The list of every mind map, by topic, with how many of each map's words are already known.
export default function MindMapIndex({ topics }) {
  const [mastery, setMastery] = useState(() => () => 'new');
  useEffect(() => {
    const refresh = () => setMastery(() => readMastery());
    refresh();
    window.addEventListener(PROGRESS_EVENT, refresh);
    return () => window.removeEventListener(PROGRESS_EVENT, refresh);
  }, []);
  const total = topics.reduce((sum, topic) => sum + topic.maps.length, 0);

  return (
    <div className="calm-page mm">
      <header className="calm-bar">
        <div className="calm-bar-side"><a className="calm-icon" href="/" aria-label="回首頁"><ArrowLeft size={22} /></a></div>
        <div className="calm-bar-center">主題心智圖</div>
        <div className="calm-bar-side calm-bar-end" />
      </header>
      <main className="mm-main mm-index">
        <div className="mm-intro">
          <div>
            <h1>主題心智圖</h1>
            <p className="mm-count">{total} 張圖。先看一整組字的關係，再把不會的加入今日複習。</p>
          </div>
        </div>
        {topics.map(topic => (
          <section key={topic.topic} className="mm-topic">
            <h2>{topic.label}</h2>
            <ul className="mm-cards">
              {topic.maps.map(map => {
                const inReview = map.ids.filter(id => mastery(id) !== 'new').length;
                const started = map.ids.filter(id => !['new', 'queued'].includes(mastery(id))).length;
                const learned = map.ids.filter(id => mastery(id) === 'learned').length;
                return (
                  <li key={map.slug}>
                    <a className="mm-card" href={`/mindmap/${map.slug}`}>
                      <span className="mm-card-de" lang="de">{map.de}</span>
                      <span className="mm-card-zh">{map.zh}</span>
                      <span className="mm-card-meter" role="img" aria-label={`${map.count} 個字，已加入複習 ${inReview} 個，已熟 ${learned} 個`}>
                        <i style={{ width: `${(started / Math.max(1, map.ids.length)) * 100}%` }} />
                        <i className="is-learned" style={{ width: `${(learned / Math.max(1, map.ids.length)) * 100}%` }} />
                      </span>
                      <span className="mm-card-count">{map.count} 個字{inReview > 0 ? `・複習中 ${inReview}・已熟 ${learned}` : ''}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </main>
    </div>
  );
}
