import React from 'react';
import { wordParts } from '../../lib/wordParts.mjs';

const wordList = words => (
  <dl>{words.map(({ id, word, meaning }) => <React.Fragment key={id}><dt lang="de">{word}</dt><dd>{meaning}</dd></React.Fragment>)}</dl>
);

// What a prefixed verb or a compound noun is made of and which other words come from the same parts, closed until asked
// for. Nothing for words without a judged family. `data` is site/families.json, null when it could not be loaded.
export default function WordParts({ data, id }) {
  const parts = wordParts(data, id);
  if (!parts) return null;
  const { prefix, sense, part, others, base, baseMeaning, family, compound, nouns } = parts;
  const { first, link, second, hint } = compound || {};
  return (
    <div className="vocab-extras word-parts">
      {/* Enter opens it here instead of going on to the next card; once clicked, the key goes on again. */}
      <details onKeyDown={event => { if (event.key === 'Enter') event.stopPropagation(); }}>
        <summary onClick={event => { if (event.detail > 0) event.currentTarget.blur(); }}>{prefix || compound ? '字的組成' : '同家族的字'}</summary>
        {prefix && (
          <>
            <p className="word-parts-sum"><strong lang="de">{prefix}-</strong> ＋ <strong lang="de">{base}</strong>（{baseMeaning}）</p>
            <p><span lang="de">{prefix}-</span> {part ? `在「${part}」這個意思裡` : '在這裡'}：<strong>{sense}</strong></p>
            {others.length > 0 && <p className="calm-note"><span lang="de">{prefix}-</span> 也常表示：{others.join('；')}</p>}
          </>
        )}
        {compound && (
          <>
            <p className="word-parts-sum">
              <strong lang="de">{first.word}</strong>（{first.sense}）{link && <>＋ <strong lang="de">{link}</strong> </>}＋ <strong lang="de">{second.word}</strong>（{second.sense}）
            </p>
            {hint && <p>{hint}</p>}
            {link && <p className="calm-note"><span lang="de">{link}</span> 是連接字母，沒有意思</p>}
            {first.written && <p className="calm-note"><span lang="de">{first.word}</span> 在這裡寫成 <span lang="de">{first.written}</span>{first.means && `，指${first.means}`}</p>}
            {second.written && <p className="calm-note"><span lang="de">{second.word}</span> 在這裡用複數 <span lang="de">{second.written}</span>{second.means && `，指${second.means}`}</p>}
            {[first, second].filter(one => one.others.length > 0).map(one => (
              <p key={one.word} className="calm-note"><span lang="de">{one.word}</span> 也常表示：{one.others.join('；')}</p>
            ))}
          </>
        )}
        {family.length > 0 && (
          <>
            {prefix && <p className="word-parts-label">同家族的字</p>}
            {wordList(family)}
          </>
        )}
        {nouns.map(list => (
          <React.Fragment key={list.part}>
            <p className="word-parts-label">{list.other && '其他'}有 <span lang="de">{list.part}</span> 的名詞{list.total > list.words.length && `（共 ${list.total} 個，列出較簡單的 ${list.words.length} 個）`}</p>
            {wordList(list.words)}
          </React.Fragment>
        ))}
      </details>
    </div>
  );
}
