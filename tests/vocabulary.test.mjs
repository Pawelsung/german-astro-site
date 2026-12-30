import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { POS_LABELS, normalizeVocabulary, chaptersFor, filterVocabulary, mergeVocabularyProgress } from '../src/lib/vocabulary.mjs';
import { nounGender } from '../src/lib/grammarColors.mjs';
const read = path => JSON.parse(readFileSync(new URL('../public' + path, import.meta.url)));
const complete = normalizeVocabulary(read('/vocab/schritte-b1-1-complete.json'));

test('every bundled vocabulary loads and matches advertised unique count', () => {
  for (const preset of read('/vocab/index.json')) {
    const words = normalizeVocabulary(read(preset.path));
    assert.equal(words.length, preset.count, preset.id);
    if (preset.id.startsWith('schritte')) assert.equal(chaptersFor(words).length, preset.id === 'schritte-b1-1-underlined' ? 6 : 7, preset.id);
  }
});
test('class-notes vocabulary keeps frequency groups in order and every entry is usable', () => {
  const notes = normalizeVocabulary(read('/vocab/course-notes.json'));
  assert.deepEqual(chaptersFor(notes).map(c => c.label.split(' ')[0]), ['★★★', '★★', '★', '初次收錄（1']);
  assert.deepEqual(chaptersFor(complete).map(c => c.key), ['1', '2', '3', '4', '5', '6', '7']);
  for (const w of notes) {
    assert.ok(POS_LABELS[w.pos], `${w.word}: unlabeled pos ${w.pos}`);
    assert.doesNotMatch(w.meaning, /原文|原筆記|複數 /, w.word);
    if (w.pos === 'noun' && w.article) assert.match(w.article, /^(der|die|das)$/, w.word);
    if (w.plural) assert.match(w.plural, /^(?:die |\(只有複數\)$)/, w.word);
    if (w.example) assert.doesNotMatch(w.example, /Im Kurs sprechen wir heute über|das Wort „/, w.word);
  }
});
test('B1 chapter 3 contains exactly its own 79 words; article mode excludes non-nouns', () => {
  const third = filterVocabulary(complete, {chapter:'3'});
  assert.equal(third.length,79);
  assert.ok(third.every(w => w.lesson === 3));
  assert.equal(filterVocabulary(complete,{chapter:'3',mode:'article'}).length,38);
});
test('chapter, query, and review filters compose', () => {
  const words = [{word:'Magen',meaning:'胃',article:'der',lesson:3,errors:1}, {word:'Magen',meaning:'胃',article:'der',lesson:1,errors:2}];
  assert.equal(filterVocabulary(words,{chapter:'3',filter:'review',query:'胃'}).length,1);
  assert.equal(filterVocabulary(words,{filter:'starred'}).length,0);
});
test('legacy chapter labels are upgraded without inventing CEFR levels', () => {
  const [w] = normalizeVocabulary([{word:'Magen',meaning:'胃',article:'der',category:'Lektion 3｜Gesund bleiben',errors:1,starred:true}]);
  assert.equal(w.lesson,3); assert.equal(w.pos,'noun'); assert.equal(w.level,undefined);
  assert.equal(w.errors,1); assert.equal(w.starred,true);
});
test('switching datasets preserves mistakes, bookmarks, and cleared states', () => {
  const word = complete[0];
  const saved = [{...word, errors:0,starred:false, attempts:3,updatedAt:'2026-10-14'}];
  const [merged] = mergeVocabularyProgress([{...word,errors:3,starred:true}],saved);
  assert.equal(merged.errors,0); assert.equal(merged.starred,false); assert.equal(merged.attempts,3);
});
test('nouns the course notes list in the plural are not shown as feminine', () => {
  const notes = normalizeVocabulary(read('/vocab/course-notes.json'));
  const nouns = word => notes.filter(w => w.word === word && w.article === 'die');
  for (const word of ['Ferien', 'USA', 'Meeresfrüchte', 'Studierenden', 'Süßigkeiten', 'Deutschen', 'Geschwister', 'Gliederschmerzen', 'Kohlenhydrate',
    'Nachkommen', 'Niederlande', 'Regensachen', 'Salzburger Festspiele', 'Sonderkräfte', 'Vorfahren']) assert.deepEqual(nouns(word).map(nounGender), ['pl'], word);
  // The plural column says it now; the same remark next to it would be read twice, or be wrong (der Vorfahr, der Deutsche).
  for (const w of notes) assert.notEqual(w.practice?.usageNoteZh, '只有複數形', w.word);
});

test('progress saved under an older wording of a meaning still finds its word', () => {
  const banks = Object.fromEntries(read('/vocab/index.json').map(p => [p.id, normalizeVocabulary(read(p.path))]));
  const hydrate = (bank, key) => {
    const [article, word, meaning] = key.split('|');
    // As lesson 1 stored it: a1-b1-part1 has no ids, so the old key is all there is to match on.
    const saved = { article, word, meaning, errors: 2, starred: true, attempts: 5, updatedAt: '2026-12-01T00:00:00.000Z' };
    return mergeVocabularyProgress(banks[bank], [saved]).filter(w => w.starred && w.errors === 2 && w.attempts === 5);
  };
  for (const [bank, words] of Object.entries(banks)) {
    for (const w of words) for (const key of w.legacyKeys || []) assert.ok(hydrate(bank, key).some(hit => hit.word === w.word && hit.article === w.article), `${bank}: ${key}`);
  }
  const reworded = {
    'course-notes': { 'der|Mantel|外套': '大衣', '|inklusiv|包括在內的': '包容的；融合的', 'das|Angebot|提供；優惠': '優惠；報價；提議', 'die|Regensachen|雨具': '防雨衣物（雨衣、雨褲等）', '|können|能夠': '能夠；會；可以' },
    'a1-b1-part1': { 'das|Angebot|特價/提供': '優惠；報價；提議', 'der|Kassenbon|收據': '收銀機收據；購物明細' },
    'schritte-b1-1': { '|einsteigen|上車；進入': '上車；上（船、飛機）', 'die|Lieferung|配送；交貨': '配送；交貨；送來的貨',
      '|locker|放鬆的': '放鬆的；鬆動的；寬鬆的', '|Mädchen für alles|雜務工/萬事通': '什麼雜事都做的人；打雜的' }
  };
  for (const [bank, keys] of Object.entries(reworded)) {
    for (const [key, meaning] of Object.entries(keys)) assert.deepEqual(hydrate(bank, key).map(w => w.meaning), [meaning], `${bank}: ${key}`);
  }
});
test('import validates structure and ignores unusable rows', () => {
  assert.throws(() => normalizeVocabulary({unexpected:true}));
  assert.equal(normalizeVocabulary([null,{}, {word:'Apfel',meaning:'蘋果',article:'der'}]).length,1);
});

test('the dictionary search finds a two-article noun under either article', () => {
  const words = [{ article: 'das', altArticle: 'der', word: 'Virus', meaning: '病毒', pos: 'noun' }, { article: 'der', word: 'Vers', meaning: '詩句', pos: 'noun' }];
  assert.deepEqual(filterVocabulary(words, { query: 'der Virus' }).map(w => w.word), ['Virus']);
  assert.deepEqual(filterVocabulary(words, { query: 'das Virus' }).map(w => w.word), ['Virus']);
  assert.deepEqual(filterVocabulary(words, { query: 'die Virus' }), []);
});
