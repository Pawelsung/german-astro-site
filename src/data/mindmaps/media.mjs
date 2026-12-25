// Media and communication scenes: phone, mail, computer, internet, news, TV, film, books, technology.
export default [
  { slug: 'telefongespraech', de: 'Telefongespräch', zh: '講電話', center: 'das-telefongespraech',
    branches: [
      { de: 'anrufen', zh: '打電話', hub: 'anrufen', words: ['der-anruf', 'telefonieren', 'das-telefon', 'die-telefonnummer', 'telefonisch'] },
      { de: 'erreichen', zh: '取得聯絡', hub: 'erreichen', words: ['sich-melden', 'verbinden', 'das-netz'] },
      { de: 'Mailbox', zh: '語音信箱', hub: 'die-mailbox', words: ['die-nachricht', 'die-ansage', 'hinterlassen'] },
      { de: 'sprechen und zuhören', zh: '說與聽', hub: 'sprechen', words: ['zuhoeren', 'laut', 'leise', 'die-stimme'] }
    ] },
  { slug: 'handy-und-apps', de: 'Handy', zh: '手機', center: 'das-handy',
    branches: [
      { de: 'Mobilgeräte', zh: '行動裝置', words: ['das-smartphone', 'das-tablet', 'das-mobiltelefon'] },
      { de: 'Display und Tasten', zh: '螢幕與按鍵', hub: 'das-display', words: ['die-taste', 'druecken'] },
      { de: 'Akku aufladen', zh: '電池充電', hub: 'der-akku', words: ['aufladen', 'das-ladegeraet', 'laden'] },
      { de: 'Apps', zh: '應用程式', hub: 'die-app', words: ['herunterladen', 'runterladen', 'aktualisieren'] },
      { de: 'SMS und Chat', zh: '簡訊與聊天', hub: 'die-sms', words: ['die-nachricht', 'eine-sms-schreiben', 'der-chat', 'chatten'] }
    ] },
  { slug: 'post-und-e-mail', de: 'Post und E-Mail', zh: '寄信與電子郵件',
    branches: [
      { de: 'Brief und Postkarte', zh: '信與明信片', hub: 'der-brief', words: ['die-postkarte', 'die-briefmarke', 'der-briefumschlag', 'das-briefpapier'] },
      { de: 'Anrede und Gruß', zh: '稱呼與問候', hub: 'die-anrede', words: ['der-gruss', 'die-unterschrift'] },
      { de: 'Absender und Empfänger', zh: '寄件與收件', hub: 'der-absender', words: ['die-adresse', 'der-empfaenger'] },
      { de: 'schicken', zh: '寄出', hub: 'schicken', words: ['der-briefkasten', 'abschicken', 'verschicken'] },
      { de: 'Post und Pakete', zh: '郵局與包裹', hub: 'die-post', words: ['das-paket', 'das-paeckchen', 'der-postbote'] },
      { de: 'E-Mail', zh: '電子郵件', hub: 'die-e-mail', words: ['senden', 'der-anhang', 'weiterleiten'] }
    ] },
  { slug: 'am-computer', de: 'Computer', zh: '使用電腦', center: 'der-computer',
    branches: [
      { de: 'Laptop und Beamer', zh: '筆電與投影', hub: 'der-laptop', words: ['das-notebook', 'der-beamer', 'die-folie'] },
      { de: 'Bildschirm und Tastatur', zh: '螢幕與鍵盤', hub: 'der-bildschirm', words: ['die-tastatur', 'der-monitor', 'eintippen'] },
      { de: 'Drucker', zh: '印表機', hub: 'der-drucker', words: ['drucken', 'ausdrucken', 'kopieren'] },
      { de: 'Dateien', zh: '檔案', hub: 'die-datei', words: ['das-dokument', 'loeschen', 'umbenennen', 'dateien-ordnen'] },
      { de: 'speichern und sichern', zh: '儲存與備份', hub: 'speichern', words: ['die-festplatte', 'die-sicherungskopie'] },
      { de: 'Software installieren', zh: '安裝軟體', hub: 'die-software', words: ['installieren', 'die-installation'] }
    ] },
  { slug: 'im-internet', de: 'Internet', zh: '上網', center: 'das-internet',
    branches: [
      { de: 'im Internet surfen', zh: '上網瀏覽', hub: 'im-internet-surfen', words: ['der-link', 'anklicken', 'klicken'] },
      { de: 'Website', zh: '網站', hub: 'die-website', words: ['die-webseite', 'die-homepage', 'die-startseite'] },
      { de: 'Suchmaschine', zh: '搜尋引擎', hub: 'die-suchmaschine', words: ['suchen', 'recherchieren'] },
      { de: 'Login', zh: '登入帳號', hub: 'der-login', words: ['das-passwort', 'der-benutzername', 'sich-einloggen', 'eingeben', 'die-zugangsdaten'] },
      { de: 'Datenschutz und Sicherheit', zh: '個資與安全', hub: 'der-datenschutz', words: ['die-daten', 'das-antivirenprogramm'] }
    ] },
  { slug: 'soziale-netzwerke', de: 'Soziale Netzwerke', zh: '社群網路', center: 'das-netzwerk',
    branches: [
      { de: 'Profile und Abos', zh: '個人頁與訂閱', hub: 'das-profil', words: ['der-nutzer', 'abonnieren'] },
      { de: 'teilen', zh: '分享', hub: 'teilen', words: ['das-foto', 'hochladen'] },
      { de: 'Kommentare und Diskussionen', zh: '留言與討論', hub: 'der-kommentar', words: ['die-meinung', 'kommentieren', 'diskutieren'] },
      { de: 'Blogs und Foren', zh: '部落格與論壇', hub: 'der-blog', words: ['das-forum', 'der-eintrag', 'der-erfahrungsbericht'] }
    ] },
  { slug: 'zeitung-und-nachrichten', de: 'Zeitung und Nachrichten', zh: '報紙與新聞', center: 'die-zeitung',
    branches: [
      { de: 'Presse', zh: '報章媒體', hub: 'die-presse', words: ['die-zeitschrift', 'die-tageszeitung', 'die-medien', 'die-ausgabe', 'das-abonnement'] },
      { de: 'Artikel und Leserbriefe', zh: '文章與投書', hub: 'der-artikel', words: ['der-zeitungsartikel', 'die-reportage', 'die-kolumne', 'der-leserbrief'] },
      { de: 'Meldungen und Berichte', zh: '消息與報導', hub: 'die-meldung', words: ['der-bericht', 'berichten', 'die-schlagzeile', 'die-kurzmeldung'] },
      { de: 'Redaktion und Interview', zh: '編輯部與訪談', hub: 'die-redaktion', words: ['der-journalist', 'das-interview', 'die-umfrage'] },
      { de: 'Informationen und Mitteilungen', zh: '資訊與通知', hub: 'die-information', words: ['die-info', 'informieren', 'die-mitteilung', 'die-quelle'] },
      { de: 'Werbung', zh: '廣告', hub: 'die-werbung', words: ['die-anzeige', 'das-plakat', 'der-flyer', 'werben'] }
    ] },
  { slug: 'fernsehen-und-radio', de: 'Fernsehen und Radio', zh: '電視與廣播', center: 'das-fernsehen',
    branches: [
      { de: 'fernsehen', zh: '看電視', hub: 'fernsehen', words: ['der-fernseher', 'einschalten', 'die-fernbedienung'] },
      { de: 'Programm und Sendungen', zh: '節目表與節目', hub: 'das-programm', words: ['das-fernsehprogramm', 'die-tv-sendung', 'die-sendung'] },
      { de: 'Sender und Kanäle', zh: '電視台與頻道', hub: 'der-sender', words: ['der-kanal', 'der-privatsender', 'die-mediathek'] },
      { de: 'Serien', zh: '影集', hub: 'die-serie', words: ['die-lieblingsserie', 'die-folge'] },
      { de: 'Radio und Podcast', zh: '廣播與播客', hub: 'das-radio', words: ['die-radiosendung', 'der-podcast', 'der-radiosender', 'der-rundfunk', 'das-webradio'] },
      { de: 'im Studio', zh: '在攝影棚', hub: 'das-studio', words: ['das-mikrofon', 'der-moderator', 'der-zuschauer'] }
    ] },
  { slug: 'kinofilm', de: 'Film', zh: '電影', center: 'der-film',
    branches: [
      { de: 'Filmarten', zh: '電影類型', words: ['der-liebesfilm', 'der-spielfilm', 'der-krimi', 'der-dokumentarfilm', 'die-dokumentation'] },
      { de: 'Schauspieler und Regisseur', zh: '演員與導演', hub: 'der-schauspieler', words: ['die-schauspielerin', 'der-darsteller', 'der-hauptdarsteller', 'die-hauptrolle', 'der-regisseur'] },
      { de: 'Handlung', zh: '劇情', hub: 'die-handlung', words: ['spannend', 'die-figur', 'die-szene', 'der-ausschnitt'] }
    ] },
  { slug: 'buecher-und-autoren', de: 'Bücher und Autoren', zh: '書與作者', center: 'das-buch',
    branches: [
      { de: 'lesen', zh: '閱讀', hub: 'lesen', words: ['vorlesen', 'ueberfliegen'] },
      { de: 'Romane und Sachbücher', zh: '小說與非小說', hub: 'der-roman', words: ['das-hoerbuch', 'der-liebesroman', 'das-sachbuch'] },
      { de: 'Titel und Cover', zh: '標題與封面', hub: 'der-titel', words: ['die-ueberschrift', 'das-cover'] },
      { de: 'Erzählung', zh: '故事與敘事', hub: 'die-erzaehlung', words: ['erzaehlen', 'die-geschichte', 'die-hauptfigur'] },
      { de: 'Autor und Verlag', zh: '作者與出版', hub: 'der-autor', words: ['der-schriftsteller', 'der-verfasser', 'der-verlag', 'veroeffentlichen'] }
    ] },
  { slug: 'foto-und-video', de: 'Foto und Video', zh: '拍照與錄影', center: 'das-foto',
    branches: [
      { de: 'Kamera und Fotograf', zh: '相機與攝影師', hub: 'die-kamera', words: ['der-fotoapparat', 'die-videokamera', 'der-fotograf'] },
      { de: 'Bilder anschauen', zh: '看照片與圖片', hub: 'das-bild', words: ['anschauen', 'das-portraet'] },
      { de: 'Video', zh: '影片', hub: 'das-video', words: ['der-clip', 'aufnehmen'] },
      { de: 'Fotos aufbewahren', zh: '保存照片', words: ['das-album', 'der-bilderrahmen', 'die-speicherkarte'] }
    ] },
  { slug: 'technik-und-geraete', de: 'Technik und Geräte', zh: '科技與設備', center: 'die-technik',
    branches: [
      { de: 'Geräte', zh: '機器設備', hub: 'das-geraet', words: ['die-maschine', 'die-konsole', 'die-stereoanlage'] },
      { de: 'Strom und Kabel', zh: '電與線材', hub: 'der-strom', words: ['das-kabel', 'die-batterie', 'elektrisch', 'elektronisch', 'anschliessen'] },
      { de: 'Geräte bedienen', zh: '操作設備', hub: 'bedienen', words: ['benutzen', 'funktionieren', 'die-bedienungsanleitung'] },
      { de: 'digital oder analog', zh: '數位與類比', hub: 'digital', words: ['analog', 'virtuell'] },
      { de: 'Technologie und Erfindungen', zh: '科技與發明', hub: 'die-technologie', words: ['technisch', 'die-erfindung', 'der-roboter', 'die-ki'] }
    ] }
];
