// Production practice for lesson 1: Chinese → German typing and example-sentence cloze.

const nfc = (text) => String(text ?? '').normalize('NFC');
const squash = (text) => nfc(text).replace(/\s+/g, ' ').trim();
const TOKEN = /[\p{L}\p{M}'-]+/gu;
const PRONOUNS = new Set(['ich', 'du', 'er', 'sie', 'es', 'wir', 'ihr', 'mich', 'dich', 'sich', 'uns', 'euch', 'mir', 'dir', 'er/sie/es', 'sie/sie']);

function practiceForms(word, base = '') {
  const practice = word.practice && typeof word.practice === 'object' ? word.practice : {};
  const phrases = [
    String(word.plural || '').replace(/^die\s+/i, ''),
    practice.participleII,
    // "hat gutgetan" → the participle; the auxiliary is not the word, and neither is a note such as （帶受詞時 hat …）.
    String(practice.perfekt_3sg || '').replace(/（[^）]*）/g, '').trim().split(/\s+/).pop(),
    practice.praesens_3sg,
    practice.praeteritum_3sg,
    ...Object.values(practice.present || {})
  ];
  const lower = base.toLocaleLowerCase('de');
  // "ich wundere mich" / "sich gewundert" → keep the verb, skip subject and reflexive pronouns.
  // "fängt an" → keep "fängt": a separable prefix on its own is not a question.
  return phrases.flatMap((phrase) => {
    const parts = nfc(phrase).split(/\s+/).filter((form) => form && form !== '-' && !PRONOUNS.has(form.toLowerCase()));
    if (parts.length > 1 && lower.startsWith(parts[parts.length - 1].toLocaleLowerCase('de'))) parts.pop();
    return parts;
  });
}

const isCapital = (text) => Boolean(text) && text[0] !== text[0].toLocaleLowerCase('de');

// Finds the word (or one of its inflected forms) in the example sentence and splits it out.
export function findClozeTarget(word) {
  const example = nfc(word?.example);
  const base = nfc(word?.word).replace(/^sich\s+/i, '').trim();
  if (!example || !base) return null;

  if (/\s/.test(base)) {
    const at = example.toLocaleLowerCase('de').indexOf(base.toLocaleLowerCase('de'));
    if (at < 0) return null;
    const answer = example.slice(at, at + base.length);
    return { before: example.slice(0, at), answer, after: example.slice(at + base.length), base: word.word, inflected: false };
  }

  const tokens = [...example.matchAll(TOKEN)].map((match) => ({ text: match[0], index: match.index }));
  const forms = practiceForms(word, base);
  const lower = base.toLocaleLowerCase('de');
  const stem = lower.slice(0, Math.max(4, lower.length - 2));
  // A guess by stem must keep the word class: "drucken" must not pick "Drucker" mid-sentence.
  const sentenceStart = (token) => !example.slice(0, token.index).trim() || /[.!?:„"»]\s*$/.test(example.slice(0, token.index));
  const sameClass = (token) => isCapital(token.text) === isCapital(base) || (sentenceStart(token) && !isCapital(base));
  const prefixOnly = (token) => {
    const text = token.text.toLocaleLowerCase('de');
    return lower.length - text.length >= 3 && lower.startsWith(text);
  };
  let pick =
    tokens.find((token) => token.text === base) ||
    tokens.find((token) => token.text.toLocaleLowerCase('de') === lower) ||
    tokens.find((token) => forms.includes(token.text)) ||
    (lower.length > 3 ? tokens.find((token) => token.text.toLocaleLowerCase('de').startsWith(stem) && token.text.length <= lower.length + 3 && sameClass(token)) : null);
  // A separable verb split in the sentence ("Du siehst müde aus."): blank the conjugated part,
  // found by the stem of the verb after its prefix or of a known form; the prefix stays as a hint.
  if (!pick || prefixOnly(pick)) {
    const particle = [...tokens].reverse().find((token) => !isCapital(token.text) && token.text.length >= 2 && prefixOnly(token));
    if (particle) {
      // Umlauts are folded so "fangen" finds "fängt".
      const fold = (text) => text.toLocaleLowerCase('de').replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u');
      const rest = lower.slice(particle.text.length);
      const stems = [rest.replace(/e?n$/, ''), ...forms.map((form) => form.toLocaleLowerCase('de').replace(/(e?t|e)$/, ''))].map(fold).filter((s) => s.length >= 3);
      pick = tokens.find((token) => token.index < particle.index && sameClass(token) && !prefixOnly(token)
        && stems.some((s) => fold(token.text).startsWith(s) && token.text.length <= s.length + 4)) || null;
    }
  }
  // Only a separable prefix found ("an" for "anfangen"): no fair blank in this sentence.
  if (!pick || prefixOnly(pick)) return null;
  return {
    before: example.slice(0, pick.index),
    answer: pick.text,
    after: example.slice(pick.index + pick.text.length),
    base: word.word,
    inflected: pick.text.toLocaleLowerCase('de') !== lower
  };
}

// "der Mut" for nouns, the plain headword otherwise. A noun with two articles accepts both (das/der Virus).
export function productionAnswers(word) {
  const articles = [word.article, word.altArticle].filter(Boolean);
  return articles.length ? articles.map((article) => squash(`${article} ${word.word}`)) : [squash(word.word)];
}

export function productionAnswer(word) {
  return productionAnswers(word)[0];
}

// Checks Chinese → German typing against every accepted form. A miss keeps the first form that can say
// what went wrong ("der virus" → capitals against der Virus), else the usual form's reason.
// `others` are words in the bank with the same meaning (der Anfang / der Beginn): typing one of
// them exactly is right too, with a note naming the word this question was about.
export function checkProduction(word, typed, others = []) {
  const checks = productionAnswers(word).map((answer) => checkTyped(answer, typed));
  const hit = checks.find((check) => check.correct);
  if (hit) return hit;
  for (const other of others) {
    const match = productionAnswers(other).map((answer) => checkTyped(answer, typed)).find((check) => check.correct && !check.note);
    if (match) return { correct: true, note: 'synonym' };
  }
  return checks.find((check) => check.reason !== 'wrong') || checks[0];
}

// Typed answers ignore what a sentence adds around a word: a final full stop, quotes,
// and the "..." that marks where an object goes ("Angst haben vor ...").
const tidy = (text) => squash(nfc(text).replace(/\.\.\.|…/g, ' ').replace(/^[\s"'„“”»«]+|[\s"'„“”»«.!?,;:]+$/g, ''));

// Compares typed German with the expected form and explains near misses.
export function checkTyped(expected, typed, { sentenceStart = false } = {}) {
  const want = tidy(expected);
  const got = tidy(typed);
  if (!got) return { correct: false, reason: 'empty' };
  if (got === want) return { correct: true };
  const fold = (text) => text.toLocaleLowerCase('de');
  // A blank at the start of a sentence may be typed in lower case.
  if (sentenceStart && fold(got) === fold(want) && got.slice(1) === want.slice(1)) return { correct: true };

  const [wantArticle, ...wantRest] = want.split(' ');
  const [gotArticle, ...gotRest] = got.split(' ');
  const isArticle = (text) => ['der', 'die', 'das'].includes(fold(text));
  if (isArticle(wantArticle)) {
    // "Der Tisch" written like the start of a sentence is still der Tisch.
    if (isArticle(gotArticle) && fold(gotArticle) === fold(wantArticle) && gotRest.join(' ') === wantRest.join(' ')) return { correct: true };
    if (!isArticle(gotArticle)) {
      return wantRest.join(' ') === got ? { correct: false, reason: 'missing-article' } : { correct: false, reason: 'wrong' };
    }
    if (fold(gotArticle) !== fold(wantArticle) && gotRest.join(' ') === wantRest.join(' ')) return { correct: false, reason: 'wrong-article' };
  }
  if (fold(got) === fold(want)) return { correct: false, reason: 'capitalization' };
  // ss for ß is how Switzerland writes it; it counts, with a reminder of the standard spelling.
  if (want.includes('ß') && got === want.replace(/ß/g, 'ss')) return { correct: true, note: 'eszett' };
  const plain = (text) => fold(text).replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss');
  const expand = (text) => fold(text).replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue');
  if (plain(got) === plain(want) || fold(got) === expand(want)) return { correct: false, reason: 'umlaut' };
  if (fold(want).startsWith('sich ') && fold(got) === fold(want).slice(5)) return { correct: true, note: 'reflexive' };
  return { correct: false, reason: 'wrong' };
}

// A wrong answer that is another word of the bank: the learner wrote a real word, only not this one.
// `reason` is what checkTyped found; a slip in the asked word itself (capitals, article) is not another word.
export function typedOtherWord(words, typed, current, reason = 'wrong') {
  const got = tidy(typed);
  const own = [...productionAnswers(current), squash(current.word)];
  if (!got || reason === 'missing-article' || own.includes(got)) return null;
  const others = words.filter((word) => word.word !== current.word || word.article !== current.article);
  const named = (text) => (word) => productionAnswers(word).some((answer) => text(answer) === text(got));
  const bare = got.replace(/^(der|die|das)\s+/i, '');
  const plain = (text) => text;
  const fold = (text) => text.toLocaleLowerCase('de');
  const exact = others.find(named(plain)) || (bare === got && others.find((word) => squash(word.word) === got && word.word !== current.word));
  if (exact) return exact;
  if (reason !== 'wrong') return null;
  // Written small, or with the wrong article: still that other word.
  return others.find(named(fold)) || others.find((word) => fold(squash(word.word)) === fold(bare) && fold(word.word) !== fold(current.word)) || null;
}

// Said after a right answer that was written another accepted way.
export function correctNote(note, word) {
  if (note === 'reflexive') return `完整形式是 ${word.word}，記得連 sich 一起記。`;
  if (note === 'eszett') return `標準寫法是 ${productionAnswer(word)}，用 ß；ss 是瑞士的寫法。`;
  if (note === 'synonym') return `這也是對的。這一題的單字是 ${productionAnswer(word)}，兩個一起記。`;
  return '';
}

export const MISS_REASONS = {
  empty: '還沒有輸入答案。',
  'missing-article': '單字對了，但名詞要連冠詞一起寫。',
  'wrong-article': '單字對了，冠詞錯了。',
  capitalization: '拼字對了，注意大小寫：德文名詞第一個字母要大寫。',
  umlaut: '差一點！注意變音字母 ä／ö／ü／ß。',
  wrong: ''
};
