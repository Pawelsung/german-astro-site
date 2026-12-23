import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkProduction, checkTyped, correctNote, findClozeTarget, productionAnswer, productionAnswers } from '../src/lib/vocabPractice.mjs';
import { articleExplanation, normalizeVocabulary } from '../src/lib/vocabulary.mjs';
import { articlesOf, nounGender } from '../src/lib/grammarColors.mjs';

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

test('a note next to the perfect is not taken for the participle', () => {
  const cloze = (word, perfekt_3sg, example) => findClozeTarget({ word, example, practice: { perfekt_3sg } })?.answer;
  assert.equal(cloze('starten', 'ist gestartet（帶受詞時 hat gestartet）', 'Unser Flug ist mit zwei Stunden Verspätung gestartet.'), 'gestartet');
  assert.equal(cloze('verbrennen', 'hat verbrannt（燒掉某物）／ist verbrannt（被燒毀）', 'Bei dem Feuer sind viele Bücher verbrannt.'), 'verbrannt');
  assert.equal(cloze('starten', 'ist gestartet', 'Unser Flug ist mit zwei Stunden Verspätung gestartet.'), 'gestartet');
});

test('a noun listed in the plural takes the plural die, not the feminine one', () => {
  assert.equal(nounGender({ article: 'die', word: 'Eltern', plural: '(只有複數)' }), 'pl');
  assert.equal(nounGender({ article: 'die', word: 'Möbel', plural: 'die Möbel' }), 'pl');
  // An abbreviation keeps its form in the plural and is still feminine; USA has no singular and says so.
  assert.equal(nounGender({ article: 'die', word: 'SMS', plural: 'die SMS' }), 'die');
  assert.equal(nounGender({ article: 'die', word: 'USA', plural: '(只有複數)' }), 'pl');
  assert.equal(nounGender({ article: 'die', word: 'Lampe', plural: 'die Lampen' }), 'die');
  assert.equal(nounGender({ article: 'die', word: 'Butter', plural: '' }), 'die');
  // Many der and das nouns look the same in the plural (der Lehrer, die Lehrer).
  assert.equal(nounGender({ article: 'der', word: 'Lehrer', plural: 'die Lehrer' }), 'der');
  assert.equal(nounGender({ article: 'das', word: 'Fenster', plural: 'die Fenster' }), 'das');
  assert.equal(nounGender({ article: '', word: 'gehen', plural: '' }), null);
});

test('typed answers: sentence-style capitals on the article, final punctuation, "..." and ß written ss', () => {
  assert.deepEqual(checkTyped('der Tisch', 'Der Tisch'), { correct: true });
  assert.deepEqual(checkTyped('der Tisch', 'der Tisch.'), { correct: true });
  assert.deepEqual(checkTyped('Angst haben vor ...', 'Angst haben vor'), { correct: true });
  assert.deepEqual(checkTyped('die Straße', 'die Strasse'), { correct: true, note: 'eszett' });
  assert.equal(checkTyped('der Tisch', 'der tisch').reason, 'capitalization');
  assert.equal(checkTyped('der Tisch', 'Die Tisch').reason, 'wrong-article');
});

test('Chinese → German accepts another bank word with the same meaning, with a note', () => {
  const anfang = { article: 'der', word: 'Anfang', meaning: '開始' };
  const beginn = { article: 'der', word: 'Beginn', meaning: '開始' };
  assert.deepEqual(checkProduction(anfang, 'der Beginn', [beginn]), { correct: true, note: 'synonym' });
  assert.equal(checkProduction(anfang, 'der Beginn').correct, false);
  assert.match(correctNote('synonym', anfang), /der Anfang/);
  assert.match(correctNote('eszett', { article: 'die', word: 'Straße' }), /die Straße/);
});

test('cloze: a separable verb blanks its conjugated part, never the prefix alone', () => {
  const anfangen = { word: 'anfangen', example: 'Der Kurs fängt um acht Uhr an.', practice: { present: { 'er/sie/es': 'fängt an' } } };
  assert.equal(findClozeTarget(anfangen).answer, 'fängt');
  assert.equal(findClozeTarget({ word: 'ankommen', example: 'Wann kommt der Zug an?', practice: { participleII: 'an' } }).answer, 'kommt');
  assert.equal(findClozeTarget({ word: 'anfangen', example: 'Wann fängt der Film an?' }).answer, 'fängt');
  assert.equal(findClozeTarget({ word: 'aussehen', example: 'Du siehst heute müde aus.' }), null, 'no blank rather than the prefix alone');
});

test('cloze: a stem guess keeps the word class', () => {
  assert.equal(findClozeTarget({ word: 'drucken', example: 'Der Drucker ist schon wieder kaputt.' }), null);
  assert.equal(findClozeTarget({ word: 'drucken', example: 'Ich druckte den Brief gestern aus.' })?.answer, 'druckte');
});
