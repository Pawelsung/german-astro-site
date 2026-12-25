// Society: countries, politics, law, economy, history, religion and public life.
export default [
  { slug: 'laender-und-welt', de: 'Länder und Kontinente', zh: '國家與各洲', center: 'das-land',
    branches: [
      { de: 'deutschsprachige Länder', zh: '德語國家', words: ['deutschland', 'oesterreich', 'die-schweiz'] },
      { de: 'andere Länder', zh: '其他國家', words: ['china', 'polen', 'frankreich', 'griechenland', 'die-tuerkei', 'die-usa', 'die-niederlande'] },
      { de: 'Bundesländer und Regionen', zh: '聯邦州與地區', hub: 'das-bundesland', words: ['ostdeutschland', 'mitteldeutschland'] },
      { de: 'Welt', zh: '世界', hub: 'die-welt', words: ['asien', 'amerika', 'der-kontinent', 'international'] }
    ] },
  { slug: 'staat-und-politik', de: 'Staat und Politik', zh: '國家與政治', center: 'der-staat',
    branches: [
      { de: 'Politiker', zh: '政治人物', hub: 'der-politiker', words: ['der-praesident', 'die-praesidentin', 'der-bundeskanzler', 'die-bundeskanzlerin', 'der-buergermeister', 'die-buergermeisterin'] },
      { de: 'Regierung und Bundestag', zh: '政府與國會', hub: 'die-regierung', words: ['der-bundestag', 'die-macht', 'einfuehren', 'abschaffen'] },
      { de: 'Politik', zh: '政治與政策', hub: 'die-politik', words: ['politisch', 'oeffentlich', 'offiziell', 'die-rede', 'die-massnahme'] },
      { de: 'Bürger', zh: '公民與人民', hub: 'der-buerger', words: ['das-volk', 'die-staatsangehoerigkeit', 'der-staatsbuerger'] },
      { de: 'Nationalfeiertag und Hymne', zh: '國慶與國歌', hub: 'der-nationalfeiertag', words: ['national', 'die-nationalhymne'] }
    ] },
  { slug: 'demokratie-und-wahlen', de: 'Demokratie und Wahlen', zh: '民主與選舉', center: 'die-demokratie',
    branches: [
      { de: 'Wahl', zh: '選舉', hub: 'die-wahl', words: ['waehlen', 'die-partei', 'der-wahlzettel'] },
      { de: 'abstimmen', zh: '投票表決', hub: 'abstimmen', words: ['die-abstimmung', 'demokratisch', 'beschliessen', 'die-versammlung'] },
      { de: 'Diskussion und Kompromiss', zh: '討論與妥協', hub: 'die-diskussion', words: ['die-meinung', 'diskutieren', 'der-konflikt', 'der-kompromiss'] },
      { de: 'dafür oder dagegen', zh: '贊成或反對', hub: 'dagegen', words: ['zustimmen', 'befuerworten', 'ablehnen'] },
      { de: 'protestieren', zh: '抗議', hub: 'protestieren', words: ['demonstrieren', 'die-demonstration', 'aufrufen', 'die-buergerinitiative'] }
    ] },
  { slug: 'recht-und-gesetz', de: 'Recht und Gesetz', zh: '法律與權利',
    branches: [
      { de: 'Gesetze und Vorschriften', zh: '法律與規定', hub: 'das-gesetz', words: ['die-regel', 'gesetzlich', 'die-vorschrift'] },
      { de: 'erlaubt oder verboten', zh: '允許與禁止', hub: 'verboten', words: ['erlauben', 'verbieten', 'die-erlaubnis', 'das-verbot', 'illegal', 'die-einwilligung'] },
      { de: 'Rechte und Pflichten', zh: '權利與義務', hub: 'das-recht', words: ['die-pflicht', 'die-freiheit', 'die-gleichberechtigung'] },
      { de: 'Anwalt und Gericht', zh: '律師與法院', hub: 'der-anwalt', words: ['der-rechtsanwalt', 'rechtlich', 'der-einspruch', 'der-schadensersatz', 'das-aktenzeichen', 'der-richter'] }
    ] },
  { slug: 'kriminalitaet', de: 'Kriminalität und Polizei', zh: '犯罪與警方', center: 'die-kriminalitaet',
    branches: [
      { de: 'Diebstahl', zh: '偷竊', hub: 'der-diebstahl', words: ['stehlen', 'der-dieb', 'die-diebin'] },
      { de: 'Einbruch', zh: '闖空門', hub: 'der-einbruch', words: ['einbrechen', 'der-einbrecher', 'die-einbrecherin'] },
      { de: 'Verbrechen', zh: '各種罪行', hub: 'das-verbrechen', words: ['die-gewalt', 'betruegen'] },
      { de: 'Polizei', zh: '警方', hub: 'die-polizei', words: ['der-polizist', 'die-polizistin', 'der-kommissar', 'festnehmen'] },
      { de: 'Verdächtige und Zeugen', zh: '嫌犯與證人', hub: 'der-verdaechtige', words: ['der-taeter', 'der-zeuge', 'das-alibi'] },
      { de: 'Strafe', zh: '處罰', hub: 'die-strafe', words: ['bestrafen', 'das-gefaengnis'] }
    ] },
  { slug: 'gesellschaft', de: 'Gesellschaft', zh: '社會', center: 'die-gesellschaft',
    branches: [
      { de: 'Bevölkerung', zh: '人口', hub: 'die-bevoelkerung', words: ['der-einwohner', 'die-generation', 'die-mehrheit', 'die-minderheit'] },
      { de: 'soziale Probleme', zh: '社會問題', hub: 'sozial', words: ['gesellschaftlich', 'die-armut', 'ungerecht', 'der-missstand'] },
      { de: 'Respekt und Toleranz', zh: '尊重與包容', hub: 'der-respekt', words: ['akzeptieren', 'respektieren', 'tolerant', 'anerkennen'] },
      { de: 'Veränderungen und Trends', zh: '變化與潮流', hub: 'die-veraenderung', words: ['modern', 'der-trend', 'zeitgemaess'] }
    ] },
  { slug: 'migration', de: 'Migration und Integration', zh: '移民與融入',
    branches: [
      { de: 'Heimat und Ausland', zh: '故鄉與國外', hub: 'die-heimat', words: ['das-ausland', 'das-herkunftsland', 'auswandern'] },
      { de: 'Flucht', zh: '逃難', words: ['fliehen', 'der-fluechtling', 'die-fluechtlingsfamilie', 'die-fluechtlingsunterkunft'] },
      { de: 'Herkunft', zh: '出身背景', hub: 'die-herkunft', words: ['der-auslaender', 'auslaendisch', 'der-migrant', 'der-migrationshintergrund'] },
      { de: 'Integration', zh: '融入社會', hub: 'die-integration', words: ['der-sprachkurs', 'die-aufenthaltserlaubnis', 'integrieren'] },
      { de: 'Vorurteile und Rassismus', zh: '偏見與歧視', hub: 'das-vorurteil', words: ['der-rassismus', 'die-minderheit'] }
    ] },
  { slug: 'kultur-und-tradition', de: 'Kultur und Tradition', zh: '文化與傳統', center: 'die-kultur',
    branches: [
      { de: 'Traditionen und Sitten', zh: '傳統與習俗', hub: 'die-tradition', words: ['traditionell', 'die-sitte', 'tabu'] },
      { de: 'interkulturell', zh: '跨文化', hub: 'interkulturell', words: ['kulturell', 'die-vielfalt', 'weltoffen', 'der-kulturschock'] },
      { de: 'aus aller Welt', zh: '世界各地', words: ['chinesisch', 'europaeisch', 'asiatisch', 'tuerkisch', 'indisch'] }
    ] },
  { slug: 'religion-und-glaube', de: 'Religion und Glaube', zh: '宗教與信仰', center: 'die-religion',
    branches: [
      { de: 'Glaube', zh: '信仰', words: ['der-gott', 'beten', 'religioes', 'heilig', 'die-religionsgemeinschaft', 'der-schutzengel'] },
      { de: 'Kirchen und Klöster', zh: '教堂與修道院', hub: 'die-kirche', words: ['der-dom', 'das-kloster'] },
      { de: 'Tod und Beerdigung', zh: '死亡與葬禮', hub: 'die-beerdigung', words: ['sterben', 'der-friedhof', 'allerheiligen'] }
    ] },
  { slug: 'feste-und-feiertage', de: 'Feste und Feiertage', zh: '節日與慶典',
    branches: [
      { de: 'feiern', zh: '慶祝', hub: 'feiern', words: ['das-fest', 'der-muttertag', 'festlich'] },
      { de: 'Feiertage', zh: '國定假日', hub: 'der-feiertag', words: ['an-neujahr', 'der-nationalfeiertag', 'allerheiligen'] },
      { de: 'Advent', zh: '將臨期', hub: 'der-advent', words: ['die-kerze', 'das-plaetzchen', 'der-adventskalender', 'der-adventskranz'] },
      { de: 'Weihnachten', zh: '聖誕節', hub: 'zu-weihnachten', words: ['das-geschenk', 'der-weihnachtsbaum', 'die-weihnachtsfeier', 'der-heiligabend'] },
      { de: 'Karneval und Volksfeste', zh: '狂歡節與慶典', hub: 'der-karneval', words: ['das-kostuem', 'das-volksfest', 'das-festzelt'] }
    ] },
  { slug: 'geschichte-und-epochen', de: 'Geschichte', zh: '歷史',
    branches: [
      { de: 'Vergangenheit', zh: '過去', hub: 'die-vergangenheit', words: ['das-jahrhundert', 'das-mittelalter', 'historisch'] },
      { de: 'Könige und Kaiser', zh: '國王與皇帝', hub: 'der-koenig', words: ['das-schloss', 'die-prinzessin', 'der-kaiser', 'die-kaiserin'] },
      { de: 'Krieg und Frieden', zh: '戰爭與和平', hub: 'der-krieg', words: ['der-frieden', 'der-weltkrieg', 'die-bombe', 'der-bombenangriff', 'der-wiederaufbau'] },
      { de: 'Wiedervereinigung', zh: '兩德統一', hub: 'die-wiedervereinigung', words: ['die-mauer', 'die-revolution'] }
    ] },
  { slug: 'wirtschaft', de: 'Wirtschaft', zh: '經濟', center: 'die-wirtschaft',
    branches: [
      { de: 'Wirtschaftslage', zh: '經濟狀況', words: ['die-entwicklung', 'wirtschaftlich', 'die-krise'] },
      { de: 'Branchen', zh: '產業', hub: 'die-branche', words: ['die-industrie', 'die-landwirtschaft', 'das-handwerk'] },
      { de: 'Handel', zh: '貿易', words: ['der-export', 'der-import', 'weltweit'] },
      { de: 'Arbeitslosigkeit', zh: '失業', hub: 'die-arbeitslosigkeit', words: ['arbeitslos', 'der-arbeitsmarkt'] },
      { de: 'Statistik', zh: '統計數據', hub: 'die-statistik', words: ['steigen', 'sinken'] }
    ] },
  { slug: 'umweltschutz', de: 'Umweltschutz', zh: '環境保護', center: 'der-umweltschutz',
    branches: [
      { de: 'Umwelt', zh: '環境', hub: 'die-umwelt', words: ['die-luft', 'schuetzen', 'verschmutzen'] },
      { de: 'Klimawandel', zh: '氣候變遷', hub: 'der-klimawandel', words: ['das-klima', 'die-hitzewelle', 'die-trockenheit'] },
      { de: 'nachhaltig', zh: '永續與環保', hub: 'nachhaltig', words: ['umweltfreundlich', 'regional', 'oekologisch'] },
      { de: 'Mülltrennung', zh: '垃圾分類', hub: 'die-muelltrennung', words: ['der-muell', 'die-plastikflasche', 'das-altpapier', 'die-verpackung'] },
      { de: 'Energie sparen', zh: '節約能源', hub: 'die-energie', words: ['ausschalten', 'der-strom', 'verbrauchen'] }
    ] },
  { slug: 'ehrenamt', de: 'Ehrenamt', zh: '志工與公益', center: 'das-ehrenamt',
    branches: [
      { de: 'helfen', zh: '幫助他人', hub: 'helfen', words: ['freiwillig', 'ehrenamtlich', 'die-nachbarschaftshilfe'] },
      { de: 'sich engagieren', zh: '投入公益', hub: 'sich-engagieren', words: ['sich-einsetzen', 'sich-beteiligen', 'das-engagement', 'die-initiative', 'das-buendnis'] },
      { de: 'Verein und Mitglieder', zh: '協會與會員', hub: 'der-verein', words: ['das-mitglied', 'der-mitgliedsbeitrag', 'die-beitrittserklaerung'] },
      { de: 'spenden', zh: '捐助', hub: 'spenden', words: ['die-spende', 'beduerftig', 'das-kinderheim'] }
    ] }
];
