import { findClozeTarget } from './vocabPractice.mjs';
import { scatterHash } from './reviewStore.mjs';
export const POS_LABELS = { noun: '名詞', verb: '動詞', adjective: '形容詞', adverb: '副詞', 'adverb/connector': '副詞／連接詞', connector: '連接詞', conjunction: '連接詞', preposition: '介系詞', phrase: '片語', pronoun: '代名詞', determiner: '冠詞類', particle: '語氣詞', numeral: '數詞', contraction: '縮合詞', other: '其他' };
export const wordKey = word => [word.article || '', word.word || '', word.meaning || word.translationZh || ''].map(s => String(s).trim().normalize('NFC')).join('|');
export function normalizeVocabulary(input) {
  let items = input;
  if (Array.isArray(input?.lessons)) items = input.lessons.flatMap((lesson, groupOrder) => (lesson.vocabulary || []).map(w => ({ ...w, lesson: w.lesson || lesson.lesson, lessonTitle: w.lessonTitle || lesson.title, category: w.category || w.lessonTag || lesson.lessonTag, source: w.source || input.meta?.name, groupOrder })));
  else if (!Array.isArray(input)) items = input?.words || input?.vocabulary;
  if (!Array.isArray(items)) throw new Error('請匯入單字陣列或含 lessons 的 JSON 字庫。');
  const seen = new Set();
  return items.filter(w => w && typeof w === 'object').map(w => {
    const category = String(w.category || w.lessonTag || '未分類');
    const match = category.match(/Lektion\s*(\d+)\s*[｜|]?\s*(.*)/i);
    const article = String(w.article || '').trim().toLowerCase();
    return { ...w, article, word: String(w.word || '').trim(), meaning: String(w.meaning || w.translationZh || '').trim(), example: String(w.example || w.exampleDe || ''), exampleZh: String(w.exampleZh || w.exampleTranslationZh || ''), category, lesson: Number(w.lesson || match?.[1]) || null, lessonTitle: String(w.lessonTitle || match?.[2] || ''), pos: w.pos || (['der','die','das'].includes(article) ? 'noun' : 'other'), errors: Math.max(0, Number(w.errors) || 0), starred: !!w.starred };
  }).filter(w => {
    if (!w.word || !w.meaning || seen.has(wordKey(w))) return false;
    seen.add(wordKey(w)); return true;
  });
}
export function mergeVocabularyProgress(incoming, saved) {
  const byKey = new Map();
  const byId = new Map();
  for (const w of saved) {
    const put = (map, key) => {
      if (key && (!map.has(key) || (w.updatedAt || '') >= (map.get(key).updatedAt || ''))) map.set(key, w);
    };
    put(byKey, wordKey(w));
    put(byId, w.id);
  }
  return incoming.map(w => {
    const matches = [w.id, ...(w.legacyIds || [])].map(id => byId.get(id))
      .concat([wordKey(w), ...(w.legacyKeys || [])].map(key => byKey.get(key))).filter(Boolean);
    const old = matches.reduce((latest, item) => {
      if (!latest) return item;
      // Pre-timestamp backups cannot tell us which version cleared a field. Preserve
      // their accumulated state conservatively, without double-counting duplicates.
      if (!latest.updatedAt && !item.updatedAt) return { ...latest, ...item,
        errors: Math.max(latest.errors || 0, item.errors || 0),
        starred: !!(latest.starred || item.starred),
        seen: Math.max(latest.seen || 0, item.seen || 0),
        attempts: Math.max(latest.attempts || 0, item.attempts || 0),
        correct: Math.max(latest.correct || 0, item.correct || 0) };
      return (item.updatedAt || '') >= (latest.updatedAt || '') ? item : latest;
    }, null);
    if (!old) return { ...w, seen: w.seen || 0, attempts: w.attempts || 0, correct: w.correct || 0, updatedAt: w.updatedAt };
    const latest = (old.updatedAt || '') >= (w.updatedAt || '') ? old : w;
    return { ...w, errors: latest.errors || 0, starred: !!latest.starred, seen: latest.seen || 0, attempts: latest.attempts || 0, correct: latest.correct || 0, updatedAt: latest.updatedAt };
  });
}
export function chaptersFor(words) {
  const chapters = new Map();
  for (const w of words) {
    const key = w.lesson ? String(w.lesson) : w.category;
    if (!chapters.has(key)) chapters.set(key, { key, label: w.lesson ? `第 ${w.lesson} 課 · ${w.lessonTitle || w.category}` : w.category, count: 0, order: w.groupOrder ?? Infinity });
    chapters.get(key).count++;
  }
  // grouped files keep their own group order (e.g. ★★★ before ★); flat lists sort by name
  return [...chapters.values()].sort((a,b) => (a.order - b.order) || a.key.localeCompare(b.key, 'zh-TW', { numeric: true })).map(({ order, ...c }) => c);
}
export function filterVocabulary(words, { chapter = 'all', filter = 'all', mode = 'learn', query = '' } = {}) {
  const q = query.trim().toLocaleLowerCase('de');
  return words.filter(w => (chapter === 'all' || String(w.lesson || w.category) === chapter) && (filter !== 'review' || w.errors > 0) && (filter !== 'starred' || w.starred) && (filter !== 'underlined' || w.underlined === true) && (mode !== 'article' || ['der','die','das'].includes(w.article)) && (mode !== 'cloze' || findClozeTarget(w)) && (!q || `${w.article} ${w.word} ${w.altArticle ? `${w.altArticle} ${w.word} ` : ''}${w.meaning}`.toLocaleLowerCase('de').includes(q)));
}
// The graded banks are listed by the alphabet, where words that look alike sit side by side and give each other away.
// Practice takes each of their groups in a fixed mixed order; the groups, their names and the dictionary stay as they are.
export function practiceOrder(words, { preset = '', mode = 'learn' } = {}) {
  if (mode === 'list' || !String(preset).startsWith('level-')) return words;
  const groups = new Map();
  for (const word of words) if (!groups.has(word.category)) groups.set(word.category, groups.size);
  return words.map(word => [word, groups.get(word.category), scatterHash(word.id || wordKey(word))])
    .sort((a, b) => a[1] - b[1] || a[2] - b[2] || (wordKey(a[0]) < wordKey(b[0]) ? -1 : 1)).map(([word]) => word);
}
export function articleExplanation(word) {
  // Nominalized adjectives and participles (der/die Angestellte) follow the person, not a free choice.
  if (word.article === 'der' && word.altArticle === 'die') return `指男性用 der，指女性用 die：${word.article} ${word.word}、${word.altArticle} ${word.word}。這類字是形容詞或分詞變成的名詞。`;
  if (word.altArticle) return `${word.article} 和 ${word.altArticle} 都對。把「${word.article} ${word.word}」和「${word.altArticle} ${word.word}」都當作一個單位記憶，不能只由中文意思推算性別。`;
  if (word.article === 'die' && /(ung|heit|keit|schaft|tion|tät)$/.test(word.word)) return '這類字尾通常是陰性名詞，使用 die。請連同例句一起記憶。';
  if (word.article === 'das' && /(chen|lein)$/.test(word.word)) return '這個指小詞字尾使用中性冠詞 das。';
  return `把「${word.article} ${word.word}」當作一個單位記憶，不能只由中文意思推算性別。`;
}

const RETIRED_SCHRITTE = new Set(['enhanced', 'supplement', 'nouns', 'hidden-advanced', 'underlined'].map(s => `schritte-b1-1-${s}`));
// Pure, idempotent UI migration. Word/review storage keys never change.
export function migrateVocabularyUI(ui = {}) {
  if (!ui || typeof ui !== 'object' || Array.isArray(ui)) return {};
  if (!RETIRED_SCHRITTE.has(ui.preset)) return { ...ui };
  return { ...ui, preset: 'schritte-b1-1', index: 0,
    chapter: ui.chapter === 'all' || /^[1-7]$/.test(String(ui.chapter)) ? String(ui.chapter) : 'all',
    filter: ui.preset === 'schritte-b1-1-underlined' ? 'underlined' : (['all', 'review', 'starred', 'underlined'].includes(ui.filter) ? ui.filter : 'all') };
}
