import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { alignSavedWords, levelPresets, levelWords } from '../src/lib/vocabLevels.mjs';
import { chaptersFor, mergeVocabularyProgress, normalizeVocabulary } from '../src/lib/vocabulary.mjs';
import { emptyRecord, emptyReview } from '../src/lib/reviewStore.mjs';

const read = name => JSON.parse(readFileSync(new URL(`../src/data/lexicon/site/${name}.json`, import.meta.url)));
const rows = read('index');

for (const [level, expected] of [['A1', 846], ['A2', 1291], ['B1', 1851], ['B2', 179]]) {
  test(`${level} keeps every practice word, once, in groups of at most 40`, () => {
    const words = normalizeVocabulary(levelWords(rows, read(level), level));
    assert.equal(words.length, expected);
    assert.equal(new Set(words.map(w => w.id)).size, expected);
    assert.ok(words.every(w => w.meaning && w.pos));
    const groups = chaptersFor(words);
    if (level === 'B2') assert.equal(groups.length, 1);
    else assert.ok(groups.every(g => g.count <= 40), JSON.stringify(groups.filter(g => g.count > 40)));
  });
}

test('groups keep the topic order and number only the topics that were split', () => {
  const row = (i, topic) => [`w${i}`, '', `w${String(i).padStart(3, '0')}`, 'A1', topic, 'verb', 1];
  const data = [...Array.from({ length: 41 }, (_, i) => row(i, 'general')), row(90, 'food')];
  const details = Object.fromEntries(data.map(r => [r[0], ['', 'x', '', '', ['', 'ging', 'ist gegangen']]]));
  const words = levelWords(data, details, 'A1');
  assert.deepEqual(chaptersFor(words).map(c => [c.label, c.count]), [['飲食', 1], ['一般用語 1', 20], ['一般用語 2', 21]]);
  assert.deepEqual(words[0].practice, { praeteritum_3sg: 'ging', perfekt_3sg: 'ist gegangen' });
});

test('level cards count only well-known words at that level', () => {
  const review = emptyReview();
  const a1 = rows.find(r => r[3] === 'A1' && r[6])[0];
  review.words[a1] = { ...emptyRecord(), b: 4 };
  review.words[rows.find(r => r[3] === 'A1' && r[6] && r[0] !== a1)[0]] = { ...emptyRecord(), b: 3 };
  const [first, second] = levelPresets(rows, review);
  assert.deepEqual([first.level, first.learned, first.count], ['A1', 1, 846]);
  assert.equal(second.learned, 0);
});

test('practice from a bank that words the meaning differently carries over, newest first', () => {
  const incoming = [{ id: 'der-tisch', article: 'der', word: 'Tisch', meaning: '桌子', category: 'x' }];
  const saved = [
    { id: 'old-bank-1', article: 'der', word: 'Tisch', meaning: '桌', errors: 2, updatedAt: '2026-02-01' },
    { id: 'old-bank-2', article: 'der', word: 'Tisch', meaning: '餐桌', errors: 1, seen: 3, starred: true, updatedAt: '2026-01-01' },
    { id: 'other', article: 'die', word: 'Tür', meaning: '門', errors: 9 }
  ];
  const resolve = w => (w.word === 'Tisch' ? 'der-tisch' : null);
  const [word] = mergeVocabularyProgress(incoming, alignSavedWords(saved, resolve));
  assert.equal(word.errors, 2);
  assert.equal(word.meaning, '桌子');
  assert.equal(alignSavedWords(saved, resolve).find(w => w.word === 'Tür').id, 'other');
});

test('Virus keeps its id and offers both articles to lesson 1', () => {
  const row = rows.find(r => r[0] === 'das-virus');
  assert.equal(row[1], 'das');
  assert.equal(row[8], 'der');
  const virus = levelWords(rows, read('B1'), 'B1').find(w => w.id === 'das-virus');
  assert.equal(virus.article, 'das');
  assert.equal(virus.altArticle, 'der');
});

// Adjectival nouns (der/die Angehörige) and nouns Duden gives two standard genders get a second
// article from corrections.json; the usual article and therefore the id stay the same.
const SECOND_ARTICLES = {
  'das-virus': 'der',
  'der-angehoerige': 'die', 'der-angestellte': 'die', 'der-auszubildende': 'die', 'der-bekannte': 'die',
  'der-deutsche': 'die', 'der-erwachsene': 'die', 'der-hotelangestellte': 'die', 'der-jugendlicher': 'die', 'der-verdaechtige': 'die',
  'der-verwandte': 'die', 'der-vorgesetzte': 'die',
  'der-blog': 'das', 'der-joghurt': 'das', 'der-kaugummi': 'das', 'der-liter': 'das',
  'das-bonbon': 'der', 'die-cola': 'das', 'das-event': 'der', 'der-laptop': 'das', 'das-sandwich': 'der', 'die-paprika': 'der'
};

test('only the listed nouns take a second article, and lesson 1 accepts both', () => {
  const withSecond = Object.fromEntries(rows.filter(r => r.length > 8).map(r => [r[0], r[8]]));
  assert.deepEqual(withSecond, SECOND_ARTICLES);
  for (const [id, alt] of Object.entries(SECOND_ARTICLES)) {
    const row = rows.find(r => r[0] === id);
    assert.equal(row[5], 'noun', id);
    assert.equal(row[1], id.split('-')[0], `${id} keeps its usual article`);
    assert.notEqual(row[1], alt, id);
    const word = levelWords(rows, read(row[3]), row[3]).find(w => w.id === id);
    if (row[6]) assert.deepEqual([word.article, word.altArticle], [row[1], alt], id);
  }
  // Beamte has its own feminine (die Beamtin), so it stays der only.
  assert.equal(rows.find(r => r[0] === 'der-beamte').length, 7);
});
