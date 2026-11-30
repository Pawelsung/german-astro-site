import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkProduction, checkTyped, findClozeTarget, productionAnswer, productionAnswers } from '../src/lib/vocabPractice.mjs';
import { articleExplanation, normalizeVocabulary } from '../src/lib/vocabulary.mjs';
import { articlesOf } from '../src/lib/grammarColors.mjs';

const words = normalizeVocabulary(JSON.parse(readFileSync(new URL('../public/vocab/schritte-b1-1-complete.json', import.meta.url))));
const find = (word) => words.find((w) => w.word === word);

test('cloze finds base words, plurals and conjugated verb forms', () => {
  assert.equal(findClozeTarget(find('mutig')).answer, 'mutig');
  const verb = findClozeTarget(find('sich wundern'));
  assert.equal(verb.answer, 'gewundert');
  assert.equal(verb.inflected, true);
  assert.equal(`${verb.before}${verb.answer}${verb.after}`, find('sich wundern').example);
});

test('most B1 words can be turned into a cloze', () => {
  const covered = words.filter((w) => findClozeTarget(w)).length;
  assert.ok(covered / words.length > 0.95, `${covered}/${words.length}`);
});

test('production answers include the article for nouns', () => {
  assert.equal(productionAnswer({ article: 'der', word: 'Mut' }), 'der Mut');
  assert.equal(productionAnswer({ article: '', word: 'mutig' }), 'mutig');
});

test('typed answers explain near misses', () => {
  assert.deepEqual(checkTyped('der Mut', ' der  Mut '), { correct: true });
  assert.equal(checkTyped('der Mut', 'Mut').reason, 'missing-article');
  assert.equal(checkTyped('der Mut', 'die Mut').reason, 'wrong-article');
  assert.equal(checkTyped('der Mut', 'der mut').reason, 'capitalization');
  assert.equal(checkTyped('die Überschrift', 'die Uberschrift').reason, 'umlaut');
  assert.equal(checkTyped('die Überschrift', 'die Ueberschrift').reason, 'umlaut');
  assert.equal(checkTyped('Zumindest', 'zumindest', { sentenceStart: true }).correct, true);
  assert.equal(checkTyped('sich wundern', 'wundern').correct, true);
  assert.equal(checkTyped('mutig', 'müde').reason, 'wrong');
});

test('a noun with two articles accepts either one, the usual one first', () => {
  const virus = { article: 'das', altArticle: 'der', word: 'Virus', meaning: '病毒' };
  assert.deepEqual(articlesOf(virus), ['das', 'der']);
  assert.deepEqual(articlesOf({ article: 'der', word: 'Mut' }), ['der']);
  assert.deepEqual(articlesOf({ article: '', word: 'mutig' }), []);
  assert.equal(productionAnswer(virus), 'das Virus');
  assert.deepEqual(productionAnswers(virus), ['das Virus', 'der Virus']);
  assert.deepEqual(checkProduction(virus, 'das Virus'), { correct: true });
  assert.deepEqual(checkProduction(virus, 'der Virus'), { correct: true });
  assert.equal(checkProduction(virus, 'die Virus').reason, 'wrong-article');
  assert.equal(checkProduction(virus, 'Virus').reason, 'missing-article');
  assert.equal(checkProduction({ article: 'der', word: 'Mut' }, 'das Mut').reason, 'wrong-article');
  assert.equal(checkProduction(virus, 'der virus').reason, 'capitalization');
  assert.equal(checkProduction(virus, 'das virus').reason, 'capitalization');
  assert.equal(checkProduction(virus, 'der Vírus').reason, 'wrong');
  assert.match(articleExplanation(virus), /das Virus.*der Virus/);
});
