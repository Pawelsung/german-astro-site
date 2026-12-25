// Feelings and opinions, ordered from showing and naming emotions to judging things and discussing them.
export default [
  { slug: 'gefuehle-zeigen', de: 'Gefühle zeigen', zh: '表達情緒',
    branches: [
      { de: 'Gefühl und Stimmung', zh: '感覺與心情', hub: 'das-gefuehl', words: ['sich-fuehlen', 'die-laune', 'die-stimmung', 'spueren', 'das-lebensgefuehl'] },
      { de: 'Lachen und Weinen', zh: '笑與哭', hub: 'lachen', words: ['laecheln', 'anlaecheln', 'weinen', 'der-gesichtsausdruck'] },
      { de: 'Humor', zh: '幽默', hub: 'der-humor', words: ['lustig', 'witzig', 'der-witz', 'einen-scherz-machen'] },
      { de: 'Stimme', zh: '聲音', hub: 'die-stimme', words: ['schreien', 'schweigen'] },
      { de: 'Scham und Verlegenheit', zh: '羞愧與尷尬', words: ['schuechtern', 'peinlich', 'sich-schaemen'] }
    ] },
  { slug: 'gute-gefuehle', de: 'Gute Gefühle', zh: '正面情緒',
    branches: [
      { de: 'Freude und Dankbarkeit', zh: '喜悅與感激', hub: 'die-freude', words: ['gluecklich', 'froh', 'froehlich', 'sich-freuen', 'sich-freuen-ueber', 'dankbar'] },
      { de: 'Zufriedenheit und Stolz', zh: '滿意與自豪', hub: 'die-zufriedenheit', words: ['zufrieden', 'zufrieden-mit', 'stolz', 'stolz-auf'] },
      { de: 'Begeisterung', zh: '熱情與興奮', hub: 'die-begeisterung', words: ['aufregend', 'begeistert', 'begeistern'] },
      { de: 'sich wohlfühlen', zh: '舒服自在', hub: 'sich-wohlfuehlen', words: ['angenehm', 'sich-zu-hause-fuehlen', 'die-geborgenheit'] },
      { de: 'genießen', zh: '享受', hub: 'geniessen', words: ['der-genuss', 'der-geniesser'] }
    ] },
  { slug: 'traurig-und-enttaeuscht', de: 'Traurig und enttäuscht', zh: '難過與失望',
    branches: [
      { de: 'traurig', zh: '悲傷沮喪', hub: 'traurig', words: ['ungluecklich', 'deprimiert', 'verzweifelt'] },
      { de: 'Enttäuschung und Unzufriedenheit', zh: '失望與不滿', hub: 'die-enttaeuschung', words: ['enttaeuscht', 'enttaeuschen', 'unzufrieden', 'die-unzufriedenheit'] },
      { de: 'Heimweh und Einsamkeit', zh: '想家與孤單', hub: 'das-heimweh', words: ['allein', 'einsam'] },
      { de: 'Reue und Gewissen', zh: '後悔與良心', words: ['es-tut-mir-leid', 'bereuen', 'die-gewissensfrage'] },
      { de: 'Trost und Mitgefühl', zh: '安慰與同情', hub: 'das-mitgefuehl', words: ['troesten', 'das-mitleid', 'das-verstaendnis'] }
    ] },
  { slug: 'aerger-und-wut', de: 'Ärger und Wut', zh: '生氣與憤怒',
    branches: [
      { de: 'Ärger', zh: '生氣惱火', hub: 'der-aerger', words: ['aergern', 'sich-aergern-ueber', 'aufregen', 'nerven'] },
      { de: 'wütend', zh: '憤怒不悅', hub: 'wuetend', words: ['sauer', 'aergerlich', 'veraergert'] },
      { de: 'schimpfen', zh: '罵人與抱怨', words: ['bloed', 'sich-beschweren', 'spinnen', 'verdammter-mist'] },
      { de: 'Streit und Versöhnung', zh: '爭吵與和好', hub: 'der-streit', words: ['streiten', 'sich-entschuldigen', 'verzeihen', 'versoehnen'] }
    ] },
  { slug: 'angst-und-mut', de: 'Angst und Mut', zh: '害怕與勇氣',
    branches: [
      { de: 'Angst', zh: '恐懼害怕', hub: 'die-angst', words: ['angst-haben', 'angst-haben-vor', 'aengstlich', 'fuerchten', 'die-flugangst'] },
      { de: 'Sorgen', zh: '擔心憂慮', hub: 'die-sorge', words: ['sich-sorgen-machen-um', 'befuerchten'] },
      { de: 'Nervosität und Aufregung', zh: '緊張與激動', hub: 'die-nervositaet', words: ['nervoes', 'aufgeregt', 'die-aufregung'] },
      { de: 'Unsicherheit', zh: '不安與沒把握', words: ['unsicher', 'sich-unsicher-fuehlen'] },
      { de: 'Schreck und Schock', zh: '驚嚇與震驚', words: ['erschrecken', 'geschockt'] },
      { de: 'Mut und Selbstbewusstsein', zh: '勇氣與自信', hub: 'der-mut', words: ['mutig', 'selbstbewusst', 'entschlossen'] }
    ] },
  { slug: 'stress-und-entspannung', de: 'Stress und Entspannung', zh: '壓力與放鬆',
    branches: [
      { de: 'Stress', zh: '壓力', hub: 'der-stress', words: ['anstrengend', 'gestresst', 'stressig', 'der-druck', 'ueberfordern'] },
      { de: 'Geduld und Ruhe', zh: '耐心與冷靜', hub: 'die-geduld', words: ['ungeduldig', 'geduldig', 'aushalten', 'sich-beruhigen', 'beruhigen-sie-sich'] },
      { de: 'Entspannung', zh: '放鬆', hub: 'die-entspannung', words: ['sich-entspannen', 'entspannt', 'locker', 'die-entspannungsuebung'] },
      { de: 'Erleichterung', zh: '鬆一口氣', hub: 'die-erleichterung', words: ['zum-glueck', 'erleichtert'] }
    ] },
  { slug: 'interesse-und-langeweile', de: 'Interesse und Langeweile', zh: '興趣與無聊',
    branches: [
      { de: 'Interesse', zh: '感興趣', hub: 'das-interesse', words: ['interessant', 'interessieren', 'sich-interessieren-fuer', 'neugierig', 'das-desinteresse'] },
      { de: 'Vorlieben', zh: '個人喜好', hub: 'die-vorliebe', words: ['moegen', 'gern', 'lieber', 'gefallen', 'die-geschmackssache'] },
      { de: 'Lust und Motivation', zh: '興致與幹勁', hub: 'die-lust', words: ['motiviert', 'der-tatendrang', 'null-bock'] },
      { de: 'Langeweile', zh: '無聊', words: ['langweilig', 'sich-langweilen', 'uninteressant', 'langeweile-haben'] }
    ] },
  { slug: 'wuensche-und-erwartungen', de: 'Wünsche und Erwartungen', zh: '願望與期待',
    branches: [
      { de: 'Wünsche und Träume', zh: '願望與夢想', hub: 'der-wunsch', words: ['wuenschen', 'der-traum', 'traeumen', 'sich-erfuellen'] },
      { de: 'Hoffnung', zh: '希望', hub: 'die-hoffnung', words: ['hoffen', 'hoffentlich', 'optimistisch'] },
      { de: 'Erwartung', zh: '期待', hub: 'die-erwartung', words: ['sich-freuen-auf', 'gespannt', 'erwarten'] },
      { de: 'Überraschung', zh: '驚喜與意外', hub: 'die-ueberraschung', words: ['ueberraschen', 'ueberrascht', 'sich-wundern', 'na-so-was'] },
      { de: 'Glück und Pech', zh: '好運與倒楣', hub: 'das-glueck', words: ['glueck-haben', 'das-pech', 'der-gluecksbringer', 'ausgerechnet'] }
    ] },
  { slug: 'liebe-und-vertrauen', de: 'Liebe und Vertrauen', zh: '愛與信任',
    branches: [
      { de: 'Liebe', zh: '愛與戀愛', hub: 'die-liebe', words: ['lieben', 'verliebt-sein', 'romantisch', 'sich-verlieben'] },
      { de: 'Kuss und Umarmung', zh: '親吻與擁抱', words: ['der-kuss', 'umarmen'] },
      { de: 'Vertrauen und Treue', zh: '信任與忠誠', hub: 'das-vertrauen', words: ['ehrlich', 'treu', 'zuverlaessig'] },
      { de: 'Sehnsucht und Erinnerung', zh: '思念與回憶', hub: 'die-sehnsucht', words: ['vermissen', 'die-erinnerung'] },
      { de: 'Eifersucht und Hass', zh: '嫉妒與憎恨', words: ['hassen', 'eifersuechtig'] }
    ] },
  { slug: 'toll-oder-schrecklich', de: 'Toll oder schrecklich?', zh: '很棒還是很糟？',
    branches: [
      { de: 'toll', zh: '很棒', hub: 'toll', words: ['gut', 'super', 'cool', 'prima', 'fantastisch', 'grossartig', 'ausgezeichnet'] },
      { de: 'wunderbar', zh: '美好', hub: 'wunderbar', words: ['wunderschoen', 'herrlich', 'wundervoll'] },
      { de: 'beeindruckend', zh: '令人驚嘆', hub: 'beeindruckend', words: ['beeindruckt', 'unglaublich', 'der-wahnsinn', 'wahnsinnig'] },
      { de: 'schlimm', zh: '糟糕可怕', hub: 'schlimm', words: ['schlecht', 'unangenehm', 'schrecklich', 'furchtbar', 'unertraeglich'] },
      { de: 'komisch', zh: '奇怪可笑', hub: 'komisch', words: ['seltsam', 'merkwuerdig', 'verrueckt', 'laecherlich', 'ungewohnt'] },
      { de: 'Lob und Kritik', zh: '稱讚與批評', words: ['positiv', 'loben', 'die-kritik', 'kritisieren', 'uebertrieben'] }
    ] },
  { slug: 'meine-meinung', de: 'Meine Meinung', zh: '表達意見', center: 'die-meinung',
    branches: [
      { de: 'Standpunkt', zh: '立場與看法', hub: 'der-standpunkt', words: ['finden', 'glauben', 'meinen', 'die-ansicht', 'halten-von'] },
      { de: 'Zustimmung', zh: '同意', words: ['genau', 'einverstanden', 'zustimmen', 'einig'] },
      { de: 'Ablehnung', zh: '反對與拒絕', words: ['dagegen', 'ablehnen', 'widersprechen'] },
      { de: 'Zweifel und Vermutungen', zh: '懷疑與推測', hub: 'der-zweifel', words: ['vielleicht', 'sicher', 'wahrscheinlich', 'die-vermutung', 'zweifeln'] },
      { de: 'egal', zh: '無所謂', hub: 'egal', words: ['das-macht-mir-nichts-aus', 'meinetwegen'] },
      { de: 'Umgangston', zh: '說話的態度', words: ['freundlich', 'hoeflich', 'unhoeflich', 'ehrlich', 'ernst'] }
    ] }
];
