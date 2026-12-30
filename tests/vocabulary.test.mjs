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
    'course-notes': { 'der|Mantel|外套': '大衣', '|inklusiv|包括在內的': '包容的；融合的', 'das|Angebot|提供；優惠': '優惠；報價；提議', 'die|Regensachen|雨具': '防雨衣物（雨衣、雨褲等）', '|können|能夠': '能夠；會；可以',
      '|sorgen|照顧；使擔憂（依搭配）': '照顧、帶來、確保（搭配 für）；擔心（搭配 sich）', '|gegen|大約（時間）；對抗': '反對；對抗；大約（時間）', '|in der Woche|在一週中；每週': '平日；每週',
      'der|Nebensatz|從句': '從屬子句；從句', 'der|Student|男學生／大學生；男大學生': '大學生（男）', '|Holland|荷蘭的慣稱': '荷蘭（慣稱）',
      '|im Jahr|在某年': '每年；在……年', '|sich entscheiden für / gegen|決定支持／反對；選擇／不選；決定選擇／不選': '決定選擇；決定不選', '|viel zu tun haben|有很多事情要做；有很多事要做': '有很多事要做',
      '|viele Arbeiten|很多項作業／作品；多項工作／作業': '很多份作業；很多件作品', '|weg sein|不見了；離開了；離開；不見': '不見了；離開了', '|abwechseln|交替；更換': '輪流；交替',
      'der|Aufgang|上升；樓梯入口': '通往樓上的樓梯；升起（日、月）', 'das|Erleben|體驗這件事': '體驗（過程）', 'das|Erleben|體驗；經歷': '體驗（過程）', 'das|iPad|iPad 平板電腦': '蘋果公司的平板電腦',
      'der|Abflug|起飛；出發航班': '起飛；出發（飛機）', 'der|Brokkoli-Auflauf|花椰菜焗烤': '綠花椰菜焗烤', 'der|Esser|食量／飲食習慣方面的「食客」': '吃東西的人（食量大、吃得慢等）',
      'der|Fachlehrer|任課老師': '科任老師', 'der|Unterrichtsplan|課程表': '教學計畫；教案', 'der|Verein|協會': '協會；社團；俱樂部',
      'die|Naturkunde|自然知識': '博物學；自然課（舊式科目名）', 'die|Oberstufe|高級': '中學高年級（高中階段）；高級（課程）', 'die|Sonderkräfte|特種部隊；（虛構作品）特殊能力': '特種部隊；特勤人員',
      'die|Strömung|潮流；流派': '水流；氣流；潮流；流派', '|fürs|für das 的縮合': '為了；給（搭配中性定冠詞）', 'der|N20-Motor|N20 微型馬達': '微型馬達',
      '|nicht A, sondern B|不是 A，而是 B': '不是……而是……', 'die|Mutter|螺帽（機械零件；拼法與「母親」相同）': '螺帽（機械零件）', '|unternehmen|從事；採取行動': '做（活動）；從事；採取行動',
      '|wetterbedingt|受天氣影響的': '因天氣造成的；因天氣因素', '|kein|沒有；否定不定冠詞或無冠詞名詞': '沒有；不是（任何一個）', 'die|Uhr|鐘；點鐘': '鐘；手錶；點鐘',
      // The second time around: these had gone live with a first new wording, whose key counts as well.
      '|sorgen|照顧、帶來（搭配 für）；擔心（搭配 sich）': '照顧、帶來、確保（搭配 für）；擔心（搭配 sich）', 'die|Oberstufe|高級（課程）；中學高年級（高中階段）': '中學高年級（高中階段）；高級（課程）',
      'die|Strömung|水流；潮流；流派': '水流；氣流；潮流；流派', '|fürs|為了；給': '為了；給（搭配中性定冠詞）', '|wetterbedingt|因天氣造成的': '因天氣造成的；因天氣因素',
      '|um|在……點；圍繞': '在……點；圍繞；為了（做某事）', '|ausfallen|取消；停開': '取消；停開；脫落（頭髮、牙齒）', '|ausmachen|關掉': '關掉；約定', '|trauen|信任；敢': '信任；敢（搭配 sich）',
      '|knapp|不足的；緊迫的': '不足的；將近、不到（某數量）；簡短的；差距很小的', '|sorgen für|照顧；確保': '照顧；帶來；確保' },
    'a1-b1-part1': { 'das|Angebot|特價/提供': '優惠；報價；提議', 'der|Kassenbon|收據': '收銀機收據；購物明細',
      'die|Uhr|手錶': '鐘；手錶；點鐘', 'der|Verein|俱樂部': '協會；社團；俱樂部' },
    'schritte-b1-1': { '|einsteigen|上車；進入': '上車；上（船、飛機）', 'die|Lieferung|配送；交貨': '配送；交貨；送來的貨',
      '|locker|放鬆的': '放鬆的；鬆動的；寬鬆的', '|Mädchen für alles|雜務工/萬事通': '什麼雜事都做的人；打雜的',
      '|quer|橫向；跨越': '橫向地；橫越；粗略地（閱讀）', '|extravagant|古怪的/奢侈放縱的': '標新立異的；花俏的；奢華的',
      '|handeln|講述；行動；交易': '行動；交易；講述（搭配 von）', '|stressig|有壓力的': '令人有壓力的', '|einstellen|雇用；調整': '僱用；調整；停止', '|knapp|差一點；簡短地；不足': '不足的；將近、不到（某數量）；簡短的；差距很小的' }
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
