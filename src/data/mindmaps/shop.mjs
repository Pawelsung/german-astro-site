// Shopping scenes. Keep the original Kleidung URL from daily.
export default [
  { slug: 'einkaufsbummel', de: 'Einkaufsbummel', zh: '逛街', center: 'der-einkaufsbummel',
    branches: [
      { de: 'zum Bummeln', zh: '適合逛的地方', words: ['das-einkaufszentrum', 'das-kaufhaus', 'der-flohmarkt', 'der-markt'] },
      { de: 'Geschäfte', zh: '各類商店', hub: 'das-geschaeft', words: ['der-laden', 'die-baeckerei', 'die-buchhandlung', 'der-kiosk', 'das-moebelhaus', 'der-sportschuhladen'] },
      { de: 'Infos zum Geschäft', zh: '店家資訊', words: ['die-filiale', 'die-oeffnungszeit', 'die-neueroeffnung', 'der-prospekt'] },
      { de: 'Leute im Laden', zh: '店裡的人', words: ['der-kunde', 'der-verkaeufer', 'die-verkaeuferin'] },
      { de: 'kaufen', zh: '買與賣', hub: 'kaufen', words: ['shoppen', 'aussuchen', 'verkaufen', 'der-verkauf'] },
      { de: 'Geschenke', zh: '送禮', hub: 'das-geschenk', words: ['das-geschenkpapier', 'schenken', 'verschenken'] }
    ] },
  { slug: 'kleidung', de: 'Kleidung', zh: '衣物穿著', center: 'die-kleidung',
    branches: [
      { de: 'Oberteile, Jacken, Mäntel', zh: '上衣與外套', words: ['das-t-shirt', 'das-hemd', 'der-pullover', 'die-jacke', 'der-mantel'] },
      { de: 'Hosen und Röcke', zh: '褲子與裙子', words: ['die-hose', 'die-trainingshose', 'der-rock'] },
      { de: 'Kleider und Anzüge', zh: '洋裝與西裝', words: ['das-kleid', 'der-anzug'] },
      { de: 'Unterwäsche, Socken, Schuhe', zh: '內衣與鞋襪', words: ['die-unterwaesche', 'die-socke', 'der-schuh', 'der-stiefel'] },
      { de: 'an- und ausziehen', zh: '穿與脫', hub: 'anziehen', words: ['ausziehen', 'tragen'] },
      { de: 'reparieren oder spenden', zh: '修補或捐出', words: ['der-knopf', 'naehen', 'die-altkleider', 'der-sack'] }
    ] },
  { slug: 'mode', de: 'Mode', zh: '時尚與配件', center: 'die-mode',
    branches: [
      { de: 'anprobieren', zh: '試穿', hub: 'anprobieren', words: ['die-groesse', 'passen', 'das-outfit', 'schick', 'das-etikett'] },
      { de: 'Material', zh: '衣料', words: ['der-stoff', 'die-wolle'] },
      { de: 'Accessoires', zh: '配件', words: ['die-muetze', 'der-guertel', 'die-sonnenbrille', 'die-tasche', 'die-handtasche'] },
      { de: 'Schmuck', zh: '首飾', hub: 'der-schmuck', words: ['der-ring', 'die-kette', 'das-gold'] },
      { de: 'Kosmetik', zh: '美妝保養', hub: 'die-kosmetik', words: ['das-parfuem', 'die-creme'] }
    ] },
  { slug: 'im-supermarkt', de: 'Supermarkt', zh: '超市採買', center: 'der-supermarkt',
    branches: [
      { de: 'Einkauf', zh: '採買與清單', hub: 'der-einkauf', words: ['einkaufen', 'besorgen', 'die-einkaufsliste', 'der-einkaufszettel'] },
      { de: 'Auswahl', zh: '商品選擇', hub: 'die-auswahl', words: ['grosse-auswahl', 'die-ware', 'das-produkt', 'erhaeltlich', 'ausverkauft'] },
      { de: 'Mengen', zh: '計量', hub: 'die-menge', words: ['das-kilo', 'das-gramm', 'das-pfund', 'der-liter', 'wiegen'] },
      { de: 'einpacken', zh: '包裝與裝袋', hub: 'einpacken', words: ['die-packung', 'die-verpackung', 'die-tuete', 'die-plastiktuete'] }
    ] },
  { slug: 'preisvergleich', de: 'Preisvergleich', zh: '比價與優惠',
    branches: [
      { de: 'Preis', zh: '價位', hub: 'der-preis', words: ['kosten', 'teuer', 'billig', 'guenstig', 'preiswert', 'bezahlbar'] },
      { de: 'Angebote', zh: '優惠', hub: 'das-angebot', words: ['das-sonderangebot', 'das-schnaeppchen', 'der-tiefstpreis'] },
      { de: 'Rabatt', zh: '折扣', hub: 'der-rabatt', words: ['das-prozent', 'der-gutschein', 'die-kundenkarte', 'gueltig'] },
      { de: 'kostenlos', zh: '免費', hub: 'kostenlos', words: ['gratis', 'umsonst'] },
      { de: 'Verbrauchertest', zh: '評測與品質', hub: 'der-verbrauchertest', words: ['die-qualitaet', 'die-bewertung', 'die-verbraucherin', 'vergleichen'] }
    ] },
  { slug: 'an-der-kasse', de: 'Kasse', zh: '結帳付款', center: 'die-kasse',
    branches: [
      { de: 'Bargeld', zh: '現金', hub: 'das-bargeld', words: ['der-euro', 'der-cent', 'die-muenze', 'der-geldschein', 'der-schein', 'das-wechselgeld'] },
      { de: 'Geldbeutel', zh: '錢包的說法', hub: 'der-geldbeutel', words: ['die-geldboerse', 'das-portemonnaie'] },
      { de: 'mit Karte', zh: '刷卡', words: ['die-ec-karte', 'die-kreditkarte'] },
      { de: 'bezahlen', zh: '付款', hub: 'bezahlen', words: ['zahlen', 'die-zahlung', 'der-betrag'] },
      { de: 'Belege', zh: '收據與帳單', hub: 'der-beleg', words: ['der-kassenbon', 'die-quittung', 'die-rechnung'] }
    ] },
  { slug: 'bestellung', de: 'Bestellung', zh: '訂購與退換貨', center: 'die-bestellung',
    branches: [
      { de: 'im Internet', zh: '網路訂購', hub: 'das-internet', words: ['bestellen', 'stornieren'] },
      { de: 'Lieferung', zh: '配送', hub: 'die-lieferung', words: ['liefern', 'das-paket'] },
      { de: 'Garantie', zh: '保固', hub: 'die-garantie', words: ['die-reparatur', 'der-hersteller', 'die-garantiebedingungen'] },
      { de: 'Umtausch und Reklamation', zh: '退換與申訴', hub: 'die-reklamation', words: ['reklamieren', 'umtauschen', 'zurueckgeben'] },
      { de: 'Geld zurück', zh: '退款', words: ['zurueckerstatten', 'zurueckzahlen'] }
    ] },
  { slug: 'geld', de: 'Geld', zh: '日常理財', center: 'das-geld',
    branches: [
      { de: 'bei der Bank', zh: '銀行業務', hub: 'die-bank', words: ['das-konto', 'der-geldautomat', 'die-ueberweisung'] },
      { de: 'Einnahmen', zh: '收入', hub: 'die-einnahme', words: ['verdienen', 'das-einkommen', 'das-gehalt', 'der-lohn', 'der-gewinn'] },
      { de: 'ausgeben', zh: '花費', hub: 'ausgeben', words: ['der-konsum', 'verschwenden'] },
      { de: 'sparen', zh: '存錢與節省', hub: 'sparen', words: ['sparsam', 'die-einsparung'] },
      { de: 'Schulden', zh: '借錢與欠債', hub: 'die-schulden', words: ['kein-geld-haben', 'leihen', 'zurueckzahlen', 'der-kredit', 'abbezahlen', 'pleite'] },
      { de: 'Steuern und Versicherungen', zh: '稅金與保險', words: ['die-steuer', 'die-versicherung'] }
    ] }
];
