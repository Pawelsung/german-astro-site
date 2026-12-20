// Mind maps for the topic "daily". Format and rules: tools/mindmap/README.md. Check with `node tools/mindmap/check-maps.mjs`.
export default [
  { slug: 'tagesablauf', de: 'Tagesablauf', zh: '一天的作息', center: 'der-tagesablauf',
    branches: [
      { de: 'Morgen', zh: '早晨', hub: 'der-morgen', words: ['aufstehen', 'aufwachen', 'wecken', 'ausschlafen', 'verschlafen'] },
      { de: 'im Bad', zh: '在浴室', words: ['duschen', 'die-zahnbuerste', 'der-kamm'] },
      { de: 'Alltag', zh: '日常與習慣', hub: 'der-alltag', words: ['das-leben', 'normalerweise', 'die-gewohnheit', 'alltaeglich', 'das-ritual', 'die-abwechslung', 'immer-dasselbe'] },
      { de: 'erledigen', zh: '把事情做完', hub: 'erledigen', words: ['tun', 'die-liste', 'weitermachen', 'sich-beeilen', 'sich-beschaeftigen', 'die-eile', 'nebenbei'] },
      { de: 'Pause', zh: '休息', hub: 'die-pause', words: ['die-ruhe', 'sich-ausruhen', 'verbringen', 'das-tagebuch'] },
      { de: 'schlafen', zh: '睡覺', hub: 'schlafen', words: ['ins-bett-gehen', 'gute-nacht', 'einschlafen'] }
    ] },
  { slug: 'gruss-und-abschied', de: 'Grüßen, Danken, Bitten', zh: '問候與客套話',
    branches: [
      { de: 'begrüßen', zh: '打招呼', hub: 'begruessen', words: ['hallo', 'guten-morgen', 'guten-tag', 'guten-abend', 'wie-geht-s', 'es-geht-mir-sehr-gut'] },
      { de: 'sich verabschieden', zh: '道別', hub: 'sich-verabschieden', words: ['tschuess', 'auf-wiedersehen', 'bis-bald', 'bis-gleich', 'mach-es-gut', 'pass-auf-dich-auf'] },
      { de: 'danken', zh: '道謝', hub: 'danken', words: ['danke', 'bitte', 'vielen-dank', 'gern', 'sich-bedanken'] },
      { de: 'sich entschuldigen', zh: '道歉', hub: 'sich-entschuldigen', words: ['die-entschuldigung', 'aus-versehen', 'das-missgeschick'] },
      { de: 'Hilfe', zh: '求助', hub: 'die-hilfe', words: ['helfen', 'brauchen', 'rufen'] },
      { de: 'ja oder nein', zh: '是或不是', words: ['ja', 'nein'] }
    ] },
  { slug: 'besuch-und-einladung', de: 'Besuch', zh: '邀約與拜訪', center: 'der-besuch',
    branches: [
      { de: 'einladen', zh: '邀約', hub: 'einladen', words: ['die-einladung', 'sich-verabreden', 'sich-melden', 'vorhaben', 'nichts-vorhaben', 'nichts-geplant-haben'] },
      { de: 'kommen', zh: '來訪', hub: 'kommen', words: ['besuchen', 'mitkommen', 'abholen', 'mitbringen', 'der-gast'] },
      { de: 'Glückwunsch', zh: '祝賀與禮物', hub: 'der-glueckwunsch', words: ['das-geschenk', 'die-karte', 'gratulieren', 'einen-guten-rutsch-ins-neue-jahr'] },
      { de: 'bleiben', zh: '坐下與停留', hub: 'bleiben', words: ['sich-setzen', 'setzen-sie-sich', 'sitzen', 'warten'] },
      { de: 'gehen', zh: '離開', hub: 'gehen', words: ['nach-hause', 'heimgehen', 'weggehen', 'frueher-gehen-muessen', 'wiederkommen', 'fortgehen'] }
    ] },
  { slug: 'kleidung', de: 'Kleidung', zh: '衣物穿著', center: 'die-kleidung',
    branches: [
      { de: 'Kleidungsstücke', zh: '衣服鞋子', words: ['das-kleid', 'der-mantel', 'der-anzug', 'der-stiefel', 'die-regensachen'] },
      { de: 'anziehen', zh: '穿與脫', hub: 'anziehen', words: ['ausziehen', 'tragen', 'der-knopf'] },
      { de: 'Schmuck', zh: '首飾', hub: 'der-schmuck', words: ['der-ring', 'die-kette'] },
      { de: 'alte Kleidung', zh: '舊衣處理', words: ['naehen', 'die-altkleider', 'der-sack'] }
    ] },
  { slug: 'handgriffe', de: 'mit den Händen', zh: '手上的動作',
    branches: [
      { de: 'holen', zh: '拿、帶、用', hub: 'holen', words: ['nehmen', 'mitnehmen', 'zurueckbringen', 'kriegen', 'gebrauchen'] },
      { de: 'stellen', zh: '放與擺', hub: 'stellen', words: ['setzen', 'abstellen', 'legen', 'haengen', 'aufstellen', 'stecken', 'schieben'] },
      { de: 'auf und zu', zh: '開關門窗', words: ['oeffnen', 'schliessen', 'zumachen', 'zudruecken'] },
      { de: 'anfassen', zh: '碰、搖、裝', hub: 'anfassen', words: ['schuetteln', 'fuellen'] }
    ] },
  { slug: 'ordnung-im-alltag', de: 'Ordnung halten', zh: '找東西與收拾', center: 'die-ordnung',
    branches: [
      { de: 'suchen', zh: '找東西', hub: 'suchen', words: ['wiederfinden', 'weg-sein', 'der-schluesselbund', 'verlegen', 'die-fundsachen'] },
      { de: 'sortieren', zh: '分類與收納', hub: 'sortieren', words: ['aufbewahren', 'beschriften', 'die-unordnung'] },
      { de: 'Papier', zh: '紙張與黏貼', hub: 'das-papier', words: ['der-zettel', 'der-umschlag', 'kleben', 'einwerfen', 'zerschneiden'] }
    ] }
];
