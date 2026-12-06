// Rounds of questions for the lesson screens. Pure functions, so the rules can be tested without a browser.
import { ROUND_SIZE } from './roundTracker.mjs';

export function shuffle(list, random = Math.random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Works through a shuffled pool so nothing repeats until every item has been seen.
export function takeRound(queue, pool, { size = ROUND_SIZE, random = Math.random } = {}) {
  const available = new Set(pool);
  const remaining = queue.filter(item => available.has(item));
  const round = remaining.slice(0, size);
  let rest = remaining.slice(size);
  if (round.length < size) {
    const refill = shuffle(pool.filter(item => !round.includes(item)), random);
    const needed = size - round.length;
    round.push(...refill.slice(0, needed));
    rest = refill.slice(needed);
  }
  return { round, queue: rest };
}

export const emptySelection = filters => Object.fromEntries(filters.map(filter => [filter.id, filter.options[0].id]));

// Keeps a saved choice only while that option still exists.
export function cleanSelection(saved, filters) {
  return Object.fromEntries(filters.map(filter => [filter.id, filter.options.some(option => option.id === saved?.[filter.id]) ? saved[filter.id] : filter.options[0].id]));
}

// A filter marked resetWhenEmpty (只看收藏) goes back to its first option once the chosen range has no items,
// so un-starring the last question never leaves the start page with only a disabled button.
// Returns the same object when nothing changes.
export function settleSelection(selection, filters, countFor) {
  if (countFor(selection) > 0) return selection;
  let next = selection;
  for (const filter of filters) {
    const fallback = filter.options[0].id;
    if (filter.resetWhenEmpty && next[filter.id] !== fallback) next = { ...next, [filter.id]: fallback };
  }
  return next;
}

export const SAVED_NOTES = [
  '還沒有收藏的題目。作答時點題目右上角的星號，就能收藏起來在這裡練。',
  '這個範圍沒有收藏的題目，把範圍改回全部就看得到。'
];

// The 全部／只看收藏 switch on a lesson's start page (lessons 2, 6–9).
export function savedFilter({ allLabel = '全部題目', savedLabel = '只看收藏', notes = SAVED_NOTES } = {}) {
  return { id: 'only', label: '篩選', onStart: true, resetWhenEmpty: true, emptyNotes: { saved: notes }, options: [{ id: 'all', label: allLabel }, { id: 'saved', label: savedLabel }] };
}

// What the start page says under a group of option buttons when one of them has nothing to practise.
// countHere: items for that option in the current range; countAnywhere: with the range filters cleared.
// emptyNotes[optionId] = [no items at all, none in this range].
export function emptyOptionNote(filter, optionId, countHere, countAnywhere) {
  const notes = filter.emptyNotes?.[optionId];
  if (!notes || countHere > 0) return '';
  return countAnywhere > 0 ? notes[1] || notes[0] : notes[0];
}

// The sentence split at its blanks (___ or longer), each blank paired with its part of the answer.
// "meinem / das" fills two blanks in order. Returns null when the answer does not match the blanks.
export function blankParts(sentence, answer) {
  const pieces = String(sentence || '').split(/_{3,}/);
  if (pieces.length < 2) return null;
  const blanks = pieces.length - 1;
  const fills = blanks === 1 ? [String(answer)] : String(answer).split(/\s+\/\s+/);
  if (fills.length !== blanks) return null;
  return pieces.flatMap((text, index) => (index < blanks ? [{ text }, { fill: fills[index] }] : [{ text }]));
}

// A shuffled copy that is never in the original order, because the original order is the answer.
export function scrambled(list, random = Math.random) {
  if (new Set(list).size < 2) return [...list];
  let result;
  do { result = shuffle(list, random); } while (result.every((item, index) => item === list[index]));
  return result;
}

// True when a hint shown before answering already contains the answer as a whole word.
export function revealsAnswer(hint, answer) {
  if (!hint || !answer) return false;
  const escaped = String(answer).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^\\p{L}])${escaped}($|[^\\p{L}])`, 'iu').test(hint);
}

export function roundVerdict(correct, total) {
  const ratio = correct / total;
  if (ratio === 1) return '滿分！太厲害了 🎉';
  if (ratio >= 0.8) return '很棒，繼續保持！';
  if (ratio >= 0.5) return '不錯！把錯的再看一次會更穩。';
  return '先看一下重點卡，再來一輪會更順。';
}

// The stored shape for one answered question in lessons that track answered/correct/wrong per item.
export function nextChoiceRecord(before = {}, correct, now = new Date().toISOString()) {
  return {
    ...before,
    answered: true,
    correct: (before.correct || 0) + Number(correct),
    wrong: (before.wrong || 0) + Number(!correct),
    lastCorrect: correct,
    needsReview: !correct,
    updatedAt: now
  };
}

// Home page: one link per grammar lesson with questions to review, each opening that lesson's review round,
// so the number on a link is the number the lesson shows. lessons: [{ order, href, heading, review }].
// Lesson 1's words belong to the daily review, so it is left out.
export function grammarReviewLinks(lessons) {
  return lessons
    .filter(lesson => lesson.order !== 1 && lesson.review > 0)
    .map(lesson => ({ order: lesson.order, href: `${String(lesson.href).replace(/\/?$/, '/')}?review=1`, label: lesson.heading, count: lesson.review }));
}
