// Nature scenes, from the weather and the seasons to landscapes, animals and plants.
export default [
  { slug: 'wetter', de: 'Wetter', zh: '天氣', center: 'das-wetter',
    branches: [
      { de: 'Sonnenschein', zh: '晴天', hub: 'der-sonnenschein', words: ['die-sonne', 'sonnig'] },
      { de: 'Regen', zh: '下雨', hub: 'der-regen', words: ['regnen', 'der-regenschirm', 'nass', 'der-regentropfen', 'der-tropfen', 'der-schauer', 'der-dauerregen'] },
      { de: 'Schnee und Frost', zh: '雪與霜凍', hub: 'der-schnee', words: ['schneien', 'der-frost'] },
      { de: 'Wolken und Nebel', zh: '雲和霧', hub: 'die-wolke', words: ['bewoelkt', 'der-nebel'] },
      { de: 'Wind', zh: '颳風', hub: 'der-wind', words: ['windig', 'stuermisch'] },
      { de: 'Wetterbericht', zh: '氣象預報', hub: 'der-wetterbericht', words: ['die-vorhersage', 'der-niederschlag'] }
    ] },
  { slug: 'temperatur-und-klima', de: 'Temperatur und Klima', zh: '氣溫與氣候', center: 'die-temperatur',
    branches: [
      { de: 'Wie viel Grad?', zh: '氣溫幾度', words: ['der-grad', 'steigen', 'sinken'] },
      { de: 'Wärme und Hitze', zh: '溫暖與炎熱', hub: 'die-waerme', words: ['warm', 'heiss', 'schwitzen', 'die-hitze', 'die-hitzewelle'] },
      { de: 'Kälte', zh: '寒冷', hub: 'die-kaelte', words: ['kalt', 'kuehl', 'kalt-werden', 'eisig', 'frieren'] },
      { de: 'Luft', zh: '空氣', hub: 'die-luft', words: ['trocken', 'feucht'] },
      { de: 'Klima', zh: '氣候', hub: 'das-klima', words: ['tropisch', 'die-trockenheit', 'der-klimawandel'] }
    ] },
  { slug: 'vier-jahreszeiten', de: 'Jahreszeiten', zh: '四季', center: 'die-jahreszeit',
    branches: [
      { de: 'Frühling', zh: '春天', hub: 'der-fruehling', words: ['das-fruehjahr', 'bluehen', 'die-kirschbluete'] },
      { de: 'Sommer', zh: '夏天', hub: 'der-sommer', words: ['die-sommerferien', 'die-sonnenbrille', 'die-sonnencreme'] },
      { de: 'Herbst', zh: '秋天', hub: 'der-herbst', words: ['der-nebel', 'die-ernte', 'herbstlich'] },
      { de: 'Winter', zh: '冬天', hub: 'der-winter', words: ['der-schnee', 'schneien', 'das-eis', 'die-muetze'] }
    ] },
  { slug: 'unwetter', de: 'Unwetter und Katastrophen', zh: '暴風雨與災害', center: 'das-unwetter',
    branches: [
      { de: 'Gewitter und Sturm', zh: '雷雨與暴風', hub: 'das-gewitter', words: ['der-blitz', 'der-sturm', 'der-hagel'] },
      { de: 'Naturkatastrophen', zh: '天災', words: ['das-erdbeben', 'die-hitzewelle'] },
      { de: 'Feuer', zh: '火與火災', hub: 'das-feuer', words: ['die-feuerwehr', 'brennen', 'der-brand'] },
      { de: 'Schäden', zh: '損失與損害', hub: 'der-schaden', words: ['beschaedigt', 'zerstoeren'] },
      { de: 'Gefahr und Rettung', zh: '危險與救援', hub: 'die-gefahr', words: ['warnen', 'retten', 'ueberleben'] }
    ] },
  { slug: 'himmel-und-erde', de: 'Himmel und Erde', zh: '天空與地球', center: 'der-himmel',
    branches: [
      { de: 'Sonne und Licht', zh: '太陽與光線', hub: 'die-sonne', words: ['hell', 'das-licht', 'der-sonnenaufgang', 'der-sonnenuntergang'] },
      { de: 'Nachthimmel', zh: '夜空', words: ['dunkel', 'der-mond', 'der-stern', 'leuchten'] },
      { de: 'Erde', zh: '地球', hub: 'die-erde', words: ['die-welt', 'der-kontinent'] }
    ] },
  { slug: 'landschaften', de: 'Landschaft', zh: '山川地貌', center: 'die-landschaft',
    branches: [
      { de: 'Berge und Täler', zh: '山與山谷', hub: 'der-berg', words: ['das-gebirge', 'das-tal', 'auf-einem-huegel', 'steil'] },
      { de: 'in der Natur', zh: '大自然中', hub: 'die-natur', words: ['der-wald', 'die-wiese', 'das-feld'] },
      { de: 'Flüsse und Seen', zh: '河流與湖泊', hub: 'der-fluss', words: ['der-see', 'das-ufer'] },
      { de: 'Flüsse in Deutschland', zh: '德國的河流', words: ['der-rhein', 'der-main', 'die-donau', 'die-elbe', 'die-oder'] },
      { de: 'Wüste', zh: '沙漠', hub: 'die-wueste', words: ['der-sand', 'der-stein'] }
    ] },
  { slug: 'am-meer', de: 'Am Meer', zh: '在海邊', center: 'das-meer',
    branches: [
      { de: 'Strand', zh: '海灘', hub: 'der-strand', words: ['der-sand', 'der-sandstrand', 'die-muschel'] },
      { de: 'Küste und Inseln', zh: '海岸與島嶼', hub: 'die-kueste', words: ['die-insel', 'die-nordsee'] },
      { de: 'schwimmen und baden', zh: '游泳與玩水', hub: 'schwimmen', words: ['die-badehose', 'tauchen', 'der-wassersport', 'planschen'] },
      { de: 'Hafen und Schiffe', zh: '港口與船', hub: 'der-hafen', words: ['das-schiff', 'die-faehre'] }
    ] },
  { slug: 'tiere', de: 'Tiere', zh: '動物', center: 'das-tier',
    branches: [
      { de: 'Haustiere', zh: '寵物', hub: 'das-haustier', words: ['der-hund', 'die-katze', 'fuettern', 'bellen'] },
      { de: 'Vögel', zh: '鳥類', hub: 'der-vogel', words: ['der-spatz', 'der-papagei', 'der-rabe'] },
      { de: 'Wildtiere', zh: '野生動物', hub: 'das-wildtier', words: ['der-affe', 'der-baer', 'der-loewe', 'der-tiger', 'die-schlange', 'wild'] },
      { de: 'Insekten', zh: '昆蟲', hub: 'das-insekt', words: ['die-biene', 'die-muecke', 'die-fliege', 'der-kaefer'] },
      { de: 'kleine Tiere', zh: '小動物', words: ['die-maus', 'die-schnecke'] },
      { de: 'im und am Wasser', zh: '水中與水邊', words: ['der-fisch', 'der-frosch'] }
    ] },
  { slug: 'auf-dem-bauernhof', de: 'Bauernhof', zh: '農場', center: 'der-bauernhof',
    branches: [
      { de: 'Nutztiere', zh: '農場動物', words: ['das-pferd', 'die-kuh', 'das-schwein', 'das-huhn', 'das-schaf', 'das-kalb', 'das-vieh'] },
      { de: 'Feld und Ernte', zh: '田地與收成', hub: 'das-feld', words: ['anbauen', 'wachsen', 'die-ernte'] },
      { de: 'Bauern und Landwirtschaft', zh: '農民與農業', hub: 'der-bauer', words: ['der-landwirt', 'der-milchbauer', 'die-landwirtschaft'] },
      { de: 'Produkte vom Bauernhof', zh: '農產品', words: ['die-milch', 'das-ei', 'das-obst', 'das-gemuese'] }
    ] },
  { slug: 'pflanzenwelt', de: 'Pflanzen', zh: '植物', center: 'die-pflanze',
    branches: [
      { de: 'Blumen', zh: '花朵', hub: 'die-blume', words: ['die-rose', 'der-rosenstrauss', 'bluehen'] },
      { de: 'Bäume', zh: '樹木', hub: 'der-baum', words: ['der-wald', 'das-holz'] },
      { de: 'Blätter und Wurzeln', zh: '葉與根', words: ['das-blatt', 'das-kleeblatt', 'die-wurzel'] },
      { de: 'gärtnern', zh: '種植與照顧', hub: 'gaertnern', words: ['pflanzen', 'giessen', 'wachsen'] }
    ] }
];
