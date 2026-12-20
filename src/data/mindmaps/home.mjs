// Mind maps for the topic "home". Format and rules: tools/mindmap/README.md. Check with `node tools/mindmap/check-maps.mjs`.
export default [
  { slug: 'kueche', de: 'Küche', zh: '廚房', center: 'die-kueche',
    branches: [
      { de: 'Geräte', zh: '電器', words: ['der-kuehlschrank', 'der-herd', 'der-backofen', 'die-mikrowelle', 'die-spuelmaschine', 'die-kuechenmaschine'] },
      { de: 'kochen', zh: '烹調動作', hub: 'kochen', words: ['schneiden', 'schaelen', 'ruehren', 'mischen', 'braten', 'backen', 'fein'] },
      { de: 'Geschirr', zh: '杯盤與容器', hub: 'das-geschirr', words: ['der-teller', 'die-tasse', 'das-glas', 'der-becher', 'die-kanne', 'die-flasche', 'die-dose'] },
      { de: 'Zutaten', zh: '調味與材料', hub: 'die-zutat', words: ['das-salz', 'der-pfeffer', 'der-zucker', 'das-mehl', 'das-oel', 'das-rezept'] },
      { de: 'Besteck', zh: '刀叉湯匙', hub: 'das-besteck', words: ['die-gabel', 'das-messer', 'der-loeffel'] },
      { de: 'Töpfe und Abwasch', zh: '鍋具與清洗', words: ['der-topf', 'der-kochtopf', 'die-pfanne', 'spuelen', 'abwaschen'] }
    ] },
  { slug: 'wohnung', de: 'Wohnung', zh: '住宅與房間', center: 'die-wohnung',
    branches: [
      { de: 'Zimmer', zh: '各種房間', hub: 'das-zimmer', words: ['das-wohnzimmer', 'das-schlafzimmer', 'die-kueche', 'das-bad', 'der-flur', 'das-gaestezimmer', 'der-raum'] },
      { de: 'Tür und Fenster', zh: '門與窗', hub: 'die-tuer', words: ['das-fenster', 'aufmachen', 'offen', 'die-glastuer'] },
      { de: 'Wand, Boden, Decke', zh: '牆、地板、天花板', hub: 'die-wand', words: ['der-boden', 'die-decke'] },
      { de: 'wohnen', zh: '住與家', hub: 'wohnen', words: ['zu-hause', 'der-wohnort', 'drinnen', 'drin', 'das-zuhause'] }
    ] },
  { slug: 'haus', de: 'Haus', zh: '房子與大樓', center: 'das-haus',
    branches: [
      { de: 'Stockwerke', zh: '樓層', hub: 'der-stock', words: ['das-erdgeschoss', 'der-keller', 'das-dach', 'das-untergeschoss', '2-og'] },
      { de: 'Treppenhaus', zh: '樓梯與電梯', hub: 'das-treppenhaus', words: ['die-treppe', 'der-aufzug', 'der-lift'] },
      { de: 'Eingang', zh: '門口', hub: 'der-eingang', words: ['die-haustuer', 'klingeln', 'klopfen', 'der-briefkasten'] },
      { de: 'Schlüssel', zh: '鑰匙與上鎖', hub: 'der-schluessel', words: ['abschliessen', 'die-tuer-abschliessen', 'der-schluesseldienst', 'absperren', 'der-ersatzschluessel'] },
      { de: 'Nachbarn', zh: '鄰居與住戶規則', hub: 'der-nachbar', words: ['die-hausordnung', 'der-hausmeister'] },
      { de: 'Gebäude', zh: '建築', hub: 'das-gebaeude', words: ['bauen', 'der-wohnblock', 'die-wohnsiedlung'] }
    ] },
  { slug: 'moebel', de: 'Möbel', zh: '家具', center: 'die-moebel',
    branches: [
      { de: 'Tisch und Stuhl', zh: '桌椅', hub: 'der-tisch', words: ['der-stuhl', 'der-schreibtisch'] },
      { de: 'Sofa und Sessel', zh: '沙發與扶手椅', hub: 'das-sofa', words: ['die-couch', 'der-sessel'] },
      { de: 'Schrank', zh: '櫃子與收納', hub: 'der-schrank', words: ['der-kleiderschrank', 'das-regal', 'die-kommode', 'die-schublade'] },
      { de: 'Bett', zh: '床與寢具', hub: 'das-bett', words: ['die-bettdecke', 'das-kissen', 'die-bettwaesche'] },
      { de: 'einrichten', zh: '佈置家具', hub: 'einrichten', words: ['legen', 'haengen', 'die-einrichtung', 'das-moebelstueck', 'die-ausstattung'] }
    ] },
  { slug: 'dekoration', de: 'Dekoration', zh: '佈置與燈光', center: 'die-dekoration',
    branches: [
      { de: 'im Zimmer', zh: '房間擺設', words: ['der-teppich', 'der-vorhang', 'der-bilderrahmen', 'der-weihnachtsbaum'] },
      { de: 'Licht', zh: '燈與光', hub: 'das-licht', words: ['die-lampe', 'die-kerze', 'die-gluehbirne', 'die-taschenlampe', 'das-streichholz'] },
      { de: 'gemütlich', zh: '舒適與否', hub: 'gemuetlich', words: ['ungemuetlich', 'bequem', 'unbequem', 'geraeumig', 'stilvoll'] }
    ] },
  { slug: 'haushaltsgeraete', de: 'Haushaltsgeräte', zh: '家電與用電', center: 'das-haushaltsgeraet',
    branches: [
      { de: 'Geräte', zh: '常見家電', hub: 'das-geraet', words: ['die-waschmaschine', 'das-fernsehgeraet', 'die-fernbedienung', 'der-staubsauger', 'der-geschirrspueler'] },
      { de: 'an und aus', zh: '開關電器', words: ['anmachen', 'ausmachen', 'anschalten', 'ausschalten'] },
      { de: 'Strom', zh: '電與插座', hub: 'der-strom', words: ['die-steckdose', 'der-stecker'] },
      { de: 'Heizen und Lüften', zh: '冷暖與通風', hub: 'die-heizung', words: ['die-klimaanlage', 'heizen', 'lueften', 'der-ventilator'] },
      { de: 'kaputt', zh: '壞掉與修理', hub: 'kaputt', words: ['kaputtgehen', 'reparieren', 'die-reparatur'] }
    ] },
  { slug: 'haushalt', de: 'Haushalt', zh: '家事', center: 'der-haushalt',
    branches: [
      { de: 'putzen', zh: '打掃', hub: 'putzen', words: ['sauber', 'schmutzig', 'der-schmutz', 'die-hausarbeit', 'die-putzhilfe', 'reinigen'] },
      { de: 'Wäsche', zh: '洗衣', hub: 'die-waesche', words: ['waschen', 'waesche-waschen', 'das-waschmittel', 'aufhaengen', 'trocknen', 'buegeln'] },
      { de: 'Müll', zh: '垃圾', hub: 'der-muell', words: ['der-muelleimer', 'die-muelltonne', 'wegwerfen', 'der-abfall', 'der-abfalleimer', 'leeren', 'der-muellraum'] },
      { de: 'Ordnung', zh: '整齊與收拾', hub: 'die-ordnung', words: ['aufraeumen', 'ordentlich', 'unordentlich', 'das-chaos'] }
    ] },
  { slug: 'badezimmer', de: 'Bad', zh: '浴室', center: 'das-bad',
    branches: [
      { de: 'im Bad', zh: '浴室設備', words: ['die-dusche', 'die-toilette', 'die-badewanne', 'der-spiegel', 'das-klopapier'] },
      { de: 'duschen', zh: '洗澡', hub: 'duschen', words: ['das-handtuch', 'die-seife', 'das-shampoo'] },
      { de: 'Körperpflege', zh: '盥洗用品', words: ['die-zahnbuerste', 'die-zahnpasta', 'die-zahncreme', 'der-kamm', 'die-buerste', 'die-creme'] }
    ] },
  { slug: 'garten', de: 'Garten', zh: '花園與戶外', center: 'der-garten',
    branches: [
      { de: 'Gartenarbeit', zh: '園藝工作', hub: 'die-gartenarbeit', words: ['giessen', 'pflanzen', 'maehen', 'anbauen'] },
      { de: 'Pflanzen', zh: '植物與花圃', hub: 'die-pflanze', words: ['die-blume', 'der-baum', 'der-rasen', 'das-beet', 'das-blumenbeet'] },
      { de: 'draußen', zh: '戶外空間', words: ['der-balkon', 'die-terrasse', 'der-hof', 'der-innenhof', 'das-grundstueck'] }
    ] },
  { slug: 'wohnungssuche', de: 'Wohnungssuche', zh: '找房與租屋', center: 'die-wohnungssuche',
    branches: [
      { de: 'mieten', zh: '租與出租', hub: 'mieten', words: ['vermieten', 'der-mieter', 'der-mietvertrag', 'die-anzeige', 'besichtigen', 'der-vermieter', 'kuendigen'] },
      { de: 'Miete', zh: '租金與費用', hub: 'die-miete', words: ['der-mietpreis', 'die-kaution', 'die-nebenkosten', 'die-kaltmiete', 'die-warmmiete'] },
      { de: 'Wohnformen', zh: '居住型態', words: ['das-apartment', 'das-wohnheim', 'das-studentenwohnheim', 'das-heim', 'moebliert'] },
      { de: 'Wohngemeinschaft', zh: '合租', hub: 'die-wohngemeinschaft', words: ['der-mitbewohner', 'die-mitbewohnerin', 'der-putzplan', 'zusammenziehen'] }
    ] },
  { slug: 'umzug', de: 'Umzug', zh: '搬家與整修', center: 'der-umzug',
    branches: [
      { de: 'umziehen', zh: '搬進搬出', hub: 'umziehen', words: ['ausziehen', 'einziehen', 'die-einweihung'] },
      { de: 'packen', zh: '打包與搬運', hub: 'packen', words: ['der-karton', 'die-kiste', 'der-kasten', 'einpacken', 'ausraeumen', 'raeumen'] },
      { de: 'renovieren', zh: '整修', hub: 'renovieren', words: ['aufbauen', 'streichen', 'einbauen', 'abbauen'] },
      { de: 'Werkzeug', zh: '工具', hub: 'das-werkzeug', words: ['der-hammer', 'die-schere', 'die-leiter', 'die-schraube', 'der-schraubenzieher', 'einschlagen'] }
    ] }
];
