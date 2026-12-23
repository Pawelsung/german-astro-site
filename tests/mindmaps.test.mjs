import test from 'node:test';
import assert from 'node:assert/strict';
import { loadLexicon, loadMapFiles, validateMaps } from '../tools/mindmap/lib.mjs';

test('mind maps only use A1–B1 lexicon entries and stay within the size limits', async () => {
  assert.deepEqual(validateMaps(await loadMapFiles(), loadLexicon()), []);
});

test('the validator reports unknown ids, duplicates and undersized maps', () => {
  const lexicon = loadLexicon();
  const errors = validateMaps([{ topic: 'x', maps: [{ slug: 'Bad Slug', de: 'X', zh: '', branches: [{ de: 'A', zh: '甲', words: ['die-gabel', 'die-gabel', 'kein-wort'] }] }] }], lexicon);
  for (const part of ['slug', '缺 de 或 zh', '組', '出現兩次', 'kein-wort', '整張圖']) assert.ok(errors.some(e => e.includes(part)), part);
});

test('words from a mind map join the review as new and due today, without touching existing records', async () => {
  const { emptyReview, queueNewWords, encodeReview, decodeReview } = await import('../src/lib/reviewStore.mjs');
  const review = emptyReview();
  review.words['die-gabel'] = { b: 3, d: 1200, t: 1, r: 4, c: 3, me: 1, ae: 0, aw: 0 };
  const { review: next, added } = queueNewWords(review, ['die-gabel', 'das-messer', 'kein-wort', 'das-messer'], new Set(['die-gabel', 'das-messer']), { today: 1000 });
  assert.deepEqual(added, ['das-messer']);
  assert.deepEqual(next.words['die-gabel'], review.words['die-gabel']);
  assert.deepEqual(next.words['das-messer'], { b: 0, d: 1000, t: 0, r: 0, c: 0, me: 0, ae: 0, aw: 0 });
  assert.equal(review.words['das-messer'], undefined);
  assert.deepEqual(decodeReview(encodeReview(next)).words['das-messer'], next.words['das-messer']);
});

test('a word queued from a mind map never overrides a record practised on another device', async () => {
  const { emptyReview, queueNewWords, mergeReview } = await import('../src/lib/reviewStore.mjs');
  const practised = emptyReview();
  practised.words['die-gabel'] = { b: 3, d: 1200, t: 4000, r: 4, c: 3, me: 1, ae: 0, aw: 0 };
  const { review: queued } = queueNewWords(emptyReview(), ['die-gabel', 'das-messer'], new Set(['die-gabel', 'das-messer']), { today: 1000 });
  for (const merged of [mergeReview(practised, queued), mergeReview(queued, practised)]) {
    assert.equal(merged.words['die-gabel'].b, 3);
    assert.equal(merged.words['die-gabel'].d, 1200);
    assert.deepEqual(merged.words['das-messer'], queued.words['das-messer']);
  }
});

test('map counts separate learned words from review and exclude queued words from the meter', async () => {
  const { mapStats } = await import('../src/lib/mindmapStats.mjs');
  assert.deepEqual(mapStats(['new', 'queued', 'learning', 'almost', 'learned'], id => id),
    { inReview: 3, started: 3, learned: 1 });
});

test('map search matches German keyboard variants, Chinese meanings, groups and topics', async () => {
  const { searchMaps } = await import('../src/lib/mindmapSearch.mjs');
  const words = [['cold', 'der Kühlschrank', '冰箱'], ['sweet', 'süß', '甜的']];
  const topics = [{ label: '居家', maps: [{ de: 'Küche', zh: '廚房', groups: ['Geräte', '電器'], words }] }];
  const search = query => searchMaps(topics, query);
  for (const query of ['冰箱', ' KUEHLSCHRANK ', 'Kühlschrank', 'kuhlschrank', 'der Kühl']) {
    assert.deepEqual(search(query)[0].maps[0].hits, [words[0]]);
  }
  assert.deepEqual(search('suess')[0].maps[0].hits, [words[1]]);
  for (const query of ['電器', 'Geraete', '居家', '廚房']) assert.deepEqual(search(query)[0].maps[0].hits, []);
  assert.deepEqual(search('xyz'), []);
  assert.equal(search(' '), topics);
});
