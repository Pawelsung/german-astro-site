import React from 'react';
import { wordParts } from '../../lib/wordParts.mjs';

// What a prefixed verb is made of and which other verbs come from the same one, closed until asked for. Nothing for
// words without a judged family. `data` is site/families.json, null when it could not be loaded.
export default function WordParts({ data, id }) {
  const parts = wordParts(data, id);
  if (!parts) return null;
  const { prefix, sense, part, others, base, baseMeaning, family } = parts;
  return (
    <div className="vocab-extras word-parts">
      {/* Enter opens it here instead of going on to the next card; once clicked, the key goes on again. */}
      <details onKeyDown={event => { if (event.key === 'Enter') event.stopPropagation(); }}>
        <summary onClick={event => { if (event.detail > 0) event.currentTarget.blur(); }}>{prefix ? '字的組成' : '同家族的字'}</summary>
        {prefix && (
          <>
            <p className="word-parts-sum"><strong lang="de">{prefix}-</strong> ＋ <strong lang="de">{base}</strong>（{baseMeaning}）</p>
            <p><span lang="de">{prefix}-</span> {part ? `在「${part}」這個意思裡` : '在這裡'}：<strong>{sense}</strong></p>
            {others.length > 0 && <p className="calm-note"><span lang="de">{prefix}-</span> 也常表示：{others.join('；')}</p>}
          </>
        )}
        {family.length > 0 && (
          <>
            {prefix && <p className="word-parts-label">同家族的字</p>}
            <dl>{family.map(({ id: other, word, meaning }) => <React.Fragment key={other}><dt lang="de">{word}</dt><dd>{meaning}</dd></React.Fragment>)}</dl>
          </>
        )}
      </details>
    </div>
  );
}
