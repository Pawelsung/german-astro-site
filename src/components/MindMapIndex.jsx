import React, { useEffect, useRef, useState } from 'react';
import { Search, X, ArrowLeft } from 'lucide-react';
import { PROGRESS_EVENT, readMastery } from '../lib/mindmapProgress.js';
import { mapStats } from '../lib/mindmapStats.mjs';
import { searchMaps } from '../lib/mindmapSearch.mjs';

// The list of every mind map, by topic, with how many of each map's words are already known.
export default function MindMapIndex({ topics }) {
  const input = useRef(null);
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get('q') || '');
  const updateQuery = value => {
    setQuery(value);
    const url = new URL(window.location.href);
    if (value.trim()) url.searchParams.set('q', value.trim());
    else url.searchParams.delete('q');
    window.history.replaceState(window.history.state, '', url);
  };
  const results = searchMaps(topics, query);
  const suffix = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : '';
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
        <div className="mm-search" role="search">
          <Search size={19} aria-hidden="true" />
          <input ref={input} type="text" enterKeyHint="search" aria-label="搜尋主題、德文或中文" placeholder="搜尋主題、德文或中文"
            value={query} onChange={event => updateQuery(event.target.value)}
            onKeyDown={event => { if (event.key === 'Escape' && !event.nativeEvent.isComposing) updateQuery(''); }} />
          {query && <button type="button" aria-label="清除搜尋" onClick={() => { updateQuery(''); input.current.focus(); }}><X size={18} aria-hidden="true" /></button>}
        </div>
        <p role="status" className="mm-count">{suffix && (results.length
          ? `找到 ${results.reduce((sum, topic) => sum + topic.maps.length, 0)} 張圖。`
          : '找不到符合的心智圖，試試更短的關鍵字。')}</p>
        {results.map(topic => (
          <section key={topic.topic} className="mm-topic">
            <h2>{topic.label}</h2>
            <ul className="mm-cards">
              {topic.maps.map(map => {
                const { inReview, started, learned } = mapStats(map.ids, mastery);
                return (
                  <li key={map.slug} className="mm-result">
                    <a className="mm-card" href={`/mindmap/${map.slug}${suffix}`}>
                      <span className="mm-card-de" lang="de">{map.de}</span>
                      <span className="mm-card-zh">{map.zh}</span>
                      <span className="mm-card-meter" role="img" aria-label={`${map.count} 個字，複習中 ${inReview} 個，已熟 ${learned} 個`}>
                        <i style={{ width: `${(started / Math.max(1, map.ids.length)) * 100}%` }} />
                        <i className="is-learned" style={{ width: `${(learned / Math.max(1, map.ids.length)) * 100}%` }} />
                      </span>
                      <span className="mm-card-count">{map.count} 個字{inReview + learned > 0 ? `・複習中 ${inReview}・已熟 ${learned}` : ''}</span>
                    </a>
                    {map.hits?.map(([id, de, zh]) => (
                      <a key={id} className="mm-hit" href={`/mindmap/${map.slug}${suffix}&word=${encodeURIComponent(id)}`}>
                        <strong lang="de">{de}</strong><span>{zh}</span>
                      </a>
                    ))}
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
