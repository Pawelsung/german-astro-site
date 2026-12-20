// Mind maps for the topic "food". Format and rules: tools/mindmap/README.md. Check with `node tools/mindmap/check-maps.mjs`.
// The kitchen itself (appliances, cooking verbs, dishes and cutlery, salt/pepper/sugar/flour/oil) is the Küche map in home.mjs.
export default [
  { slug: 'fruehstueck', de: 'Frühstück', zh: '早餐', center: 'das-fruehstueck',
    branches: [
      { de: 'Brot', zh: '麵包類', hub: 'das-brot', words: ['das-broetchen', 'das-croissant', 'der-toast', 'die-brezel', 'die-scheibe'] },
      { de: 'aufs Brot', zh: '抹的夾的', words: ['der-kaese', 'die-marmelade', 'der-honig', 'der-schinken'] },
      { de: 'Eier', zh: '蛋', hub: 'das-ei', words: ['das-ruehrei', 'das-spiegelei', 'gekochte-eier'] },
      { de: 'Milchprodukte', zh: '乳製品', hub: 'das-milchprodukt', words: ['die-milch', 'die-butter', 'der-joghurt', 'der-quark', 'die-vollmilch', 'die-magermilch', 'die-milchtuete'] },
      { de: 'frühstücken', zh: '吃早餐', hub: 'fruehstuecken', words: ['fruehstueck-machen', 'kaffee-trinken'] }
    ] },
  { slug: 'essen', de: 'Essen', zh: '吃飯', center: 'das-essen',
    branches: [
      { de: 'Mahlzeiten', zh: '一日三餐', hub: 'die-mahlzeit', words: ['das-mittagessen', 'das-abendessen', 'nach-dem-essen', 'zu-mittag-essen', 'zu-abend-essen', 'der-snack'] },
      { de: 'essen', zh: '吃', hub: 'essen', words: ['aufessen', 'mitessen'] },
      { de: 'Hunger', zh: '餓與飽', hub: 'der-hunger', words: ['hungrig', 'satt', 'die-portion', 'die-extraportion'] },
      { de: 'gesund essen', zh: '健康飲食', words: ['fettarm', 'die-kalorie', 'das-fett', 'mager', 'ausgewogen', 'die-essgewohnheit'] }
    ] },
  { slug: 'obst', de: 'Obst', zh: '水果', center: 'das-obst',
    branches: [
      { de: 'Früchte', zh: '各種水果', hub: 'die-frucht', words: ['der-apfel', 'die-banane', 'die-birne', 'die-erdbeere', 'die-weintraube', 'die-zitrone', 'der-obstsalat'] },
      { de: 'Steinobst', zh: '核果類', words: ['die-kirsche', 'der-pfirsich', 'die-aprikose', 'die-pflaume'] },
      { de: 'Nüsse', zh: '堅果', hub: 'die-nuss', words: ['die-erdnuss', 'die-nussmischung'] },
      { de: 'frisch', zh: '新鮮當季', hub: 'frisch', words: ['fruchtig', 'saisonal'] }
    ] },
  { slug: 'gemuese', de: 'Gemüse', zh: '蔬菜', center: 'das-gemuese',
    branches: [
      { de: 'im Salat', zh: '沙拉裡的菜', hub: 'der-salat', words: ['die-tomate', 'die-gurke', 'die-paprika', 'die-olive', 'gemischter-salat'] },
      { de: 'zum Kochen', zh: '煮熟吃的', words: ['die-karotte', 'der-spinat', 'die-bohne', 'die-aubergine', 'der-pilz'] },
      { de: 'Zwiebel und Knoblauch', zh: '蔥蒜類', hub: 'die-zwiebel', words: ['der-knoblauch', 'die-fruehlingszwiebel', 'die-lauchzwiebel'] },
      { de: 'vegetarisch', zh: '吃素', hub: 'vegetarisch', words: ['der-vegetarier', 'der-veganer', 'pflanzlich'] }
    ] },
  { slug: 'fleisch-und-fisch', de: 'Fleisch und Fisch', zh: '肉與魚', center: 'das-fleisch',
    branches: [
      { de: 'Fleischsorten', zh: '肉的種類', words: ['das-schweinefleisch', 'das-huehnerfleisch', 'das-haehnchen', 'die-haehnchenbrust', 'das-rind'] },
      { de: 'Wurst', zh: '香腸', hub: 'die-wurst', words: ['die-bratwurst', 'die-salami', 'die-weisswurst'] },
      { de: 'Fisch', zh: '魚與海鮮', hub: 'der-fisch', words: ['der-thunfisch', 'der-hering', 'die-meeresfruechte', 'die-forelle'] },
      { de: 'Fleischgerichte', zh: '肉類料理與熟度', words: ['das-schnitzel', 'das-steak', 'das-schweinekotelett', 'der-sonntagsbraten', 'grillen', 'medium', 'roh'] },
      { de: 'beim Metzger', zh: '在肉舖', hub: 'der-metzger', words: ['der-fleischer', 'das-gramm'] }
    ] },
  { slug: 'gerichte', de: 'Gerichte', zh: '常見餐點', center: 'das-gericht',
    branches: [
      { de: 'Kartoffeln', zh: '馬鈴薯料理', hub: 'die-kartoffel', words: ['die-pommes-frites', 'die-bratkartoffeln', 'der-kartoffelsalat', 'der-knoedel'] },
      { de: 'Nudeln, Reis, Suppe', zh: '麵、飯、湯', words: ['die-nudel', 'der-reis', 'die-suppe', 'indisches-curry', 'die-teigtasche'] },
      { de: 'schnelles Essen', zh: '快速簡餐', words: ['die-pizza', 'das-sandwich'] },
      { de: 'mit Käse', zh: '起司料理', words: ['der-schafskaese', 'das-kaesefondue', 'das-raclette', 'der-brokkoli-auflauf'] },
      { de: 'zubereiten', zh: '料理方式', hub: 'zubereiten', words: ['der-kochkurs', 'die-zubereitung', 'erhitzen', 'einweichen', 'pressen'] }
    ] },
  { slug: 'geschmack', de: 'Geschmack', zh: '味道', center: 'der-geschmack',
    branches: [
      { de: 'schmecken', zh: '嚐與聞', hub: 'schmecken', words: ['probieren', 'lecker', 'leckeres-essen', 'der-geruch', 'duften'] },
      { de: 'wie es schmeckt', zh: '形容味道', words: ['suess', 'scharf', 'mild', 'versalzen', 'fettig'] },
      { de: 'Gewürze und Kräuter', zh: '香料與香草', hub: 'das-gewuerz', words: ['der-chili', 'der-ingwer', 'der-zimt', 'das-kraut', 'die-prise'] },
      { de: 'zum Würzen', zh: '醬料與調味', words: ['die-sosse', 'der-essig', 'der-senf'] }
    ] },
  { slug: 'getraenke', de: 'Getränke', zh: '飲料', center: 'das-getraenk',
    branches: [
      { de: 'Wasser', zh: '水', hub: 'das-wasser', words: ['das-mineralwasser', 'stilles-wasser', 'das-leitungswasser', 'das-quellwasser', 'die-kohlensaeure'] },
      { de: 'kalte Getränke', zh: '冷飲', words: ['der-saft', 'der-orangensaft', 'die-cola', 'die-limonade', 'der-eistee'] },
      { de: 'heiße Getränke', zh: '熱飲', words: ['der-kaffee', 'der-tee', 'der-milchkaffee', 'eine-tasse-kaffee', 'der-kakao', 'das-koffein'] },
      { de: 'Alkohol', zh: '酒類', hub: 'der-alkohol', words: ['das-bier', 'der-wein', 'der-rotwein', 'der-gluehwein', 'der-sekt'] },
      { de: 'trinken', zh: '喝', hub: 'trinken', words: ['der-durst', 'etwas-zum-trinken', 'durstig', 'austrinken', 'erfrischend'] }
    ] },
  { slug: 'suesses', de: 'Süßes', zh: '甜食', center: 'die-suessigkeiten',
    branches: [
      { de: 'Kuchen', zh: '蛋糕與烘焙', hub: 'der-kuchen', words: ['der-apfelkuchen', 'die-torte', 'das-plaetzchen', 'der-lebkuchen', 'die-zimtschnecke', 'der-teig', 'das-gebaeck'] },
      { de: 'Schokolade', zh: '巧克力', hub: 'die-schokolade', words: ['der-schokoriegel', 'die-praline'] },
      { de: 'zum Naschen', zh: '糖果零嘴', words: ['das-eis', 'das-bonbon', 'der-kaugummi', 'der-karamell'] }
    ] },
  { slug: 'im-restaurant', de: 'Im Restaurant', zh: '在餐廳', center: 'das-restaurant',
    branches: [
      { de: 'Lokale', zh: '各種餐館', hub: 'das-lokal', words: ['das-cafe', 'das-gasthaus', 'die-gaststaette', 'das-kaffeehaus', 'die-konditorei', 'der-imbiss', 'die-weinstube'] },
      { de: 'bestellen', zh: '點餐與服務', hub: 'bestellen', words: ['der-kellner', 'die-speisekarte', 'zum-mitnehmen', 'servieren', 'das-trinkgeld', 'die-theke'] },
      { de: 'Menü', zh: '套餐順序', hub: 'das-menue', words: ['die-hauptspeise', 'die-nachspeise', 'die-vorspeise', 'die-beilage', 'die-spezialitaet'] }
    ] }
];
