// Mind maps for the topic "city". Format and rules: tools/mindmap/README.md. Check with `node tools/mindmap/check-maps.mjs`.
export default [
  { slug: 'stadt-und-viertel', de: 'Stadt', zh: '城市的組成', center: 'die-stadt',
    branches: [
      { de: 'Städte', zh: '各種城市', words: ['die-hauptstadt', 'die-metropole', 'die-universitaetsstadt'] },
      { de: 'Stadtzentrum', zh: '市中心', hub: 'das-stadtzentrum', words: ['das-zentrum', 'die-altstadt', 'die-innenstadt'] },
      { de: 'Stadtviertel', zh: '街區', hub: 'das-stadtviertel', words: ['der-stadtteil', 'die-nachbarschaft', 'oertlich'] },
      { de: 'Stadtrand', zh: '市郊', hub: 'der-stadtrand', words: ['am-stadtrand', 'der-vorort'] },
      { de: 'Rathaus', zh: '市政廳', hub: 'das-rathaus', words: ['der-buergermeister', 'die-buergermeisterin', 'staedtisch'] },
      { de: 'Einwohner', zh: '居民', hub: 'der-einwohner', words: ['der-buerger', 'die-bevoelkerung'] }
    ] },
  { slug: 'stadt-oder-land', de: 'Stadt oder Land?', zh: '住城市還是鄉下',
    branches: [
      { de: 'Großstadt', zh: '大城市', hub: 'die-grossstadt', words: ['der-verkehr', 'belebt', 'lebendig', 'ueberfuellt'] },
      { de: 'Dorf', zh: '村莊', hub: 'das-dorf', words: ['im-dorf', 'der-bauernhof', 'aufs-land-fahren', 'laendlich', 'die-ortschaft', 'die-landwirtschaft'] },
      { de: 'Lage', zh: '位置與地段', hub: 'die-lage', words: ['zentral', 'die-umgebung', 'benachbart', 'abgelegen'] },
      { de: 'Lärm und Ruhe', zh: '噪音與安靜', hub: 'der-laerm', words: ['laut', 'ruhig', 'die-ruhe', 'stoeren'] },
      { de: 'Wohnqualität', zh: '居住品質', words: ['die-luft', 'barrierefrei', 'lebenswert'] },
      { de: 'Wohnort und Heimat', zh: '居住地與故鄉', hub: 'der-wohnort', words: ['wohnen', 'leben', 'die-heimat', 'die-heimatstadt'] }
    ] },
  { slug: 'strassen-und-plaetze', de: 'Straßen und Plätze', zh: '街道與廣場',
    branches: [
      { de: 'Straße', zh: '街道', hub: 'die-strasse', words: ['die-ecke', 'die-allee', 'die-fussgaengerzone', 'der-buergersteig'] },
      { de: 'Platz', zh: '廣場', hub: 'der-platz', words: ['der-markt', 'der-marktplatz', 'der-brunnen'] },
      { de: 'Park', zh: '公園', hub: 'der-park', words: ['spazieren-gehen', 'der-spielplatz', 'die-wiese'] },
      { de: 'Brücke und Fluss', zh: '橋與河流', hub: 'die-bruecke', words: ['der-fluss', 'das-ufer'] },
      { de: 'Parken und Schilder', zh: '停車與標誌', hub: 'parken', words: ['der-parkplatz', 'das-schild', 'die-zone'] }
    ] },
  { slug: 'gebaeude-und-baustelle', de: 'Gebäude und Baustelle', zh: '建築與工地', center: 'das-gebaeude',
    branches: [
      { de: 'im Gebäude', zh: '建築物裡', words: ['die-treppe', 'der-aufzug', 'der-ausgang', 'der-eingang', 'die-halle'] },
      { de: 'Aussehen', zh: '外觀', words: ['alt', 'modern', 'hoch', 'haesslich', 'riesig'] },
      { de: 'bauen', zh: '建造', hub: 'bauen', words: ['der-architekt', 'der-bau', 'das-grundstueck'] },
      { de: 'Baustelle', zh: '工地', hub: 'die-baustelle', words: ['der-arbeiter', 'die-maschine', 'das-gelaende'] },
      { de: 'abreißen oder modernisieren', zh: '拆除或翻新', hub: 'abreissen', words: ['renovieren', 'modernisieren', 'der-wiederaufbau'] }
    ] },
  { slug: 'schloss-kirche-museum', de: 'Sehenswürdigkeiten', zh: '名勝古蹟', center: 'die-sehenswuerdigkeit',
    branches: [
      { de: 'Kirche und Friedhof', zh: '教堂與墓園', hub: 'die-kirche', words: ['der-dom', 'das-kloster', 'der-friedhof'] },
      { de: 'Schloss', zh: '城堡', hub: 'das-schloss', words: ['der-koenig', 'der-turm', 'die-mauer', 'der-kaiser'] },
      { de: 'Denkmäler und Geschichte', zh: '古蹟與歷史', hub: 'das-denkmal', words: ['beruehmt', 'historisch', 'das-mittelalter'] },
      { de: 'Museum', zh: '博物館', hub: 'das-museum', words: ['ins-museum', 'die-ausstellung', 'die-eintrittskarte', 'das-naturmuseum', 'das-technikmuseum'] }
    ] },
  { slug: 'orte-in-der-stadt', de: 'Orte in der Stadt', zh: '城裡的各種場所',
    branches: [
      { de: 'Post', zh: '郵局', hub: 'die-post', words: ['der-brief', 'die-briefmarke', 'das-paket', 'der-briefkasten'] },
      { de: 'Bank und Automat', zh: '銀行與自助機', hub: 'die-bank', words: ['das-geld', 'das-konto', 'der-geldautomat', 'der-automat'] },
      { de: 'Bibliothek', zh: '圖書館', hub: 'die-bibliothek', words: ['das-buch', 'leise', 'ausleihen', 'zurueckgeben'] },
      { de: 'beim Friseur', zh: '在理髮店', hub: 'der-friseur', words: ['die-friseurin', 'das-haar', 'kurz', 'frisieren'] },
      { de: 'Polizei und Feuerwehr', zh: '警察與消防隊', hub: 'die-polizei', words: ['die-hilfe', 'rufen', 'die-feuerwehr', 'der-notfall', 'der-notruf', 'der-brand'] }
    ] },
  { slug: 'behoerde-und-antrag', de: 'Behördengang', zh: '去機關辦事', center: 'die-behoerde',
    branches: [
      { de: 'Amt', zh: '機關單位', hub: 'das-amt', words: ['das-buergeramt', 'das-standesamt', 'der-beamte', 'zustaendig'] },
      { de: 'Termin und Wartezeit', zh: '預約與等候', hub: 'der-termin', words: ['warten', 'die-nummer', 'der-schalter', 'die-wartezeit'] },
      { de: 'An- und Abmeldung', zh: '遷入遷出登記', hub: 'die-anmeldung', words: ['die-adresse', 'sich-anmelden', 'umziehen', 'abmelden'] },
      { de: 'Formular und Unterschrift', zh: '表格與簽名', hub: 'das-formular', words: ['ausfuellen', 'unterschreiben', 'die-unterschrift', 'angeben', 'die-angabe'] },
      { de: 'Antrag und Genehmigung', zh: '申請與核准', hub: 'der-antrag', words: ['beantragen', 'genehmigen', 'die-genehmigung', 'ablehnen'] }
    ] },
  { slug: 'ausweis-und-aufenthalt', de: 'Ausweis und Aufenthalt', zh: '證件與居留',
    branches: [
      { de: 'Ausweis', zh: '身分證件', hub: 'der-ausweis', words: ['der-personalausweis', 'der-reisepass', 'gueltig'] },
      { de: 'Aufenthaltserlaubnis', zh: '居留許可', hub: 'die-aufenthaltserlaubnis', words: ['das-visum', 'der-auslaender', 'verlaengern', 'die-staatsangehoerigkeit'] },
      { de: 'Botschaft und Konsulat', zh: '使館與領事館', hub: 'die-botschaft', words: ['das-ausland', 'das-konsulat'] },
      { de: 'Bescheinigung', zh: '證明文件', hub: 'die-bescheinigung', words: ['das-dokument', 'ausstellen', 'die-unterlagen'] },
      { de: 'Gebühr', zh: '規費', hub: 'die-gebuehr', words: ['bezahlen', 'kostenlos'] }
    ] }
];
