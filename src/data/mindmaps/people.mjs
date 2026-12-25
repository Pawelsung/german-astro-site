// Mind maps for the topic "people": family, looks and character, getting to know people, relationships, talking to each other.
export default [
  { slug: 'familie', de: 'Familie', zh: '家庭', center: 'die-familie',
    branches: [
      { de: 'Eltern', zh: '父母', hub: 'die-eltern', words: ['die-mutter', 'der-vater', 'die-mama', 'der-papa', 'alleinerziehend'] },
      { de: 'Kinder', zh: '兒女', hub: 'das-kind', words: ['der-sohn', 'die-tochter', 'das-baby'] },
      { de: 'Geschwister', zh: '兄弟姊妹', hub: 'die-geschwister', words: ['der-bruder', 'die-schwester'] },
      { de: 'Großeltern und Enkel', zh: '祖父母與孫輩', hub: 'die-grosseltern', words: ['die-oma', 'der-opa', 'die-grossmutter', 'der-grossvater', 'der-enkel', 'das-enkelkind'] }
    ] },
  { slug: 'verwandte', de: 'Verwandte', zh: '親戚', center: 'der-verwandte',
    branches: [
      { de: 'Onkel, Tanten, Cousins', zh: '叔姨與堂表親', hub: 'der-onkel', words: ['die-tante', 'der-cousin', 'die-cousine'] },
      { de: 'Nichten und Neffen', zh: '姪女與外甥', words: ['die-nichte', 'der-neffe'] },
      { de: 'Schwiegereltern', zh: '公婆與岳父母', words: ['die-schwiegermutter', 'der-schwiegervater'] },
      { de: 'Schwiegerkinder', zh: '女婿與媳婦', words: ['der-schwiegersohn', 'die-schwiegertochter'] },
      { de: 'Schwager und Schwägerin', zh: '平輩姻親', words: ['der-schwager', 'die-schwaegerin'] },
      { de: 'Familie', zh: '家人與家族', hub: 'die-familie', words: ['das-familienmitglied', 'der-angehoerige', 'die-generation', 'die-familiengeschichte', 'der-stammbaum'] }
    ] },
  { slug: 'kinder-betreuen', de: 'Kinderbetreuung und Erziehung', zh: '帶小孩與教養', center: 'die-kinderbetreuung',
    branches: [
      { de: 'Schwangerschaft und Baby', zh: '懷孕與寶寶', hub: 'das-baby', words: ['die-geburt', 'der-kinderwagen', 'schwanger'] },
      { de: 'betreuen', zh: '照顧', hub: 'betreuen', words: ['der-kindergarten', 'der-babysitter', 'die-betreuung', 'sich-kuemmern-um', 'versorgen', 'beschuetzen', 'die-aufsichtsperson'] },
      { de: 'erziehen', zh: '教養', hub: 'erziehen', words: ['erlauben', 'das-taschengeld', 'verbieten', 'loben', 'streng', 'das-vorbild'] },
      { de: 'Kindheit und Jugend', zh: '童年與青少年', hub: 'die-kindheit', words: ['die-jugend', 'aufwachsen', 'die-kindheitserinnerung'] }
    ] },
  { slug: 'menschen-und-lebensalter', de: 'Menschen', zh: '各式各樣的人', center: 'der-mensch',
    branches: [
      { de: 'Leute', zh: '人與人群', hub: 'die-leute', words: ['die-person', 'die-gruppe', 'niemand', 'jemand', 'irgendwer'] },
      { de: 'Männer und Frauen', zh: '男性與女性', hub: 'der-mann', words: ['die-frau', 'der-herr', 'die-dame', 'weiblich', 'maennlich', 'das-geschlecht'] },
      { de: 'Kinder und Jugendliche', zh: '兒童與青少年', hub: 'das-kind', words: ['der-junge', 'das-maedchen', 'der-jugendlicher'] },
      { de: 'Alter', zh: '年齡', hub: 'das-alter', words: ['jung', 'alt', 'fuenfjaehrig', 'erwachsen', 'der-erwachsene'] },
      { de: 'im Ruhestand', zh: '退休', hub: 'der-ruhestand', words: ['der-rentner', 'die-rentnerin'] },
      { de: 'Menschentypen', zh: '哪一種人', hub: 'der-typ', words: ['der-nichtraucher', 'die-leseratte', 'der-geniesser'] }
    ] },
  { slug: 'personalien', de: 'Personalien', zh: '個人資料',
    branches: [
      { de: 'Name', zh: '姓名', hub: 'der-name', words: ['der-vorname', 'der-nachname'] },
      { de: 'Heimat und Herkunft', zh: '故鄉與出身', hub: 'die-heimat', words: ['geboren-sein', 'das-heimatland', 'die-herkunft', 'die-muttersprache'] },
      { de: 'Staatsangehörigkeit', zh: '國籍', hub: 'die-staatsangehoerigkeit', words: ['der-deutsche', 'der-chinese', 'die-chinesin', 'der-japaner', 'die-japanerin', 'der-franzose', 'die-franzoesin'] },
      { de: 'Beziehungsstatus', zh: '感情狀態', words: ['verheiratet', 'der-single'] },
      { de: 'Kontaktdaten', zh: '聯絡資料', words: ['der-wohnort', 'die-adresse', 'die-telefonnummer'] }
    ] },
  { slug: 'aussehen', de: 'Aussehen', zh: '外貌',
    branches: [
      { de: 'Größe und Figur', zh: '身高與身材', words: ['gross', 'klein', 'duenn', 'dick', 'schlank'] },
      { de: 'schön oder hässlich', zh: '好看與否', hub: 'schoen', words: ['aussehen', 'huebsch', 'haesslich', 'elegant'] },
      { de: 'Haare', zh: '頭髮', hub: 'das-haar', words: ['lang', 'kurz', 'der-friseur', 'frisieren'] },
      { de: 'Gesicht und Mimik', zh: '臉部與表情', hub: 'das-gesicht', words: ['das-auge', 'die-brille', 'laecheln', 'der-gesichtsausdruck'] }
    ] },
  { slug: 'persoenlichkeit', de: 'Persönlichkeit', zh: '個性', center: 'die-persoenlichkeit',
    branches: [
      { de: 'Eigenschaften', zh: '個人特質', hub: 'die-eigenschaft', words: ['der-charakter', 'die-staerke', 'der-humor'] },
      { de: 'freundlich', zh: '待人友善', hub: 'freundlich', words: ['nett', 'herzlich', 'hilfsbereit', 'geduldig'] },
      { de: 'zuverlässig oder nicht', zh: '可靠與否', hub: 'zuverlaessig', words: ['ehrlich', 'puenktlich', 'unpuenktlich', 'unzuverlaessig'] },
      { de: 'fleißig oder faul', zh: '勤勞或懶惰', hub: 'fleissig', words: ['faul', 'engagiert', 'entschlossen'] },
      { de: 'ruhig oder lebhaft', zh: '文靜或活潑', hub: 'ruhig', words: ['schuechtern', 'froehlich', 'lebhaft', 'selbstbewusst', 'verschlossen'] },
      { de: 'unsympathisch', zh: '不討人喜歡', hub: 'unsympathisch', words: ['unfreundlich', 'egoistisch', 'ungerecht'] }
    ] },
  { slug: 'talent-und-koepfchen', de: 'Talent und Intelligenz', zh: '才華與頭腦', center: 'das-talent',
    branches: [
      { de: 'begabt', zh: '有天賦', hub: 'begabt', words: ['kreativ', 'talentiert', 'die-begabung', 'vielseitig', 'das-genie'] },
      { de: 'klug oder dumm', zh: '聰明或愚笨', hub: 'klug', words: ['dumm', 'intelligent', 'vernuenftig'] },
      { de: 'weltoffen und neugierig', zh: '開明與好奇', hub: 'weltoffen', words: ['neugierig', 'tolerant'] }
    ] },
  { slug: 'leute-kennenlernen', de: 'Leute kennenlernen', zh: '認識新朋友', center: 'kennenlernen',
    branches: [
      { de: 'sich vorstellen', zh: '自我介紹', hub: 'vorstellen', words: ['heissen', 'woher-kommst-du', 'der-steckbrief'] },
      { de: 'begegnen und ansprechen', zh: '遇見與搭話', hub: 'begegnen', words: ['fremd', 'ansprechen'] },
      { de: 'erster Eindruck', zh: '第一印象', hub: 'der-eindruck', words: ['sympathisch', 'unsympathisch', 'charmant', 'wirken'] },
      { de: 'Gemeinsamkeiten und Unterschiede', zh: '共同點與差異', hub: 'die-gemeinsamkeit', words: ['das-hobby', 'das-interesse', 'der-unterschied', 'unterschiedlich'] },
      { de: 'Gäste empfangen', zh: '歡迎與接待', hub: 'empfangen', words: ['willkommen', 'der-gast', 'der-gastgeber'] }
    ] },
  { slug: 'hoeflichkeit', de: 'Höflichkeit und Anrede', zh: '禮貌與稱呼', center: 'die-hoeflichkeit',
    branches: [
      { de: 'Anrede', zh: '稱呼方式', hub: 'die-anrede', words: ['der-herr', 'geehrt', 'duzen', 'siezen', 'per-du', 'per-sie'] },
      { de: 'höflich oder unhöflich', zh: '有禮或失禮', hub: 'hoeflich', words: ['freundlich', 'unfreundlich', 'unhoeflich'] },
      { de: 'sich benehmen', zh: '行為舉止', hub: 'sich-benehmen', words: ['das-verhalten', 'die-umgangsformen', 'vorbildlich'] },
      { de: 'Rücksicht nehmen', zh: '體諒別人', hub: 'ruecksicht-nehmen', words: ['leise', 'fair', 'das-verstaendnis'] }
    ] },
  { slug: 'treffen-mit-freunden', de: 'Treffen mit Freunden', zh: '和朋友見面',
    branches: [
      { de: 'sich treffen', zh: '見面', hub: 'sich-treffen', words: ['jemanden-treffen', 'bei-freunden', 'vorbeikommen', 'wiedersehen', 'das-wiedersehen', 'der-treffpunkt', 'der-stammtisch'] },
      { de: 'sich verabreden', zh: '約見面', hub: 'sich-verabreden', words: ['abmachen', 'die-verabredung', 'bescheid-sagen', 'absagen', 'zusagen'] },
      { de: 'begleiten', zh: '陪伴同行', hub: 'begleiten', words: ['mitkommen', 'mitgehen'] },
      { de: 'allein oder zusammen', zh: '獨自或一起', hub: 'allein', words: ['zusammen', 'zu-dritt', 'gemeinsam', 'abwechselnd'] },
      { de: 'in Kontakt bleiben', zh: '保持聯絡', hub: 'der-kontakt', words: ['der-gruss', 'sich-melden'] },
      { de: 'Abschied', zh: '道別', hub: 'der-abschied', words: ['der-kuss', 'sich-verabschieden', 'winken', 'umarmen', 'die-verabschiedung'] }
    ] },
  { slug: 'freundschaft', de: 'Freundschaft', zh: '友誼', center: 'die-freundschaft',
    branches: [
      { de: 'Freunde', zh: '朋友', hub: 'der-freund', words: ['die-freundin', 'befreundet', 'der-schulfreund', 'enge-freunde', 'der-freundeskreis'] },
      { de: 'Nachbarn und Bekannte', zh: '鄰居與熟人', hub: 'der-nachbar', words: ['die-nachbarin', 'der-bekannte'] },
      { de: 'miteinander', zh: '彼此之間', hub: 'miteinander', words: ['fuereinander', 'das-verhaeltnis', 'einander', 'gegenseitig', 'aufeinander', 'zueinander'] },
      { de: 'helfen und danken', zh: '幫忙與答謝', hub: 'helfen', words: ['mithelfen', 'das-dankeschoen', 'weiterhelfen', 'unterstuetzen', 'die-gegenleistung', 'selbstverstaendlich'] },
      { de: 'Vertrauen', zh: '信任', hub: 'das-vertrauen', words: ['ehrlich', 'versprechen', 'zuverlaessig'] },
      { de: 'privat und geheim', zh: '私事與秘密', hub: 'privat', words: ['das-privatleben', 'das-geheimnis', 'heimlich'] }
    ] },
  { slug: 'liebesbeziehung', de: 'Beziehung', zh: '戀愛關係', center: 'die-beziehung',
    branches: [
      { de: 'Partner oder Single', zh: '有伴或單身', hub: 'der-partner', words: ['die-partnerin', 'der-single', 'das-paerchen'] },
      { de: 'verliebt sein', zh: '戀愛', hub: 'verliebt-sein', words: ['der-kuss', 'die-liebe', 'lieben', 'sich-verlieben'] },
      { de: 'als Paar leben', zh: '情侶生活', words: ['zusammenleben', 'zusammenziehen', 'treu', 'die-fernbeziehung'] },
      { de: 'Trennung', zh: '分手', hub: 'die-trennung', words: ['trennen', 'freundschaftlich'] }
    ] },
  { slug: 'hochzeit-und-ehe', de: 'Hochzeit und Ehe', zh: '婚禮與婚姻', center: 'die-hochzeit',
    branches: [
      { de: 'heiraten', zh: '結婚', hub: 'heiraten', words: ['der-ring', 'der-hochzeitstag'] },
      { de: 'Hochzeitsfeier', zh: '婚宴', hub: 'die-hochzeitsfeier', words: ['feiern', 'das-geschenk', 'die-einladung', 'der-gast'] },
      { de: 'festliche Kleidung', zh: '正式服裝', words: ['das-kleid', 'der-anzug', 'die-krawatte', 'elegant'] },
      { de: 'Ehe', zh: '婚姻', hub: 'die-ehe', words: ['verheiratet', 'die-ehefrau', 'der-ehemann', 'das-ehepaar', 'die-scheidung'] }
    ] },
  { slug: 'gespraech-und-unterhaltung', de: 'Gespräch und Kommunikation', zh: '聊天與溝通', center: 'das-gespraech',
    branches: [
      { de: 'sich unterhalten', zh: '交談', hub: 'sich-unterhalten', words: ['sprechen', 'reden', 'erzaehlen', 'die-unterhaltung', 'besprechen'] },
      { de: 'zuhören und schweigen', zh: '聆聽與沉默', hub: 'zuhoeren', words: ['der-gespraechspartner', 'aufmerksam', 'schweigen', 'unterbrechen'] },
      { de: 'fragen und antworten', zh: '詢問與回答', hub: 'fragen', words: ['antworten', 'befragen', 'die-befragung'] },
      { de: 'Kommunikation', zh: '溝通', hub: 'die-kommunikation', words: ['die-stimme', 'kommunizieren'] },
      { de: 'erwähnen und betonen', zh: '提到與強調', hub: 'betonen', words: ['erwaehnen', 'anmerken', 'hinweisen', 'aufgreifen', 'ausdruecklich'] }
    ] },
  { slug: 'meinung-und-vorschlag', de: 'Meinungen und Vorschläge', zh: '意見與提議', center: 'die-meinung',
    branches: [
      { de: 'Meinung äußern', zh: '表達看法', hub: 'aeussern', words: ['finden', 'meiner-meinung-nach', 'diskutieren'] },
      { de: 'Vorschlag', zh: '提議與建議', hub: 'der-vorschlag', words: ['die-empfehlung', 'empfehlen', 'der-ratschlag', 'vorschlagen', 'der-gegenvorschlag'] },
      { de: 'einverstanden', zh: '同意', hub: 'einverstanden', words: ['zustimmen', 'akzeptieren', 'meinetwegen', 'die-einigkeit'] },
      { de: 'ablehnen und widersprechen', zh: '拒絕與反駁', hub: 'ablehnen', words: ['widersprechen', 'sich-weigern'] },
      { de: 'bitten und überreden', zh: '請求與說服', hub: 'ueberreden', words: ['ueberzeugen', 'bitten', 'auffordern'] },
      { de: 'Lob und Kritik', zh: '稱讚與批評', hub: 'die-kritik', words: ['loben', 'kritisieren'] }
    ] },
  { slug: 'streit-und-versoehnung', de: 'Streit und Versöhnung', zh: '吵架與和好', center: 'der-streit',
    branches: [
      { de: 'streiten', zh: '爭吵', hub: 'streiten', words: ['sich-streiten', 'schreien', 'das-missverstaendnis', 'der-konflikt'] },
      { de: 'beleidigen und lügen', zh: '侮辱與說謊', hub: 'beleidigen', words: ['luegen', 'die-wahrheit'] },
      { de: 'sich entschuldigen und verzeihen', zh: '道歉與原諒', hub: 'verzeihen', words: ['es-tut-mir-leid', 'sich-entschuldigen', 'verzeihung'] },
      { de: 'sich versöhnen', zh: '和好', hub: 'versoehnen', words: ['der-kompromiss', 'einig'] }
    ] }
];
