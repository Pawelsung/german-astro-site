// Work scenes, ordered from jobs and training to applying, everyday office life and the business world.
export default [
  { slug: 'berufsgruppen', de: 'Berufe', zh: '各行各業', center: 'der-beruf',
    branches: [
      { de: 'Staat und Recht', zh: '公務與法律', words: ['der-polizist', 'die-polizistin', 'der-beamte', 'der-rechtsanwalt', 'der-richter', 'der-kommissar'] },
      { de: 'Technik und Wissenschaft', zh: '技術與科學', words: ['der-ingenieur', 'der-architekt', 'der-programmierer', 'der-wissenschaftler', 'die-wissenschaftlerin'] },
      { de: 'Medien und Kunst', zh: '媒體與藝術', words: ['der-fotograf', 'der-journalist', 'die-journalistin', 'der-schauspieler', 'die-schauspielerin', 'der-regisseur', 'der-schriftsteller'] },
      { de: 'Schule und Sport', zh: '學校與體育', words: ['der-lehrer', 'der-trainer', 'die-trainerin', 'die-direktorin'] },
      { de: 'Medizin und Pflege', zh: '醫療與照護', hub: 'die-pflege', words: ['der-arzt', 'die-aerztin', 'der-krankenpfleger', 'die-krankenschwester'] },
      { de: 'Land- und Forstwirtschaft', zh: '農業與林業', hub: 'die-landwirtschaft', words: ['der-bauer', 'der-landwirt', 'der-milchbauer', 'der-holzfaeller'] }
    ] },
  { slug: 'dienstleistungsberufe', de: 'Dienstleistungsberufe', zh: '服務業的工作',
    branches: [
      { de: 'Gastronomie und Hotel', zh: '餐飲與飯店', hub: 'die-gastronomie', words: ['der-kellner', 'die-kellnerin', 'die-koechin', 'der-hotelangestellte'] },
      { de: 'im Laden und beim Friseur', zh: '商店與理髮店', words: ['die-friseurin', 'der-friseur', 'der-verkaeufer', 'die-verkaeuferin'] },
      { de: 'Post und Verkehr', zh: '郵遞與交通', words: ['die-fahrerin', 'der-postbote', 'der-kurier', 'die-pilotin'] },
      { de: 'Haushalt und Kinder', zh: '家務與育兒', words: ['der-babysitter', 'die-putzfrau', 'die-haushaltshilfe', 'das-au-pair'] }
    ] },
  { slug: 'handwerk-und-industrie', de: 'Handwerk und Industrie', zh: '手工業與工業',
    branches: [
      { de: 'Handwerk', zh: '手藝行業', hub: 'das-handwerk', words: ['der-baecker', 'die-werkstatt', 'der-handwerker', 'handwerklich', 'der-schreiner', 'der-metzger'] },
      { de: 'Industrie', zh: '工業', hub: 'die-industrie', words: ['der-arbeiter', 'das-werk', 'das-fliessband'] },
      { de: 'herstellen', zh: '製造與生產', hub: 'herstellen', words: ['produzieren', 'das-produkt', 'die-produktion', 'der-hersteller', 'die-produktionsmethode'] },
      { de: 'Maschinen und Material', zh: '機器與材料', hub: 'die-maschine', words: ['das-material', 'das-bauteil'] },
      { de: 'Lager und Lieferung', zh: '倉庫與配送', hub: 'das-lager', words: ['liefern', 'die-lieferung', 'die-ware'] }
    ] },
  { slug: 'berufsausbildung', de: 'Ausbildung', zh: '職業訓練', center: 'die-ausbildung',
    branches: [
      { de: 'Berufswahl und Beratung', zh: '擇業與諮詢', hub: 'die-berufswahl', words: ['der-traumberuf', 'beraten', 'die-beratung', 'die-beraterin', 'die-berufsberatung'] },
      { de: 'Lehre', zh: '學徒訓練', hub: 'die-lehre', words: ['ausbilden', 'der-ausbildungsplatz', 'der-auszubildende', 'die-berufsschule'] },
      { de: 'Praktikum', zh: '實習', hub: 'das-praktikum', words: ['der-praktikant', 'der-praktikumsplatz'] },
      { de: 'Weiterbildung', zh: '進修', hub: 'die-weiterbildung', words: ['die-fortbildung', 'sich-weiterbilden'] }
    ] },
  { slug: 'jobsuche', de: 'Jobsuche', zh: '找工作',
    branches: [
      { de: 'Stelle', zh: '職位', hub: 'die-stelle', words: ['der-arbeitsplatz', 'die-arbeitsstelle', 'die-stellung', 'der-traumjob'] },
      { de: 'Arbeitsmarkt', zh: '就業市場', hub: 'der-arbeitsmarkt', words: ['arbeitslos', 'die-arbeitslosigkeit', 'die-branche', 'die-computerbranche'] },
      { de: 'Nebenjob', zh: '打工與兼差', hub: 'der-nebenjob', words: ['jobben', 'die-aushilfe'] },
      { de: 'einstellen', zh: '錄用新人', hub: 'einstellen', words: ['anstellen', 'das-jobangebot'] }
    ] },
  { slug: 'bewerbung', de: 'Bewerbung', zh: '應徵與面試', center: 'die-bewerbung',
    branches: [
      { de: 'sich bewerben', zh: '應徵職缺', hub: 'sich-bewerben', words: ['die-stellenanzeige', 'der-bewerber', 'der-mitbewerber'] },
      { de: 'Bewerbungsunterlagen', zh: '求職文件', hub: 'die-bewerbungsunterlagen', words: ['der-lebenslauf', 'das-bewerbungsschreiben', 'das-zeugnis', 'zusammenstellen'] },
      { de: 'Anforderungen', zh: '徵才條件', hub: 'die-anforderung', words: ['die-sprachkenntnisse', 'die-kenntnisse', 'die-berufserfahrung', 'die-computerkenntnisse', 'die-qualifikation', 'geeignet'] },
      { de: 'Vorstellungsgespräch', zh: '面試', hub: 'das-vorstellungsgespraech', words: ['vorstellen', 'das-bewerbungsgespraech', 'der-personalchef'] }
    ] },
  { slug: 'staerken-im-beruf', de: 'Stärken im Beruf', zh: '職場上的優點', center: 'die-staerke',
    branches: [
      { de: 'Teamfähigkeit', zh: '團隊合作能力', hub: 'die-teamfaehigkeit', words: ['teamfaehig', 'hilfsbereit'] },
      { de: 'zuverlässig und pünktlich', zh: '可靠與準時', hub: 'zuverlaessig', words: ['puenktlich', 'die-puenktlichkeit'] },
      { de: 'selbstständig und flexibel', zh: '獨立與彈性', hub: 'selbststaendig', words: ['flexibel', 'die-flexibilitaet'] },
      { de: 'Talent und Kreativität', zh: '天分與創意', hub: 'das-talent', words: ['kreativ', 'die-kreativitaet'] },
      { de: 'Motivation und Einsatz', zh: '動力與投入', hub: 'die-motivation', words: ['fleissig', 'motiviert', 'engagiert', 'der-einsatz'] },
      { de: 'Arbeitsweise und Leistung', zh: '做法與表現', hub: 'die-arbeitsweise', words: ['effektiv', 'die-leistung', 'die-arbeitsleistung'] }
    ] },
  { slug: 'arbeitsvertrag', de: 'Arbeitsvertrag', zh: '勞動契約', center: 'der-arbeitsvertrag',
    branches: [
      { de: 'Arbeitsverhältnis', zh: '僱用關係', hub: 'das-arbeitsverhaeltnis', words: ['der-arbeitgeber', 'der-arbeitnehmer', 'der-angestellte', 'die-festanstellung'] },
      { de: 'unterschreiben', zh: '簽名與簽約', hub: 'unterschreiben', words: ['die-unterschrift', 'der-vertrag'] },
      { de: 'Vertragsdauer', zh: '合約期限', words: ['befristet', 'unbefristet', 'die-probezeit'] },
      { de: 'Kündigung', zh: '離職與解僱', hub: 'die-kuendigung', words: ['kuendigen', 'der-jobwechsel'] }
    ] },
  { slug: 'arbeitszeit', de: 'Arbeitszeit', zh: '工時與休息', center: 'die-arbeitszeit',
    branches: [
      { de: 'Arbeitstag', zh: '工作日', hub: 'der-arbeitstag', words: ['beschaeftigt', 'viel-zu-tun-haben', 'die-ueberstunde'] },
      { de: 'Vollzeit und Teilzeit', zh: '全職與兼職', hub: 'die-vollzeit', words: ['halbtags', 'die-teilzeit'] },
      { de: 'Schicht und Dienst', zh: '輪班與值勤', hub: 'die-schicht', words: ['der-dienst', 'die-schichtarbeit'] },
      { de: 'in der Pause', zh: '休息時間', hub: 'die-pause', words: ['die-mittagspause', 'die-kantine'] },
      { de: 'Feierabend und freie Tage', zh: '下班與放假', hub: 'der-feierabend', words: ['nach-der-arbeit', 'der-urlaub', 'freihaben', 'der-feiertag'] }
    ] },
  { slug: 'gehalt', de: 'Gehalt', zh: '薪資', center: 'das-gehalt',
    branches: [
      { de: 'verdienen', zh: '賺錢謀生', hub: 'verdienen', words: ['das-geld', 'der-lebensunterhalt'] },
      { de: 'Lohn und Einkommen', zh: '工資與所得', hub: 'der-lohn', words: ['das-einkommen', 'die-bezahlung'] },
      { de: 'Gehalt verhandeln', zh: '協商薪水', hub: 'verhandeln', words: ['der-gehaltswunsch', 'die-gehaltserhoehung'] },
      { de: 'Gewerkschaft und Streik', zh: '工會與罷工', hub: 'die-gewerkschaft', words: ['der-streik', 'streiken', 'fordern'] }
    ] },
  { slug: 'im-buero', de: 'Büro', zh: '辦公室', center: 'das-buero',
    branches: [
      { de: 'Kollegen', zh: '同事', hub: 'der-kollege', words: ['die-kollegin', 'die-mitarbeiterin', 'der-mitarbeiter', 'die-sekretaerin', 'die-assistentin'] },
      { de: 'Geräte', zh: '辦公設備', hub: 'das-geraet', words: ['der-computer', 'das-telefon', 'der-drucker', 'das-fax'] },
      { de: 'Unterlagen', zh: '文件資料', hub: 'die-unterlagen', words: ['das-formular', 'ausfuellen', 'die-aktentasche', 'das-dokument', 'kopieren', 'bearbeiten', 'die-bearbeitung'] },
      { de: 'Kontakt', zh: '聯絡', hub: 'der-kontakt', words: ['die-e-mail', 'anrufen', 'erreichen', 'mitteilen', 'die-rueckmeldung', 'das-geschaeftstelefonat'] }
    ] },
  { slug: 'besprechung', de: 'Besprechung', zh: '開會與簡報', center: 'die-besprechung',
    branches: [
      { de: 'Termin', zh: '約定時間', hub: 'der-termin', words: ['absagen', 'verschieben', 'vereinbaren', 'den-termin-verschieben'] },
      { de: 'Sitzung', zh: '會議', hub: 'die-sitzung', words: ['teilnehmen', 'der-konferenzraum', 'die-konferenz', 'die-anwesenheit'] },
      { de: 'diskutieren', zh: '討論', hub: 'diskutieren', words: ['besprechen', 'der-vorschlag', 'vorschlagen', 'unterbrechen'] },
      { de: 'Präsentation', zh: '簡報', hub: 'die-praesentation', words: ['der-beamer', 'praesentieren', 'die-zeitvorgabe'] },
      { de: 'Feedback', zh: '回饋意見', hub: 'das-feedback', words: ['loben', 'die-kritik'] }
    ] },
  { slug: 'projektarbeit', de: 'Projekt', zh: '專案', center: 'das-projekt',
    branches: [
      { de: 'Team', zh: '團隊', hub: 'das-team', words: ['zusammenarbeiten', 'die-zusammenarbeit', 'die-teamarbeit', 'mitarbeiten', 'die-mitarbeit'] },
      { de: 'Ideen', zh: '點子與構想', hub: 'die-idee', words: ['das-brainstorming', 'das-konzept'] },
      { de: 'Planung', zh: '規劃', hub: 'die-planung', words: ['der-plan', 'planen', 'organisieren', 'die-checkliste', 'erstellen', 'ueberarbeiten'] },
      { de: 'Aufgaben und Verantwortung', zh: '任務與責任', hub: 'die-aufgabe', words: ['verantwortlich', 'die-verantwortung', 'zustaendig', 'uebernehmen', 'vertreten'] },
      { de: 'Ziele und Ergebnisse', zh: '目標與成果', hub: 'das-ergebnis', words: ['das-ziel', 'erzielen'] }
    ] },
  { slug: 'arbeitsbedingungen', de: 'Arbeitsbedingungen', zh: '工作條件', center: 'die-arbeitsbedingungen',
    branches: [
      { de: 'Arbeitsort', zh: '工作地點', hub: 'der-arbeitsort', words: ['das-buero', 'die-baustelle', 'im-labor'] },
      { de: 'Tätigkeit', zh: '工作內容', hub: 'die-taetigkeit', words: ['anstrengend', 'stressig', 'abwechslungsreich'] },
      { de: 'Arbeitsklima', zh: '職場氣氛', hub: 'das-arbeitsklima', words: ['das-betriebsklima', 'die-arbeitsatmosphaere'] },
      { de: 'Kleidung bei der Arbeit', zh: '工作穿著', words: ['die-berufskleidung', 'die-kleiderordnung'] },
      { de: 'bei Problemen', zh: '遇到問題時', words: ['der-ansprechpartner', 'sich-beschweren', 'die-beschwerde', 'der-betriebsrat'] }
    ] },
  { slug: 'berufsleben', de: 'Berufsleben', zh: '職業生涯', center: 'das-berufsleben',
    branches: [
      { de: 'Arbeit', zh: '工作', hub: 'die-arbeit', words: ['arbeiten', 'zur-arbeit-gehen'] },
      { de: 'berufstätig', zh: '在職', hub: 'berufstaetig', words: ['beruflich', 'taetig'] },
      { de: 'Arbeitswelt', zh: '職場', hub: 'die-arbeitswelt', words: ['das-arbeitsleben', 'der-arbeitsalltag'] },
      { de: 'Karriere', zh: '職涯發展', hub: 'die-karriere', words: ['die-erfahrung', 'der-erfolg', 'erfolgreich'] },
      { de: 'Fachleute und Profis', zh: '專家與高手', words: ['der-fachmann', 'die-fachfrau', 'der-profi', 'professionell', 'der-spezialist', 'die-spezialistin', 'sich-spezialisieren'] },
      { de: 'Rente und Ruhestand', zh: '退休', hub: 'die-rente', words: ['der-rentner', 'die-rentnerin', 'in-rente-gehen', 'der-ruhestand'] }
    ] },
  { slug: 'firma', de: 'Firma', zh: '公司', center: 'die-firma',
    branches: [
      { de: 'leiten', zh: '領導與管理', hub: 'leiten', words: ['der-chef', 'die-chefin', 'der-vorgesetzte', 'der-geschaeftsfuehrer', 'der-manager', 'die-managerin', 'das-management'] },
      { de: 'Unternehmen und Organisationen', zh: '企業與機構', hub: 'das-unternehmen', words: ['der-betrieb', 'die-organisation', 'die-agentur'] },
      { de: 'Abteilungen und Standorte', zh: '部門與據點', hub: 'die-abteilung', words: ['die-buchhaltung', 'der-standort'] },
      { de: 'Gründung', zh: '創業', hub: 'die-gruendung', words: ['eroeffnen', 'gruenden', 'die-geschaeftsidee'] }
    ] },
  { slug: 'geschaeftsleben', de: 'Geschäftsleben', zh: '商務活動',
    branches: [
      { de: 'Geschäftspartner und Aufträge', zh: '夥伴與委託', hub: 'der-geschaeftspartner', words: ['der-auftrag', 'beauftragen', 'der-geschaeftsmann'] },
      { de: 'Kunden und Service', zh: '客戶與服務', hub: 'der-service', words: ['der-kunde', 'das-kundengespraech', 'die-dienstleistung'] },
      { de: 'Dienstreise', zh: '出差', hub: 'die-dienstreise', words: ['beruflich', 'der-firmenwagen'] },
      { de: 'Messe', zh: '商展', hub: 'die-messe', words: ['der-aussteller', 'der-messestand'] },
      { de: 'Import und Export', zh: '進口與出口', hub: 'der-import', words: ['importieren', 'der-export', 'exportieren'] },
      { de: 'Markt und Konkurrenz', zh: '市場與競爭', hub: 'die-konkurrenz', words: ['der-anbieter', 'die-marktforschung'] }
    ] }
];
