// Travel scenes, ordered from planning a trip to finding one's way around.
export default [
  { slug: 'reiseplanung', de: 'Reise', zh: '規劃旅行', center: 'die-reise',
    branches: [
      { de: 'Urlaub', zh: '休假出遊', hub: 'der-urlaub', words: ['urlaub-haben', 'urlaub-machen', 'reisen', 'verreisen', 'aufs-land-fahren'] },
      { de: 'Reiseziel', zh: '目的地', hub: 'das-reiseziel', words: ['der-urlaubsort', 'das-ausland'] },
      { de: 'Reisearten', zh: '旅行類型', words: ['die-sprachreise', 'die-weltreise', 'die-kreuzfahrt'] },
      { de: 'im Reisebüro', zh: '在旅行社', hub: 'das-reisebuero', words: ['der-reiseveranstalter', 'buchen', 'die-buchung', 'ausgebucht', 'stornieren'] },
      { de: 'Reiseverlauf', zh: '行程安排', words: ['die-anreise', 'der-aufenthalt', 'die-abreise'] }
    ] },
  { slug: 'nahverkehr', de: 'Nahverkehr', zh: '市區交通',
    branches: [
      { de: 'Verkehrsmittel', zh: '交通工具', hub: 'das-verkehrsmittel', words: ['oeffentliche-verkehrsmittel', 'der-oepnv', 'der-bus', 'die-strassenbahn', 'die-u-bahn', 'das-taxi'] },
      { de: 'Haltestelle und Fahrplan', zh: '站牌與時刻表', hub: 'die-haltestelle', words: ['die-bushaltestelle', 'der-fahrplan', 'die-verbindung', 'die-auskunft'] },
      { de: 'Fahrkarten und Preise', zh: '車票與票價', hub: 'die-fahrkarte', words: ['das-ticket', 'die-fahrtkosten', 'die-ermaessigung', 'ermaessigt'] },
      { de: 'Fahrt', zh: '搭車過程', hub: 'die-fahrt', words: ['einsteigen', 'fahren', 'umsteigen', 'aussteigen'] },
      { de: 'in Bus und Bahn', zh: '公車與列車上', words: ['der-fahrgast', 'die-fahrerin', 'der-pendler', 'pendeln'] }
    ] },
  { slug: 'am-bahnhof', de: 'Bahnhof', zh: '在火車站', center: 'der-bahnhof',
    branches: [
      { de: 'am Bahnsteig', zh: '月台候車', hub: 'der-bahnsteig', words: ['das-gleis', 'die-durchsage'] },
      { de: 'Zug', zh: '列車與車廂', hub: 'der-zug', words: ['der-hochgeschwindigkeitszug', 'der-speisewagen'] },
      { de: 'Abfahrt und Ankunft', zh: '出發與抵達', hub: 'die-abfahrt', words: ['abfahren', 'ankommen', 'die-ankunft'] },
      { de: 'Anschluss', zh: '銜接班次', hub: 'der-anschluss', words: ['der-anschlusszug', 'verpassen'] },
      { de: 'Verspätung und Ausfall', zh: '誤點與停駛', hub: 'die-verspaetung', words: ['verspaetet', 'sich-verspaeten', 'ausfallen'] },
      { de: 'Gepäck und Fundbüro', zh: '行李與失物', hub: 'das-gepaeck', words: ['die-gepaeckaufbewahrung', 'das-fundbuero', 'der-wertgegenstand'] }
    ] },
  { slug: 'am-flughafen', de: 'Flughafen', zh: '機場與搭機', center: 'der-flughafen',
    branches: [
      { de: 'Flug', zh: '航班', hub: 'der-flug', words: ['der-hinflug', 'der-rueckflug', 'der-direktflug', 'die-fluggesellschaft'] },
      { de: 'Check-in und Gepäck', zh: '報到與行李', words: ['einchecken', 'packen', 'der-koffer', 'der-rucksack', 'das-handgepaeck'] },
      { de: 'Ein- und Ausreise', zh: '出入境', words: ['der-pass', 'der-reisepass', 'das-visum', 'die-grenze', 'der-zoll'] },
      { de: 'an Bord', zh: '在機上', hub: 'an-bord', words: ['das-flugzeug', 'der-passagier', 'anschnallen'] },
      { de: 'Start und Landung', zh: '起飛與降落', words: ['fliegen', 'der-abflug', 'starten', 'landen'] }
    ] },
  { slug: 'im-hotel', de: 'Hotel', zh: '訂房與住宿', center: 'das-hotel',
    branches: [
      { de: 'Unterkunft', zh: '住宿選擇', hub: 'die-unterkunft', words: ['die-pension', 'das-ferienhaus', 'der-campingplatz', 'die-gastfamilie'] },
      { de: 'Reservierung und Übernachtung', zh: '訂房與過夜', hub: 'die-reservierung', words: ['reservieren', 'uebernachten', 'die-uebernachtung'] },
      { de: 'Zimmer', zh: '房型', hub: 'das-zimmer', words: ['das-einzelzimmer', 'das-doppelzimmer', 'das-nichtraucherzimmer'] },
      { de: 'Empfang', zh: '接待處', words: ['die-rezeption', 'einchecken', 'die-empfangshalle', 'das-gaestebuch'] },
      { de: 'Verpflegung', zh: '住宿餐飲', words: ['mit-fruehstueck', 'der-fruehstuecksraum', 'die-halbpension', 'mit-vollpension'] }
    ] },
  { slug: 'stadtbesichtigung', de: 'Stadtbesichtigung', zh: '市區觀光',
    branches: [
      { de: 'Orientierung', zh: '認路', words: ['der-stadtplan', 'der-reisefuehrer', 'der-treffpunkt', 'sich-verlaufen'] },
      { de: 'Führung', zh: '導覽行程', hub: 'die-fuehrung', words: ['die-stadtfuehrung', 'der-rundgang', 'die-stadtrundfahrt', 'die-tour'] },
      { de: 'entdecken', zh: '發現景點', hub: 'entdecken', words: ['besichtigen', 'erkunden', 'die-sehenswuerdigkeit', 'sehenswert', 'die-aussicht'] },
      { de: 'Tourismus', zh: '觀光旅遊', words: ['der-tourist', 'touristisch'] },
      { de: 'Erinnerungen', zh: '旅行紀念', words: ['die-postkarte', 'das-souvenir', 'das-reisetagebuch'] }
    ] },
  { slug: 'wegbeschreibung', de: 'Wegbeschreibung', zh: '問路與指路',
    branches: [
      { de: 'Richtung', zh: '指方向', hub: 'die-richtung', words: ['links', 'nach-links', 'rechts', 'nach-rechts', 'geradeaus', 'abbiegen', 'weitergehen'] },
      { de: 'Straße überqueren', zh: '過馬路', hub: 'ueberqueren', words: ['die-kreuzung', 'die-ampel', 'der-fussgaenger'] },
      { de: 'auf dem Weg', zh: '沿途位置', hub: 'der-weg', words: ['entlang', 'an-vorbei', 'in-der-naehe-von', 'drueben'] },
      { de: 'Entfernung', zh: '路程遠近', hub: 'die-entfernung', words: ['die-strecke', 'der-kilometer', 'entfernt'] },
      { de: 'zurück', zh: '回程', words: ['der-rueckweg', 'zurueckgehen', 'zurueckfahren', 'zurueckkommen'] }
    ] },
  { slug: 'landkarte', de: 'Landkarte', zh: '看地圖', center: 'die-landkarte',
    branches: [
      { de: 'Himmelsrichtungen', zh: '東南西北', words: ['der-osten', 'der-sueden', 'der-westen', 'der-norden', 'der-nordosten'] },
      { de: 'Lage', zh: '相對位置', words: ['noerdlich-von', 'suedlich-von', 'die-mitte', 'nebeneinander'] },
      { de: 'Umgebung', zh: '周邊地區', hub: 'die-umgebung', words: ['die-gegend', 'die-region'] }
    ] },
  { slug: 'transportmittel', de: 'Transportmittel', zh: '各種交通工具', center: 'das-transportmittel',
    branches: [
      { de: 'Fahrrad', zh: '腳踏車', hub: 'das-fahrrad', words: ['das-rad', 'der-helm'] },
      { de: 'Zweiräder mit Motor', zh: '機車類', words: ['das-mofa', 'der-motorroller', 'das-motorrad'] },
      { de: 'auf dem Wasser', zh: '水上交通', words: ['der-hafen', 'das-schiff', 'die-faehre', 'das-segel', 'die-schifffahrt'] },
      { de: 'Transport', zh: '貨物運輸', hub: 'der-transport', words: ['der-lkw', 'transportieren'] }
    ] },
  { slug: 'wo-und-wohin', de: 'Wo? Wohin?', zh: '位置與方向',
    branches: [
      { de: 'wo?', zh: '在哪裡', words: ['hier', 'da', 'dort', 'oben', 'unten', 'vorne', 'hinten'] },
      { de: 'wohin?', zh: '往哪裡', words: ['hierher', 'dahin', 'dorthin', 'rueber', 'irgendwohin'] },
      { de: 'hinein und hinaus', zh: '進出', words: ['hinein', 'herein', 'rein', 'hinaus'] },
      { de: 'hinauf und hinunter', zh: '上下移動', words: ['hinauf', 'hinunter', 'runter'] },
      { de: 'kommen und gehen', zh: '來來去去', words: ['unterwegs', 'wegfahren', 'hinfahren', 'herkommen'] }
    ] },
  { slug: 'autofahrt', de: 'Autofahrt', zh: '開車出遊', center: 'die-autofahrt',
    branches: [
      { de: 'Auto', zh: '汽車', hub: 'das-auto', words: ['das-fahrzeug', 'der-wagen', 'der-kleinwagen', 'der-mietwagen', 'das-carsharing'] },
      { de: 'am Steuer', zh: '駕駛上路', words: ['der-autofahrer', 'der-fuehrerschein', 'auto-fahren', 'losfahren'] },
      { de: 'Autobahn', zh: '高速公路', hub: 'die-autobahn', words: ['der-tunnel', 'die-autobahnraststaette'] },
      { de: 'tanken', zh: '加油', hub: 'tanken', words: ['die-tankstelle', 'das-benzin'] },
      { de: 'Panne und Unfall', zh: '故障與事故', hub: 'die-panne', words: ['der-motor', 'die-reifenpanne', 'der-autounfall', 'abschleppen'] },
      { de: 'Reifen', zh: '輪胎', hub: 'der-reifen', words: ['der-autoreifen', 'der-winterreifen'] }
    ] },
  { slug: 'strassenverkehr', de: 'Straßenverkehr', zh: '路況與交通規則', center: 'der-strassenverkehr',
    branches: [
      { de: 'Verkehr', zh: '車流狀況', hub: 'der-verkehr', words: ['der-berufsverkehr', 'der-stau', 'die-umleitung'] },
      { de: 'beim Fahren', zh: '行車操作', words: ['bremsen', 'ueberholen', 'wenden', 'hupen'] },
      { de: 'Geschwindigkeit', zh: '車速與限速', hub: 'die-geschwindigkeit', words: ['das-tempolimit', 'die-hoechstgeschwindigkeit', 'die-geschwindigkeitsbeschraenkung'] },
      { de: 'Verkehrsregeln', zh: '交通規則', words: ['die-vorfahrt', 'die-einbahnstrasse', 'das-halteverbot'] },
      { de: 'Parken und Bußgeld', zh: '停車與罰單', hub: 'parken', words: ['der-parkplatz', 'der-strafzettel', 'das-bussgeld', 'der-bussgeldbescheid'] }
    ] }
];
