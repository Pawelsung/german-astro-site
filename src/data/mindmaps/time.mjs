// Time, calendar, order, numbers and amounts. Words with a natural order (days, months, frequency, numbers) keep it.
export default [
  { slug: 'uhrzeit', de: 'Uhrzeit', zh: '幾點與準時', center: 'die-uhrzeit',
    branches: [
      { de: 'Wie viel Uhr ist es?', zh: '現在幾點', words: ['die-uhr', 'halb', 'das-viertel'] },
      { de: 'Stunden, Minuten, Sekunden', zh: '時、分、秒', words: ['die-stunde', 'die-minute', 'die-sekunde'] },
      { de: 'wann?', zh: '什麼時候', hub: 'wann', words: ['um', 'vor', 'nach', 'ab', 'bis', 'gegen'] },
      { de: 'früh, pünktlich, spät', zh: '早、準時、晚', words: ['frueh', 'spaet', 'puenktlich', 'unpuenktlich', 'spaetestens', 'rechtzeitig', 'die-puenktlichkeit'] }
    ] },
  { slug: 'tageszeiten', de: 'Tageszeiten', zh: '一天的時段',
    branches: [
      { de: 'Morgen, Mittag, Abend', zh: '早、中、晚', words: ['der-morgen', 'der-mittag', 'der-nachmittag', 'der-abend', 'die-nacht', 'die-mitternacht'] },
      { de: 'morgens, mittags, abends', zh: '每天早中晚', words: ['morgens', 'vormittags', 'mittags', 'nachmittags', 'abends', 'nachts', 'tagsueber'] },
      { de: 'heute und morgen', zh: '今天與明天', words: ['heute-morgen', 'heute-abend', 'morgen-frueh', 'morgen-vormittag'] }
    ] },
  { slug: 'woche-und-wochentage', de: 'Woche', zh: '一週七天', center: 'die-woche',
    branches: [
      { de: 'Montag bis Freitag', zh: '週一到週五', words: ['der-montag', 'der-dienstag', 'der-mittwoch', 'der-donnerstag', 'der-freitag'] },
      { de: 'Wochenende', zh: '週末', hub: 'das-wochenende', words: ['der-samstag', 'der-sonntag', 'am-wochenende'] },
      { de: 'jede Woche', zh: '每週', words: ['montags', 'dienstags', 'mittwochs', 'wochentags'] },
      { de: 'letzte Woche', zh: '上週', hub: 'letzte-woche', words: ['vergangen', 'vorig'] },
      { de: 'nächste und übernächste Woche', zh: '下週與下下週', hub: 'naechste-woche', words: ['kommend', 'uebernaechst'] }
    ] },
  { slug: 'jahr-und-monate', de: 'Jahr', zh: '一年的月份、季節、節日', center: 'das-jahr',
    branches: [
      { de: 'Januar bis Juni', zh: '一月到六月', words: ['der-januar', 'der-februar', 'der-maerz', 'der-april', 'der-mai', 'der-juni'] },
      { de: 'Juli bis Dezember', zh: '七月到十二月', words: ['der-juli', 'der-august', 'der-september', 'der-oktober', 'der-november', 'der-dezember'] },
      { de: 'Jahreszeiten', zh: '季節', hub: 'die-jahreszeit', words: ['der-fruehling', 'der-sommer', 'der-herbst', 'der-winter'] },
      { de: 'Datum und Kalender', zh: '日期與日曆', hub: 'das-datum', words: ['der-tag', 'der-monat', 'der-kalender', 'der-geburtstag'] },
      { de: 'Feiertage und Ferien', zh: '節日與假期', hub: 'der-feiertag', words: ['die-ferien', 'die-sommerferien', 'zu-weihnachten', 'die-neujahrsnacht', 'an-neujahr', 'die-saison'] }
    ] },
  { slug: 'gestern-heute-morgen', de: 'Gestern, heute, morgen', zh: '過去、現在、未來',
    branches: [
      { de: 'Vergangenheit', zh: '過去', hub: 'die-vergangenheit', words: ['gestern', 'vorgestern', 'damals'] },
      { de: 'vor Kurzem', zh: '不久前', hub: 'vor-kurzem', words: ['eben', 'vorhin', 'neulich', 'kuerzlich', 'in-letzter-zeit'] },
      { de: 'Gegenwart', zh: '現在', hub: 'die-gegenwart', words: ['jetzt', 'heute', 'gerade', 'aktuell', 'momentan', 'zurzeit', 'heutig'] },
      { de: 'sofort oder später', zh: '馬上或稍後', hub: 'sofort', words: ['gleich', 'nachher', 'bald', 'spaeter'] },
      { de: 'Zukunft', zh: '未來', hub: 'die-zukunft', words: ['morgen', 'uebermorgen', 'naechstes-jahr', 'irgendwann', 'morgig', 'zukuenftig'] }
    ] },
  { slug: 'frueher-und-heute', de: 'Früher und heute', zh: '從前與現在',
    branches: [
      { de: 'Rückblick', zh: '回顧往事', hub: 'der-rueckblick', words: ['die-jugend', 'die-kindheit', 'sich-erinnern', 'zu-der-zeit'] },
      { de: 'Jahrzehnte und Jahrhunderte', zh: '年代與世紀', words: ['das-jahrzehnt', 'das-jahrhundert', 'das-mittelalter'] },
      { de: 'schon mal?', zh: '有沒有過', hub: 'schon-mal', words: ['zuletzt', 'jemals'] },
      { de: 'schon oder noch nicht?', zh: '已經或還沒', words: ['schon', 'noch', 'noch-nicht', 'erst', 'endlich', 'bereits', 'laengst'] },
      { de: 'bis heute', zh: '到現在', words: ['seit', 'seit-zwei-tagen', 'seitdem', 'bisher', 'inzwischen', 'mittlerweile'] },
      { de: 'Veränderung', zh: '變化', hub: 'die-veraenderung', words: ['ploetzlich', 'sich-aendern', 'allmaehlich', 'sich-veraendern', 'zunehmend'] }
    ] },
  { slug: 'reihenfolge', de: 'Reihenfolge', zh: '先後順序', center: 'die-reihenfolge',
    branches: [
      { de: 'zuerst', zh: '首先', hub: 'zuerst', words: ['erstmal', 'zunaechst', 'anfangs'] },
      { de: 'vorher', zh: '之前', hub: 'vorher', words: ['bevor', 'davor', 'zuvor', 'im-voraus', 'der-vortag', 'am-vorabend'] },
      { de: 'gleichzeitig', zh: '同時', hub: 'gleichzeitig', words: ['waehrend', 'dabei', 'solange'] },
      { de: 'danach', zh: '之後', hub: 'danach', words: ['dann', 'am-naechsten-tag', 'anschliessend', 'daraufhin', 'hinterher', 'nachdem'] },
      { de: 'zum Schluss', zh: '最後', hub: 'zum-schluss', words: ['letzte', 'schliesslich', 'letztendlich', 'vorletzt'] }
    ] },
  { slug: 'wie-oft', de: 'Häufigkeit', zh: '頻率', center: 'die-haeufigkeit',
    branches: [
      { de: 'immer', zh: '一直、總是', hub: 'immer', words: ['staendig', 'dauernd', 'stets', 'jederzeit'] },
      { de: 'oft oder manchmal', zh: '經常或有時', words: ['meistens', 'oft', 'haeufig', 'manchmal'] },
      { de: 'selten oder nie', zh: '很少或從不', words: ['selten', 'nie', 'niemals'] },
      { de: 'regelmäßig oder nicht?', zh: '規律或不規律', hub: 'regelmaessig', words: ['jeden-tag', 'taeglich', 'woechentlich', 'monatlich', 'jedes-jahr', 'unregelmaessig'] },
      { de: 'wie oft?', zh: '多久一次', words: ['mehrmals', 'zweimal-am-tag', 'zwei-bis-dreimal-pro-woche', 'pro-woche', 'einmal-im-jahr', 'alle-zwei-jahre'] },
      { de: 'diesmal und noch mal', zh: '這次與再次', words: ['wieder', 'noch-mal', 'diesmal', 'nochmals'] }
    ] },
  { slug: 'wie-lange', de: 'Dauer', zh: '持續多久', center: 'die-dauer',
    branches: [
      { de: 'dauern', zh: '花費時間', hub: 'dauern', words: ['eine-halbe-stunde', 'eineinhalb-stunden', 'eineinhalb-monate', 'voraussichtlich'] },
      { de: 'warten', zh: '等待', hub: 'warten', words: ['der-moment', 'der-augenblick', 'die-wartezeit'] },
      { de: 'wie lange?', zh: '長達多久', words: ['minutenlang', 'stundenlang', 'tagelang', 'wochenlang', 'monatelang', 'jahrelang', 'jahrzehntelang'] },
      { de: 'Zeitpunkt und Zeitraum', zh: '時間點與期間', hub: 'der-zeitraum', words: ['von-bis', 'den-ganzen-tag', 'ueber-das-wochenende', 'innerhalb', 'der-zeitpunkt'] },
      { de: 'ohne Unterbrechung', zh: '持續不停', hub: 'ohne-unterbrechung', words: ['weiterhin', 'kontinuierlich', 'ewig'] }
    ] },
  { slug: 'termin-vereinbaren', de: 'Termin', zh: '約時間與行程', center: 'der-termin',
    branches: [
      { de: 'planen und vereinbaren', zh: '計畫與約定', hub: 'planen', words: ['der-terminkalender', 'die-verabredung', 'stattfinden', 'vereinbaren', 'zeitlich', 'der-puffer'] },
      { de: 'verschieben oder absagen', zh: '改期或取消', hub: 'verschieben', words: ['absagen', 'verlegen'] },
      { de: 'Anfang', zh: '開始', hub: 'der-anfang', words: ['anfangen', 'beginnen', 'der-beginn'] },
      { de: 'Ende', zh: '結束', hub: 'das-ende', words: ['aufhoeren', 'enden', 'beenden', 'der-schluss'] },
      { de: 'in Eile', zh: '趕時間', hub: 'die-eile', words: ['die-zeit', 'schnell', 'sich-beeilen', 'eilig', 'keine-zeit-verlieren'] }
    ] },
  { slug: 'zahlen', de: 'Zahlen', zh: '數字', center: 'die-zahl',
    branches: [
      { de: 'null bis sechs', zh: '零到六', words: ['null', 'eins', 'zwei', 'drei', 'vier', 'fuenf', 'sechs'] },
      { de: 'sieben bis zwölf', zh: '七到十二', words: ['sieben', 'acht', 'neun', 'zehn', 'elf', 'zwoelf'] },
      { de: 'dreizehn bis neunzehn', zh: '十三到十九', words: ['dreizehn', 'vierzehn', 'fuenfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'] },
      { de: 'zwanzig bis fünfzig', zh: '二十到五十', words: ['zwanzig', 'dreissig', 'vierzig', 'fuenfzig'] },
      { de: 'sechzig bis neunzig', zh: '六十到九十', words: ['sechzig', 'siebzig', 'achtzig', 'neunzig'] },
      { de: 'große Zahlen', zh: '大數字', words: ['hundert', 'tausend', 'die-million'] }
    ] },
  { slug: 'zaehlen-und-messen', de: 'Zählen, Rechnen, Messen', zh: '計數、計算、測量',
    branches: [
      { de: 'zählen', zh: '計數', hub: 'zaehlen', words: ['die-anzahl', 'insgesamt'] },
      { de: 'rechnen', zh: '計算', hub: 'rechnen', words: ['plus', 'minus', 'doppelt', 'der-durchschnitt'] },
      { de: 'Bruchzahlen', zh: '幾分之幾', words: ['die-haelfte', 'das-drittel', 'ein-viertel', 'das-fuenftel'] },
      { de: 'Maßeinheiten', zh: '度量單位', words: ['der-zentimeter', 'der-meter', 'der-kilometer', 'das-gramm', 'das-kilogramm', 'der-liter'] },
      { de: 'Größe und Form', zh: '大小與形狀', hub: 'die-form', words: ['gross', 'klein', 'hoch', 'breit', 'schmal', 'die-hoehe', 'das-quadrat'] }
    ] },
  { slug: 'viel-oder-wenig', de: 'Viel oder wenig?', zh: '數量多少',
    branches: [
      { de: 'viel', zh: '很多', hub: 'viel', words: ['mehr', 'zu-viel', 'so-viel', 'viel-mehr', 'die-menge', 'zahlreich'] },
      { de: 'wenig', zh: '少量', hub: 'wenig', words: ['ein-bisschen', 'weniger', 'weniger-als'] },
      { de: 'einige', zh: '幾個', hub: 'einige', words: ['ein-paar-2', 'mehrere'] },
      { de: 'genug', zh: '足夠', hub: 'genug', words: ['genuegend', 'reichen', 'ausreichen', 'ausreichend'] },
      { de: 'ungefähr und fast', zh: '大約與幾乎', hub: 'ungefaehr', words: ['fast', 'circa', 'etwa'] },
      { de: 'höchstens oder mindestens', zh: '最多或至少', words: ['hoechstens', 'mindestens', 'wenigstens'] }
    ] }
];
