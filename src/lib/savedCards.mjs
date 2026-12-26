// Turns LangLoop's word list (生字本, GET /api/words) into review cards. The entries were written by an AI and
// come from another service, so every field is checked here. kind and source may be missing on older entries.
export const KINDS = [
  { id: 'word', label: '單字' },
  { id: 'phrase', label: '片語' },
  { id: 'slang', label: '俚語' }
];
export const KIND_LABELS = Object.fromEntries(KINDS.map(kind => [kind.id, kind.label]));

const text = value => (typeof value === 'string' ? value.trim() : '');
// Review records are stored as comma-separated lines (reviewStore.mjs), so an id must not break one.
const validId = id => typeof id === 'string' && id !== '' && !/[\s,]/.test(id);

function httpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url : null;
  } catch { return null; }
}

function toSource(raw) {
  const url = httpsUrl(raw?.url);
  if (!url) return null;
  const seconds = Number.isFinite(raw.seconds) && raw.seconds > 0 ? Math.floor(raw.seconds) : 0;
  if (seconds && /(^|\.)(youtube\.com|youtu\.be)$/.test(url.hostname)) url.searchParams.set('t', `${seconds}s`);
  return { title: text(raw.title) || url.hostname.replace(/^www\./, ''), url: url.href, seconds };
}

export function toSavedCard(raw) {
  const entry = raw?.entry && typeof raw.entry === 'object' ? raw.entry : {};
  const word = text(entry.lemma) || text(raw?.lemma);
  if (!validId(raw?.id) || !word) return null;
  const sentence = text(raw.sentence);
  return {
    id: raw.id,
    word,
    kind: KIND_LABELS[raw.kind] ? raw.kind : 'word',
    meaning: text(entry.meaning),
    contextMeaning: text(entry.contextMeaning),
    sentence,
    sentenceZh: text(raw.source?.translation),
    examples: (Array.isArray(entry.examples) ? entry.examples : [])
      .map(example => ({ text: text(example?.text), zh: text(example?.translation) }))
      .filter(example => example.text && example.text !== sentence)
      .slice(0, 2),
    // Slang only: what the words literally say, how it sounds, and when to use it.
    literal: text(entry.literal),
    tone: text(entry.tone),
    usage: text(entry.usage),
    source: toSource(raw.source)
  };
}

export function toSavedCards(words, language) {
  const cards = new Map();
  for (const raw of Array.isArray(words) ? words : []) {
    if (raw?.language !== language) continue;
    const card = toSavedCard(raw);
    if (card && !cards.has(card.id)) cards.set(card.id, card);
  }
  return [...cards.values()];
}

// The type filter (全部／單字／片語／俚語). A type nothing was saved under, or a made-up one, falls back to all.
export const ALL_KINDS = 'all';
export const kindIn = (cards, kind) => (cards.some(card => card.kind === kind) ? kind : ALL_KINDS);
export const ofKind = (cards, kind) => (kind === ALL_KINDS ? cards : cards.filter(card => card.kind === kind));

// 754 → 12:34, 3725 → 1:02:05
export function clock(seconds) {
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  if (!parts[0]) parts.shift();
  return parts.map((part, index) => (index ? String(part).padStart(2, '0') : part)).join(':');
}
