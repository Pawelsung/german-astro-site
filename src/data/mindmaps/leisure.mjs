// Leisure scenes: free time and outings, sports, stage and culture, games, parties and festivals.
export default [
  { slug: 'freizeit-und-hobby', de: 'Freizeit', zh: '休閒與興趣', center: 'die-freizeit',
    branches: [
      { de: 'Hobby', zh: '興趣嗜好', hub: 'das-hobby', words: ['sich-interessieren-fuer', 'das-interesse', 'sammeln', 'die-sammlung', 'gaertnern'] },
      { de: 'Aktivitäten', zh: '各種活動', hub: 'die-aktivitaet', words: ['aktiv', 'mitmachen', 'das-ferienprogramm'] },
      { de: 'sich entspannen', zh: '放鬆休息', hub: 'sich-entspannen', words: ['sich-ausruhen', 'ausschlafen', 'faulenzen'] },
      { de: 'Spaß oder Langeweile', zh: '好玩或無聊', hub: 'der-spass', words: ['langweilig', 'spass-machen', 'sich-langweilen'] },
      { de: 'Wochenende und Ferien', zh: '週末與假期', hub: 'das-wochenende', words: ['die-ferien', 'der-feiertag'] }
    ] },
  { slug: 'ausflug', de: 'Ausflug', zh: '出遊與散步', center: 'der-ausflug',
    branches: [
      { de: 'Spaziergang', zh: '散步閒逛', hub: 'der-spaziergang', words: ['spazieren-gehen', 'bummeln'] },
      { de: 'Ausflugsziele', zh: '出遊去處', words: ['der-park', 'das-museum', 'der-vergnuegungspark'] },
      { de: 'Picknick und Grillen', zh: '野餐與烤肉', hub: 'das-picknick', words: ['die-wiese', 'grillen'] },
      { de: 'Radtour', zh: '單車出遊', hub: 'die-radtour', words: ['das-fahrrad', 'der-helm'] },
      { de: 'Zirkus', zh: '馬戲團', hub: 'der-zirkus', words: ['der-clown', 'zaubern'] }
    ] },
  { slug: 'wandern-und-zelten', de: 'Wandern und Zelten', zh: '健行與露營',
    branches: [
      { de: 'wandern', zh: '健行', hub: 'wandern', words: ['die-wanderung', 'der-wanderer'] },
      { de: 'auf einen Berg steigen', zh: '爬山', hub: 'auf-einen-berg-steigen', words: ['der-berg', 'klettern', 'steil'] },
      { de: 'Ausrüstung', zh: '裝備', hub: 'die-ausruestung', words: ['der-rucksack', 'die-landkarte', 'die-taschenlampe'] },
      { de: 'zelten', zh: '露營', hub: 'zelten', words: ['das-zelt', 'der-campingplatz'] },
      { de: 'Natur und Abenteuer', zh: '自然與冒險', hub: 'die-natur', words: ['der-wald', 'das-abenteuer'] }
    ] },
  { slug: 'sportarten', de: 'Sport', zh: '各種運動', center: 'der-sport',
    branches: [
      { de: 'Mannschaftssport', zh: '團隊運動', words: ['der-fussball', 'der-volleyball', 'der-handball', 'das-eishockey'] },
      { de: 'mit dem Schläger', zh: '用球拍或球桿', words: ['das-tennis', 'das-tischtennis', 'das-badminton', 'das-golf'] },
      { de: 'Wassersport', zh: '水上運動', hub: 'der-wassersport', words: ['schwimmen', 'tauchen'] },
      { de: 'draußen', zh: '在戶外', hub: 'draussen', words: ['reiten', 'das-mountainbike', 'das-skateboard'] },
      { de: 'Sportkurse', zh: '運動課程', words: ['das-yoga', 'das-judo'] }
    ] },
  { slug: 'training-und-fitness', de: 'Training', zh: '訓練與健身', center: 'das-training',
    branches: [
      { de: 'trainieren', zh: '鍛鍊身體', hub: 'trainieren', words: ['sport-treiben', 'sportlich', 'schwitzen', 'der-muskel', 'die-bewegung'] },
      { de: 'laufen und springen', zh: '跑與跳', hub: 'laufen', words: ['joggen', 'springen'] },
      { de: 'Orte zum Trainieren', zh: '運動場所', words: ['das-fitnessstudio', 'der-fitnessraum', 'die-sporthalle', 'der-sportplatz'] },
      { de: 'Sportler und Trainer', zh: '運動員與教練', hub: 'der-sportler', words: ['die-sportlerin', 'der-trainer', 'die-trainerin'] },
      { de: 'Verein und Mitglieder', zh: '社團與會員', hub: 'der-verein', words: ['der-sportverein', 'das-mitglied'] }
    ] },
  { slug: 'spiel-und-wettkampf', de: 'Spiel und Wettkampf', zh: '球賽與競賽',
    branches: [
      { de: 'Mannschaft', zh: '球隊', hub: 'die-mannschaft', words: ['das-team', 'der-torwart'] },
      { de: 'Ball und Tor', zh: '球與球門', hub: 'das-tor', words: ['werfen', 'fangen', 'schiessen'] },
      { de: 'im Stadion', zh: '在體育場', hub: 'das-stadion', words: ['zuschauen', 'der-zuschauer', 'zusehen'] },
      { de: 'Wettbewerb', zh: '比賽', hub: 'der-wettbewerb', words: ['der-punkt', 'erste-runde', 'teilnehmen-an-dat', 'der-teilnehmer'] },
      { de: 'Sieg und Niederlage', zh: '贏與輸', hub: 'der-sieg', words: ['gewinnen', 'verlieren', 'die-siegerin', 'die-niederlage'] }
    ] },
  { slug: 'schwimmen-und-baden', de: 'Schwimmen und Baden', zh: '游泳與戲水',
    branches: [
      { de: 'Schwimmbad', zh: '游泳池', hub: 'das-schwimmbad', words: ['die-dusche', 'der-umkleideraum'] },
      { de: 'im Wasser', zh: '在水裡', words: ['schwimmen', 'tauchen', 'planschen'] },
      { de: 'Badesachen', zh: '游泳用品', words: ['die-badehose', 'das-handtuch', 'die-sonnencreme'] },
      { de: 'See und Meer', zh: '湖邊與海邊', hub: 'der-see', words: ['das-meer', 'der-strand'] },
      { de: 'Sauna und Therme', zh: '三溫暖與溫泉', hub: 'die-sauna', words: ['die-entspannung', 'die-therme'] }
    ] },
  { slug: 'kinobesuch', de: 'Kino', zh: '看電影', center: 'das-kino',
    branches: [
      { de: 'Filme', zh: '各種電影', hub: 'der-film', words: ['die-komoedie', 'der-liebesfilm', 'der-krimi', 'der-dokumentarfilm'] },
      { de: 'vor dem Film', zh: '開演前', words: ['die-kinokarte', 'anfangen', 'was-laeuft-im-kino'] },
      { de: 'Filmabend', zh: '電影之夜', hub: 'der-filmabend', words: ['ansehen', 'anschauen', 'gucken'] },
      { de: 'Wie war der Film?', zh: '看完的感想', words: ['spannend', 'fantastisch', 'uninteressant', 'witzig'] }
    ] },
  { slug: 'theaterbesuch', de: 'Theater', zh: '看舞台表演', center: 'das-theater',
    branches: [
      { de: 'auf dem Spielplan', zh: '上演劇目', words: ['das-theaterstueck', 'die-oper', 'das-ballett', 'das-musical'] },
      { de: 'auf der Bühne', zh: '舞台上', hub: 'die-buehne', words: ['der-schauspieler', 'die-schauspielerin', 'die-rolle', 'das-kostuem'] },
      { de: 'Vorstellung', zh: '演出', hub: 'die-vorstellung', words: ['beginnen', 'die-show'] },
      { de: 'Eintritt', zh: '入場與票價', hub: 'der-eintritt', words: ['die-eintrittskarte', 'ermaessigt'] }
    ] },
  { slug: 'musik-machen', de: 'Musik', zh: '音樂與歌舞', center: 'die-musik',
    branches: [
      { de: 'Instrumente', zh: '樂器', hub: 'das-instrument', words: ['das-klavier', 'die-gitarre', 'die-floete'] },
      { de: 'singen', zh: '唱歌', hub: 'singen', words: ['mitsingen', 'die-stimme', 'rappen'] },
      { de: 'Lied', zh: '歌曲', hub: 'das-lied', words: ['der-song', 'die-strophe', 'der-refrain'] },
      { de: 'Musiker und Sänger', zh: '音樂人與歌手', hub: 'der-musiker', words: ['die-musikerin', 'der-saenger', 'die-saengerin', 'der-rapper'] },
      { de: 'tanzen', zh: '跳舞', hub: 'tanzen', words: ['der-tanzkurs', 'der-rhythmus'] }
    ] },
  { slug: 'konzertbesuch', de: 'Konzert', zh: '聽音樂會', center: 'das-konzert',
    branches: [
      { de: 'Musikrichtungen', zh: '音樂類型', words: ['der-jazz', 'klassisch', 'der-hip-hop', 'die-volksmusik'] },
      { de: 'vor dem Konzert', zh: '演出前', words: ['die-konzertkarte', 'das-plakat', 'ausverkauft'] },
      { de: 'auf der Bühne', zh: '舞台上', hub: 'die-buehne', words: ['die-band', 'das-orchester'] },
      { de: 'Publikum', zh: '台下觀眾', hub: 'das-publikum', words: ['laut', 'zuhoeren'] },
      { de: 'beliebt und berühmt', zh: '受歡迎與有名', hub: 'beliebt', words: ['beruehmt', 'der-star', 'der-hit', 'in-sein'] },
      { de: 'Musik hören', zh: '平常聽音樂', hub: 'musik-hoeren', words: ['das-radio', 'die-stereoanlage', 'die-schallplatte'] }
    ] },
  { slug: 'literatur-und-buecher', de: 'Literatur', zh: '文學與閱讀', center: 'die-literatur',
    branches: [
      { de: 'Bücher', zh: '各種書籍', hub: 'das-buch', words: ['der-roman', 'der-comic', 'der-klassiker'] },
      { de: 'Kinderbücher und Märchen', zh: '童書與童話', hub: 'das-kinderbuch', words: ['das-bilderbuch', 'das-maerchen', 'vorlesen'] },
      { de: 'lesen und ausleihen', zh: '閱讀與借書', hub: 'lesen', words: ['die-bibliothek', 'ausleihen'] },
      { de: 'Handlung und Figuren', zh: '情節與人物', hub: 'die-handlung', words: ['die-geschichte', 'die-hauptfigur'] },
      { de: 'Autor und Lesung', zh: '作者與朗讀會', hub: 'der-autor', words: ['der-schriftsteller', 'die-lesung'] }
    ] },
  { slug: 'kunst-und-malerei', de: 'Kunst', zh: '藝術與畫畫', center: 'die-kunst',
    branches: [
      { de: 'malen und zeichnen', zh: '畫畫', hub: 'malen', words: ['zeichnen', 'die-farbe', 'der-bleistift', 'bunt'] },
      { de: 'Bilder', zh: '各種畫作', hub: 'das-bild', words: ['die-zeichnung', 'das-gemaelde', 'das-portraet'] },
      { de: 'basteln', zh: '做手工', words: ['das-papier', 'die-schere', 'kleben', 'bekleben'] },
      { de: 'Künstler und Inspiration', zh: '藝術家與靈感', hub: 'der-kuenstler', words: ['kreativ', 'kuenstlerisch', 'die-inspiration'] },
      { de: 'Ausstellung', zh: '看展覽', hub: 'die-ausstellung', words: ['das-museum', 'die-fuehrung', 'das-kunstwerk'] }
    ] },
  { slug: 'spiele-und-raetsel', de: 'Spiele', zh: '各種遊戲', center: 'das-spiel',
    branches: [
      { de: 'für Kinder', zh: '小孩的遊戲', words: ['spielen', 'die-spielsachen', 'die-puppe', 'der-spielplatz', 'das-rollenspiel'] },
      { de: 'Gesellschaftsspiele', zh: '桌上遊戲', words: ['karten-spielen', 'das-kartenspiel', 'wuerfeln', 'die-spielfigur', 'die-regel'] },
      { de: 'Rätsel und Quiz', zh: '猜謎與問答', hub: 'das-raetsel', words: ['das-quiz', 'loesen', 'erraten'] },
      { de: 'Computerspiele', zh: '電腦遊戲', hub: 'das-computerspiel', words: ['der-computer', 'die-konsole'] },
      { de: 'Glücksspiel', zh: '賭博與彩券', hub: 'das-gluecksspiel', words: ['das-lotto', 'die-lotterie', 'der-jackpot', 'die-lottoziehung', 'spielsuechtig'] }
    ] },
  { slug: 'party-und-ausgehen', de: 'Party', zh: '派對與聚會', center: 'die-party',
    branches: [
      { de: 'feiern', zh: '慶祝', hub: 'feiern', words: ['die-feier', 'mitfeiern', 'die-stimmung'] },
      { de: 'Gast und Gastgeber', zh: '客人與主人', hub: 'der-gast', words: ['einladen', 'der-gastgeber'] },
      { de: 'Geburtstag', zh: '過生日', hub: 'der-geburtstag', words: ['die-geburtstagsparty', 'das-geschenk', 'die-torte', 'die-kerze', 'die-ueberraschungsparty'] },
      { de: 'ausgehen', zh: '晚上出去玩', words: ['die-kneipe', 'der-club', 'das-karaoke'] }
    ] },
  { slug: 'veranstaltungen', de: 'Veranstaltungen', zh: '活動與慶典', center: 'die-veranstaltung',
    branches: [
      { de: 'Feste, Festivals, Events', zh: '節慶與活動', hub: 'das-fest', words: ['das-festival', 'das-event'] },
      { de: 'veranstalten', zh: '舉辦', hub: 'veranstalten', words: ['stattfinden', 'organisieren'] },
      { de: 'Anmeldung und Teilnahme', zh: '報名與參加', hub: 'die-anmeldung', words: ['sich-anmelden', 'teilnehmen'] },
      { de: 'Volksfest', zh: '民俗慶典', hub: 'das-volksfest', words: ['der-karneval', 'das-festzelt', 'das-feuerwerk', 'das-fruehlingsfest'] },
      { de: 'traditionell und festlich', zh: '傳統與隆重', hub: 'traditionell', words: ['die-tradition', 'festlich'] }
    ] }
];
