import React, { useEffect, useState } from 'react';
import { LANGUAGES, rememberLanguage } from '../lib/siteLanguage.mjs';
import { onProgressChange } from '../lib/progressEvents';
import { readTodayReview } from '../lib/todayReview';
import { readEnglishCards } from '../lib/englishCards';
import { readEnglishSnapshot } from '../lib/englishReview';

// How many cards each language still has today, counted apart. The English ones are this device's copy.
async function readCounts() {
  const german = readTodayReview();
  return { de: Math.max(0, german.goal - german.done), en: readEnglishSnapshot((await readEnglishCards()) || []).left };
}

// 德文｜英文. Shown on both home pages and once a review round is over, never while a card is on screen, and only to
// invited accounts (global.css hides it otherwise).
export default function LanguageSwitch({ current }) {
  // Empty until mounted, so the server render and the first client render match.
  const [counts, setCounts] = useState({});
  useEffect(() => {
    let latest = 0;
    const refresh = async () => {
      const mine = ++latest;
      const next = await readCounts();
      if (mine === latest) setCounts(next);
    };
    refresh();
    const stop = onProgressChange(refresh);
    return () => { latest++; stop(); };
  }, []);

  return (
    <nav className="lang-switch" aria-label="學習語言">
      {LANGUAGES.map(({ id, label, href }) => (
        <a key={id} href={href} aria-current={id === current ? 'true' : undefined} onClick={() => rememberLanguage(id)}>
          {label}
          {counts[id] > 0 && <><b aria-hidden="true">{counts[id]}</b><span className="sr-only">，今天還有 {counts[id]} 個</span></>}
        </a>
      ))}
    </nav>
  );
}
