// Health scenes, ordered from the body and falling ill to treatment and staying well.
export default [
  { slug: 'koerper', de: 'Körper', zh: '身體', center: 'der-koerper',
    branches: [
      { de: 'Kopf und Gesicht', zh: '頭與臉', hub: 'der-kopf', words: ['das-auge', 'das-ohr', 'die-nase', 'der-mund', 'der-zahn', 'das-haar', 'das-gesicht'] },
      { de: 'Arm und Hand', zh: '手臂與手', hub: 'der-arm', words: ['die-hand', 'der-finger'] },
      { de: 'Hals und Oberkörper', zh: '脖子與上半身', hub: 'der-hals', words: ['der-bauch', 'der-ruecken', 'die-schulter', 'die-brust'] },
      { de: 'Bein und Fuß', zh: '腿與腳', hub: 'das-bein', words: ['der-fuss', 'das-knie'] },
      { de: 'im Körper', zh: '身體內部', words: ['das-herz', 'das-blut', 'der-magen', 'der-muskel', 'der-knochen', 'das-gehirn', 'die-wirbelsaeule'] },
      { de: 'sehen, hören, riechen', zh: '看、聽、聞', words: ['sehen', 'hoeren', 'riechen', 'die-brille'] }
    ] },
  { slug: 'krank-sein', de: 'Krank sein', zh: '生病與症狀', center: 'krank',
    branches: [
      { de: 'Wo tut es weh?', zh: '哪裡痛', hub: 'wehtun', words: ['die-kopfschmerzen', 'die-bauchschmerzen', 'die-zahnschmerzen', 'die-magenschmerzen', 'der-schmerz', 'schmerzen-haben', 'die-rueckenschmerzen'] },
      { de: 'Erkältung und Grippe', zh: '感冒與流感', hub: 'die-erkaeltung', words: ['erkaeltet-sein', 'sich-erkaelten', 'der-schnupfen', 'der-husten', 'husten', 'die-grippe'] },
      { de: 'Symptome', zh: '症狀', hub: 'das-symptom', words: ['das-fieber', 'blass', 'der-durchfall', 'zittern', 'die-gliederschmerzen'] },
      { de: 'anstecken', zh: '傳染', hub: 'anstecken', words: ['ansteckend', 'das-virus', 'die-maske', 'sich-testen-lassen'] },
      { de: 'Krankheiten', zh: '疾病', hub: 'die-krankheit', words: ['erkranken', 'der-krebs', 'der-herzinfarkt'] }
    ] },
  { slug: 'arztbesuch', de: 'Arztbesuch', zh: '看醫生',
    branches: [
      { de: 'Ärzte', zh: '各種醫生', hub: 'der-arzt', words: ['die-aerztin', 'der-zahnarzt', 'der-hausarzt', 'der-hautarzt', 'der-facharzt'] },
      { de: 'in der Praxis', zh: '在診所', hub: 'die-praxis', words: ['der-termin', 'die-sprechstunde', 'die-wartezeit', 'der-patient'] },
      { de: 'Untersuchung und Diagnose', zh: '檢查與診斷', hub: 'die-untersuchung', words: ['untersuchen', 'der-blutdruck', 'die-diagnose', 'der-gesundheitscheck'] },
      { de: 'Behandlung', zh: '治療', hub: 'die-behandlung', words: ['behandeln', 'verschreiben', 'die-spritze'] },
      { de: 'Impfung', zh: '接種疫苗', hub: 'die-impfung', words: ['impfen', 'die-grippeimpfung', 'der-impfstoff'] },
      { de: 'Krankenversicherung', zh: '健康保險', hub: 'die-krankenversicherung', words: ['die-krankenkasse', 'die-gesundheitskarte'] }
    ] },
  { slug: 'in-der-apotheke', de: 'Apotheke', zh: '藥局與用藥', center: 'die-apotheke',
    branches: [
      { de: 'Medikamente', zh: '藥物', hub: 'das-medikament', words: ['die-tablette', 'die-salbe', 'das-schmerzmittel'] },
      { de: 'vor der Einnahme', zh: '服藥前須知', words: ['die-wirkung', 'die-nebenwirkung', 'das-verfallsdatum'] },
      { de: 'Haut', zh: '皮膚', hub: 'die-haut', words: ['die-sonnencreme', 'die-creme', 'empfindlich'] },
      { de: 'Hautprobleme und Allergien', zh: '皮膚與過敏', hub: 'die-allergie', words: ['der-insektenstich', 'der-hautausschlag', 'der-pickel'] }
    ] },
  { slug: 'notfall', de: 'Notfall', zh: '緊急狀況與急救', center: 'der-notfall',
    branches: [
      { de: 'Unfall', zh: '意外事故', hub: 'der-unfall', words: ['hinfallen', 'das-unglueck', 'verbrennen', 'verschlucken'] },
      { de: 'Verletzung', zh: '受傷與傷口', hub: 'die-verletzung', words: ['verletzen', 'verletzt', 'bluten', 'die-wunde', 'brechen'] },
      { de: 'Rettung', zh: '救援', hub: 'die-rettung', words: ['der-krankenwagen', 'der-notarzt', 'die-notaufnahme', 'der-notruf', 'retten'] },
      { de: 'Verbandszeug', zh: '包紮用品', words: ['das-pflaster', 'der-verband'] }
    ] },
  { slug: 'im-krankenhaus', de: 'Krankenhaus', zh: '醫院與照護', center: 'das-krankenhaus',
    branches: [
      { de: 'Krankenhauspersonal', zh: '醫護人員', words: ['die-krankenschwester', 'der-krankenpfleger', 'der-chefarzt'] },
      { de: 'Operation und Entlassung', zh: '手術與出院', hub: 'die-operation', words: ['die-klinik', 'operieren', 'aus-dem-krankenhaus-entlassen-werden'] },
      { de: 'Schwangerschaft und Geburt', zh: '懷孕與生產', hub: 'die-geburt', words: ['schwanger', 'die-hebamme'] },
      { de: 'nach der Krankheit', zh: '病後恢復', words: ['schwach', 'sich-erholen', 'koerperlich'] },
      { de: 'Pflege', zh: '照護', hub: 'die-pflege', words: ['der-rollstuhl', 'das-altenheim'] }
    ] },
  { slug: 'gesund-leben', de: 'Gesund leben', zh: '健康生活', center: 'gesund-leben',
    branches: [
      { de: 'Gesundheit', zh: '健康', hub: 'die-gesundheit', words: ['gesund', 'fit-halten', 'topfit', 'kraeftig', 'vorbeugen'] },
      { de: 'Ernährung', zh: '飲食營養', hub: 'die-ernaehrung', words: ['die-kalorie', 'das-vitamin', 'sich-ernaehren', 'der-ernaehrungsplan'] },
      { de: 'Gewicht', zh: '體重', hub: 'das-gewicht', words: ['abnehmen', 'die-diaet', 'zunehmen'] },
      { de: 'geistig fit', zh: '頭腦靈活', hub: 'geistig', words: ['das-gehirn', 'das-gedaechtnis'] },
      { de: 'Rauchen und Alkohol', zh: '抽菸與喝酒', hub: 'rauchen', words: ['die-zigarette', 'der-raucher', 'der-nichtraucher', 'der-alkohol', 'betrunken', 'schaedlich'] },
      { de: 'Sucht', zh: '成癮', words: ['spielsuechtig', 'arbeitssuechtig', 'die-selbsthilfegruppe'] }
    ] },
  { slug: 'bewegung-und-entspannung', de: 'Bewegung und Entspannung', zh: '運動與放鬆',
    branches: [
      { de: 'Bewegung', zh: '運動', hub: 'die-bewegung', words: ['der-sport', 'die-gymnastik', 'schwitzen'] },
      { de: 'Physiotherapie', zh: '物理治療', words: ['der-physiotherapeut', 'die-physiotherapeutin', 'strecken', 'ausstrecken'] },
      { de: 'atmen', zh: '呼吸', hub: 'atmen', words: ['tief-atmen', 'ausser-atem'] },
      { de: 'müde', zh: '疲倦', hub: 'muede', words: ['erschoepft', 'die-anstrengung', 'der-schlafmangel'] },
      { de: 'Entspannung', zh: '放鬆', hub: 'die-entspannung', words: ['sich-ausruhen', 'sich-entspannen', 'die-erholung', 'die-entspannungsuebung', 'die-wellness'] },
      { de: 'guttun', zh: '有益身心', hub: 'guttun', words: ['wohltun', 'wohltuend'] }
    ] }
];
