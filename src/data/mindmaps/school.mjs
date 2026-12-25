// School scenes, ordered from the school day and studying to language learning, university and research.
export default [
  { slug: 'schule', de: 'Schule', zh: '學校生活', center: 'die-schule',
    branches: [
      { de: 'Klasse', zh: '班級與學生', hub: 'die-klasse', words: ['der-schueler', 'die-schuelerin', 'die-gruppe', 'der-mitschueler'] },
      { de: 'Schulalltag', zh: '學校日常', hub: 'der-schulalltag', words: ['die-tafel', 'die-pause', 'anwesend-sein'] },
      { de: 'Lehrer und Unterricht', zh: '老師與教學', hub: 'der-lehrer', words: ['der-unterricht', 'die-unterrichtsstunde', 'der-klassenlehrer', 'unterrichten', 'lehren', 'beibringen', 'der-unterrichtsplan'] },
      { de: 'Fächer', zh: '科目', hub: 'das-fach', words: ['das-englisch', 'der-sport', 'die-musik', 'die-mathematik', 'die-kunst'] },
      { de: 'Schuljahr und Ferien', zh: '學年與假期', hub: 'das-schuljahr', words: ['die-ferien', 'die-sommerferien', 'die-schulzeit'] },
      { de: 'Schulveranstaltungen', zh: '學校活動', words: ['der-schulausflug', 'die-klassenfahrt', 'der-elternabend', 'der-schueleraustausch'] }
    ] },
  { slug: 'schulsystem', de: 'Schulsystem', zh: '學校制度', center: 'das-schulsystem',
    branches: [
      { de: 'Kindergarten und Grundschule', zh: '幼兒園與小學', words: ['der-kindergarten', 'die-grundschule'] },
      { de: 'weiterführende Schulen', zh: '各類中學', words: ['das-gymnasium', 'die-realschule', 'die-hauptschule', 'die-gesamtschule'] },
      { de: 'Schulabschluss', zh: '畢業學歷', hub: 'der-schulabschluss', words: ['der-abschluss', 'das-abitur', 'die-abschlusspruefung'] },
      { de: 'Ausbildung', zh: '職業訓練', hub: 'die-ausbildung', words: ['die-berufsschule', 'die-lehre'] },
      { de: 'Bildung und Erziehung', zh: '教育與教養', hub: 'die-bildung', words: ['die-erziehung', 'erziehen'] }
    ] },
  { slug: 'schulsachen', de: 'Schulsachen', zh: '上學用品',
    branches: [
      { de: 'Stifte und Radiergummi', zh: '筆與橡皮擦', hub: 'der-stift', words: ['der-bleistift', 'der-kugelschreiber', 'der-radiergummi', 'der-kuli'] },
      { de: 'Papier und Hefte', zh: '紙與本子', hub: 'das-papier', words: ['das-heft', 'der-block', 'der-notizblock'] },
      { de: 'malen und basteln', zh: '畫圖與手作', words: ['zeichnen', 'malen', 'die-schere', 'kleben'] },
      { de: 'Computer und Tablet', zh: '電腦與平板', hub: 'der-computer', words: ['das-notebook', 'das-tablet'] }
    ] },
  { slug: 'hausaufgaben', de: 'Hausaufgaben', zh: '作業與練習', center: 'die-hausaufgabe',
    branches: [
      { de: 'üben', zh: '練習', hub: 'ueben', words: ['die-uebung', 'die-wiederholung'] },
      { de: 'Arbeitsanweisungen', zh: '題目指示', words: ['ankreuzen', 'ergaenzen', 'markieren'] },
      { de: 'leicht oder schwer', zh: '簡單或困難', words: ['einfach', 'schwer', 'leicht', 'schwierig'] },
      { de: 'Aufgaben erledigen', zh: '完成作業', hub: 'die-aufgabe', words: ['schaffen', 'abgeben'] },
      { de: 'Lösungen und Fehler', zh: '解答與錯誤', hub: 'die-loesung', words: ['richtig', 'falsch', 'der-fehler', 'korrigieren'] }
    ] },
  { slug: 'richtig-lernen', de: 'Richtig lernen', zh: '有效學習', center: 'lernen',
    branches: [
      { de: 'Methoden', zh: '學習方法', hub: 'die-methode', words: ['wiederholen', 'das-kaertchen', 'das-mindmapping'] },
      { de: 'Konzentration', zh: '專心', hub: 'die-konzentration', words: ['aufpassen', 'sich-konzentrieren', 'die-aufmerksamkeit'] },
      { de: 'Motivation und Fleiß', zh: '動力與努力', hub: 'die-motivation', words: ['fleissig', 'faul', 'sich-anstrengen'] },
      { de: 'verstehen', zh: '理解', hub: 'verstehen', words: ['erklaeren', 'begreifen', 'verstaendlich'] },
      { de: 'Gedächtnis', zh: '記憶', hub: 'das-gedaechtnis', words: ['vergessen', 'merken', 'auswendig', 'sich-erinnern'] },
      { de: 'Wissen und Fortschritt', zh: '知識與進步', hub: 'das-wissen', words: ['wissen', 'die-kenntnisse', 'der-fortschritt', 'verbessern'] }
    ] },
  { slug: 'pruefung-und-noten', de: 'Prüfungen und Noten', zh: '考試與成績', center: 'die-pruefung',
    branches: [
      { de: 'Prüfungsvorbereitung', zh: '考前準備', words: ['wiederholen', 'sich-vorbereiten-auf', 'die-nachhilfe'] },
      { de: 'Prüfungsformen', zh: '考試形式', words: ['der-test', 'muendlich', 'schriftlich', 'die-klausur'] },
      { de: 'in der Prüfung', zh: '考試當中', words: ['loesen', 'sich-konzentrieren', 'abschreiben'] },
      { de: 'Prüfungsangst', zh: '考試焦慮', words: ['nervoes', 'aufgeregt', 'die-angst', 'der-stress'] },
      { de: 'bestehen oder durchfallen', zh: '及格或不及格', hub: 'bestehen', words: ['die-pruefung-bestehen', 'durchfallen'] },
      { de: 'Noten und Zeugnisse', zh: '成績與證書', hub: 'die-note', words: ['das-zeugnis', 'das-zertifikat'] }
    ] },
  { slug: 'deutschkurs', de: 'Deutschkurs', zh: '上德文課', center: 'der-deutschkurs',
    branches: [
      { de: 'Deutsch', zh: '德文', hub: 'das-deutsch', words: ['deutsch', 'deutsch-lernen', 'die-deutschkenntnisse', 'deutschsprachig'] },
      { de: 'Kursangebot', zh: '課程選擇', words: ['der-kurs', 'der-sprachkurs', 'der-online-unterricht', 'die-volkshochschule', 'die-sprachreise'] },
      { de: 'Anmeldung und Teilnahme', zh: '報名與參加', hub: 'die-anmeldung', words: ['sich-anmelden', 'teilnehmen'] },
      { de: 'Niveau', zh: '程度', hub: 'das-niveau', words: ['der-anfaenger', 'die-vorkenntnisse', 'die-grundstufe', 'die-mittelstufe'] },
      { de: 'Leute im Kurs', zh: '課堂上的人', words: ['die-kursleiterin', 'der-teilnehmer'] }
    ] },
  { slug: 'sprachen', de: 'Sprachen', zh: '各種語言', center: 'die-sprache',
    branches: [
      { de: 'europäische Sprachen', zh: '歐洲語言', words: ['das-englisch', 'franzoesisch', 'spanisch', 'italienisch', 'polnisch', 'russisch', 'portugiesisch'] },
      { de: 'weitere Sprachen', zh: '其他語言', words: ['chinesisch', 'tuerkisch', 'arabisch', 'koreanisch'] },
      { de: 'Muttersprache und Fremdsprache', zh: '母語與外語', hub: 'die-muttersprache', words: ['die-fremdsprache', 'der-muttersprachler'] },
      { de: 'mehrsprachig', zh: '多語', hub: 'mehrsprachig', words: ['zweisprachig', 'die-mehrsprachigkeit'] },
      { de: 'Sprachkenntnisse', zh: '語言能力', hub: 'die-sprachkenntnisse', words: ['fliessend', 'sich-ausdruecken', 'sprachlich'] },
      { de: 'Akzent und Dialekt', zh: '口音與方言', words: ['der-akzent', 'der-dialekt'] }
    ] },
  { slug: 'sprechen-und-aussprache', de: 'Sprechen und Aussprache', zh: '口說與發音',
    branches: [
      { de: 'sprechen', zh: '說話', hub: 'sprechen', words: ['sagen', 'langsam', 'laut', 'leise'] },
      { de: 'Aussprache', zh: '發音', hub: 'die-aussprache', words: ['aussprechen', 'die-betonung'] },
      { de: 'vorlesen und nachsprechen', zh: '朗讀與跟讀', hub: 'nachsprechen', words: ['zuhoeren', 'vorlesen', 'vorsagen', 'imitieren'] },
      { de: 'Fragen und Antworten', zh: '問與答', hub: 'die-frage', words: ['fragen', 'die-antwort', 'antworten', 'beantworten', 'fragen-stellen'] }
    ] },
  { slug: 'woerter-und-saetze', de: 'Wörter und Sätze', zh: '單字與句子',
    branches: [
      { de: 'Wörter und Ausdrücke', zh: '單字與用語', hub: 'das-wort', words: ['der-ausdruck', 'der-begriff', 'der-wortschatz', 'das-sprichwort'] },
      { de: 'Bedeutung und Beispiele', zh: '意思與例子', hub: 'die-bedeutung', words: ['bedeuten', 'das-beispiel', 'nennen'] },
      { de: 'Buchstaben und Abkürzungen', zh: '字母與縮寫', hub: 'der-buchstabe', words: ['buchstabieren', 'die-abkuerzung'] },
      { de: 'Grammatik', zh: '文法', hub: 'die-grammatik', words: ['der-satz', 'die-regel', 'das-verb', 'der-satzbau'] },
      { de: 'Wörterbuch und Übersetzung', zh: '字典與翻譯', hub: 'die-uebersetzung', words: ['das-woerterbuch', 'nachschlagen', 'uebersetzen', 'woertlich'] }
    ] },
  { slug: 'texte-lesen-und-schreiben', de: 'Texte lesen und schreiben', zh: '文章讀寫', center: 'der-text',
    branches: [
      { de: 'lesen', zh: '閱讀', hub: 'lesen', words: ['das-buch', 'die-literatur'] },
      { de: 'Textsorten', zh: '文章類型', words: ['der-artikel', 'die-geschichte', 'der-aufsatz', 'der-bericht', 'das-gedicht', 'die-biografie'] },
      { de: 'Textaufbau', zh: '文章結構', words: ['die-zeile', 'die-ueberschrift', 'die-einleitung', 'der-absatz', 'der-abschnitt', 'die-struktur'] },
      { de: 'schreiben', zh: '書寫', hub: 'schreiben', words: ['das-komma', 'die-schrift', 'die-rechtschreibung'] },
      { de: 'Notizen', zh: '筆記', hub: 'die-notiz', words: ['aufschreiben', 'notieren'] }
    ] },
  { slug: 'referat-halten', de: 'Referat halten', zh: '做口頭報告', center: 'das-referat',
    branches: [
      { de: 'Vorbereitung', zh: '準備', hub: 'die-vorbereitung', words: ['das-thema', 'vorbereiten', 'recherchieren', 'die-quelle'] },
      { de: 'Stichpunkte und Aufbau', zh: '重點與架構', hub: 'der-stichpunkt', words: ['strukturieren', 'formulieren'] },
      { de: 'Thesen und Zitate', zh: '論點與引文', hub: 'die-these', words: ['begruenden', 'das-zitat', 'erwaehnen'] },
      { de: 'beim Vortrag', zh: '上台報告', hub: 'der-vortrag', words: ['der-beamer', 'die-folie', 'der-redner'] },
      { de: 'Zusammenfassung und Diskussion', zh: '總結與討論', hub: 'die-zusammenfassung', words: ['zusammenfassen', 'die-diskussion', 'das-feedback'] }
    ] },
  { slug: 'an-der-universitaet', de: 'Universität', zh: '大學生活', center: 'die-universitaet',
    branches: [
      { de: 'Studierende', zh: '大學生', hub: 'die-studierenden', words: ['der-student', 'die-studentin', 'studieren'] },
      { de: 'auf dem Campus', zh: '校園裡', words: ['die-bibliothek', 'die-mensa', 'das-studentenwohnheim', 'das-studierendenwerk'] },
      { de: 'Semester und Vorlesungen', zh: '學期與課堂', hub: 'das-semester', words: ['die-semesterferien', 'die-vorlesung', 'das-seminar'] },
      { de: 'Klausuren und Arbeiten', zh: '考試與報告', hub: 'die-klausur', words: ['das-referat', 'die-semesterarbeit', 'die-abschlussarbeit'] }
    ] },
  { slug: 'studium-planen', de: 'Studium planen', zh: '規劃大學學業', center: 'das-studium',
    branches: [
      { de: 'Hochschulen', zh: '大學類型', words: ['die-universitaet', 'die-fachhochschule'] },
      { de: 'Studienplatz und Einschreibung', zh: '名額與註冊', hub: 'der-studienplatz', words: ['das-abitur', 'die-voraussetzung', 'einschreiben'] },
      { de: 'Studienfinanzierung', zh: '學費與財源', words: ['der-nebenjob', 'die-studiengebuehr', 'das-stipendium'] },
      { de: 'im Ausland studieren', zh: '出國念書', words: ['das-ausland', 'das-auslandssemester', 'das-austauschprogramm'] }
    ] },
  { slug: 'wissenschaft-und-forschung', de: 'Wissenschaft und Forschung', zh: '科學與研究', center: 'die-wissenschaft',
    branches: [
      { de: 'Forschung', zh: '研究', hub: 'die-forschung', words: ['die-studie', 'untersuchen', 'wissenschaftlich', 'das-institut'] },
      { de: 'Forscherinnen und Forscher', zh: '研究人員', words: ['der-wissenschaftler', 'die-wissenschaftlerin'] },
      { de: 'Experiment', zh: '實驗', hub: 'das-experiment', words: ['im-labor', 'beobachten', 'das-ergebnis'] },
      { de: 'Daten und Tabellen', zh: '數據與表格', hub: 'die-daten', words: ['die-tabelle', 'die-statistik', 'die-grafik'] },
      { de: 'Theorie und Praxis', zh: '理論與實務', words: ['theoretisch', 'praktisch'] },
      { de: 'Fachgebiete', zh: '學科領域', words: ['die-naturwissenschaft', 'die-medizin'] }
    ] }
];
