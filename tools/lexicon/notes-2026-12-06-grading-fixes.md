# 2026-12-06 判題資料修正（撰寫：Claude Code，待德文校對）

改動都寫在 `corrections.json`，由 `apply-tags.mjs` 套用、`build-site-data.mjs` 輸出。主冠詞、詞條 ID 都沒變。

## 機制

- `altArticle: { id: "die" }`：第二個冠詞。只准名詞，要是 der/die/das 裡和主冠詞不同的一個。輸出照 das Virus：index 列第 9 欄。
- `verb: { id: { praesens3?, praeteritum?, perfekt?, aux? } }`：補或改動詞變化形。沒寫的欄位沿用詞條原有的 verb 或 practice 資料，所以只補現在式時寫 `{ praesens3 }` 就好。praesens3 一律不帶代名詞。
- 這兩個機制不會清掉詞條的分級標註（不算 touched）。
- `build-site-data.mjs`：現在式一律輸出不帶代名詞的第三人稱單數；Schritte 合併字庫（`public/vocab/schritte-b1-1-merged.json`）缺的第二冠詞、過去式與完成式會從主字庫補進去（不改 wordKey，進度不受影響）。
- `apply-tags.mjs`：清單產生時，同一份清單內的重複 ID 只留第一次出現的位置。

## 補現在式的動詞（204 個）

原本銀行字庫的 present 是 null，網站上現在式是空的。由同一詞條已有的過去式推出：規則動詞把過去式的 -te 換成 -t；不規則動詞用網站第 3 課字表（`src/data/irregular-verbs.ts`）的現在式，再接回前綴或可分前綴（「比對」表示過去式和字表動詞相同，現在式照字表；例如 brennen 比對到 rennen、streiten 比對到 reiten，結果仍是 brennt、streitet，請校對確認）。

| ID | 不定式 | 過去式（原有） | 補的現在式 | 推法 |
| --- | --- | --- | --- | --- |
| abfahren | abfahren | fuhr ab | fährt ab | 不規則可分動詞：比對第 3 課字表的 fahren |
| abholen | abholen | holte ab | holt ab | 規則動詞：過去式 -te → 現在式 -t |
| ablehnen | ablehnen | lehnte ab | lehnt ab | 規則動詞：過去式 -te → 現在式 -t |
| abstellen | abstellen | stellte ab | stellt ab | 規則動詞：過去式 -te → 現在式 -t |
| abstimmen | abstimmen | stimmte ab | stimmt ab | 規則動詞：過去式 -te → 現在式 -t |
| ahnen | ahnen | ahnte | ahnt | 規則動詞：過去式 -te → 現在式 -t |
| anbauen | anbauen | baute an | baut an | 規則動詞：過去式 -te → 現在式 -t |
| anbieten | anbieten | bot an | bietet an | 不規則可分動詞：比對第 3 課字表的 bieten |
| anerkennen | anerkennen | erkannte an | erkennt an | 手動：an + erkennen（過去式 erkannte an） |
| anfangen | anfangen | fing an | fängt an | 不規則可分動詞：比對第 3 課字表的 fangen |
| ankommen | ankommen | kam an | kommt an | 不規則可分動詞：比對第 3 課字表的 kommen |
| anmachen | anmachen | machte an | macht an | 規則動詞：過去式 -te → 現在式 -t |
| anrufen | anrufen | rief an | ruft an | 不規則可分動詞：比對第 3 課字表的 rufen |
| anschalten | anschalten | schaltete an | schaltet an | 規則動詞：過去式 -te → 現在式 -t |
| anstecken | anstecken | steckte an | steckt an | 規則動詞：過去式 -te → 現在式 -t |
| anziehen | anziehen | zog an | zieht an | 不規則可分動詞：比對第 3 課字表的 ziehen |
| aufessen | aufessen | aß auf | isst auf | 不規則可分動詞：比對第 3 課字表的 essen |
| aufhoeren | aufhören | hörte auf | hört auf | 規則動詞：過去式 -te → 現在式 -t |
| aufladen | aufladen | lud auf | lädt auf | 不規則可分動詞：比對第 3 課字表的 laden |
| aufmachen | aufmachen | machte auf | macht auf | 規則動詞：過去式 -te → 現在式 -t |
| aufnehmen | aufnehmen | nahm auf | nimmt auf | 不規則可分動詞：比對第 3 課字表的 nehmen |
| aufraeumen | aufräumen | räumte auf | räumt auf | 規則動詞：過去式 -te → 現在式 -t |
| aufstehen | aufstehen | stand auf | steht auf | 不規則可分動詞：比對第 3 課字表的 stehen |
| aufwachsen | aufwachsen | wuchs auf | wächst auf | 不規則可分動詞：比對第 3 課字表的 wachsen |
| ausbeuten | ausbeuten | beutete aus | beutet aus | 規則動詞：過去式 -te → 現在式 -t |
| ausbilden | ausbilden | bildete aus | bildet aus | 規則動詞：過去式 -te → 現在式 -t |
| ausfallen | ausfallen | fiel aus | fällt aus | 不規則可分動詞：比對第 3 課字表的 fallen |
| ausleihen | ausleihen | lieh aus | leiht aus | 不規則可分動詞：比對第 3 課字表的 leihen |
| ausmachen | ausmachen | machte aus | macht aus | 規則動詞：過去式 -te → 現在式 -t |
| ausschalten | ausschalten | schaltete aus | schaltet aus | 規則動詞：過去式 -te → 現在式 -t |
| aussehen | aussehen | sah aus | sieht aus | 不規則可分動詞：比對第 3 課字表的 sehen |
| aussteigen | aussteigen | stieg aus | steigt aus | 不規則可分動詞：比對第 3 課字表的 steigen |
| ausstossen | ausstoßen | stieß aus | stößt aus | 不規則可分動詞：比對第 3 課字表的 stoßen |
| austrinken | austrinken | trank aus | trinkt aus | 不規則可分動詞：比對第 3 課字表的 trinken |
| backen | backen | backte | backt | 規則動詞：過去式 -te → 現在式 -t |
| beben | beben | bebte | bebt | 規則動詞：過去式 -te → 現在式 -t |
| bedecken | bedecken | bedeckte | bedeckt | 規則動詞：過去式 -te → 現在式 -t |
| beginnen | beginnen | begann | beginnt | 不規則：比對第 3 課字表的 beginnen |
| beibringen | beibringen | brachte bei | bringt bei | 不規則可分動詞：比對第 3 課字表的 bringen |
| belasten | belasten | belastete | belastet | 規則動詞：過去式 -te → 現在式 -t |
| beleben | beleben | belebte | belebt | 規則動詞：過去式 -te → 現在式 -t |
| beneiden | beneiden | beneidete | beneidet | 規則動詞：過去式 -te → 現在式 -t |
| bestimmen | bestimmen | bestimmte | bestimmt | 規則動詞：過去式 -te → 現在式 -t |
| beten | beten | betete | betet | 規則動詞：過去式 -te → 現在式 -t |
| betreiben | betreiben | betrieb | betreibt | 不規則：比對第 3 課字表的 treiben，前面接 be |
| bleiben | bleiben | blieb | bleibt | 不規則：比對第 3 課字表的 bleiben |
| bluehen | blühen | blühte | blüht | 規則動詞：過去式 -te → 現在式 -t |
| brennen | brennen | brannte | brennt | 不規則：比對第 3 課字表的 rennen，前面接 b |
| buchen | buchen | buchte | bucht | 規則動詞：過去式 -te → 現在式 -t |
| bummeln | bummeln | bummelte | bummelt | 規則動詞：過去式 -te → 現在式 -t |
| dauern | dauern | dauerte | dauert | 規則動詞：過去式 -te → 現在式 -t |
| drehen | drehen | drehte | dreht | 規則動詞：過去式 -te → 現在式 -t |
| einaeschern | einäschern | äscherte ein | äschert ein | 規則動詞：過去式 -te → 現在式 -t |
| einchecken | einchecken | checkte ein | checkt ein | 規則動詞：過去式 -te → 現在式 -t |
| einkaufen | einkaufen | kaufte ein | kauft ein | 規則動詞：過去式 -te → 現在式 -t |
| einmachen | einmachen | machte ein | macht ein | 規則動詞：過去式 -te → 現在式 -t |
| einschalten | einschalten | schaltete ein | schaltet ein | 規則動詞：過去式 -te → 現在式 -t |
| einschlafen | einschlafen | schlief ein | schläft ein | 不規則可分動詞：比對第 3 課字表的 schlafen |
| entdecken | entdecken | entdeckte | entdeckt | 規則動詞：過去式 -te → 現在式 -t |
| entkommen | entkommen | entkam | entkommt | 不規則：比對第 3 課字表的 kommen，前面接 ent |
| entlassen | entlassen | entließ | entlässt | 不規則：比對第 3 課字表的 lassen，前面接 ent |
| entschaedigen | entschädigen | entschädigte | entschädigt | 規則動詞：過去式 -te → 現在式 -t |
| entscheiden | entscheiden | entschied | entscheidet | 不規則：比對第 3 課字表的 scheiden，前面接 ent |
| enttaeuschen | enttäuschen | enttäuschte | enttäuscht | 規則動詞：過去式 -te → 現在式 -t |
| entzuenden | entzünden | entzündete | entzündet | 規則動詞：過去式 -te → 現在式 -t |
| erfahren | erfahren | erfuhr | erfährt | 不規則：比對第 3 課字表的 fahren，前面接 er |
| erkennen | erkennen | erkannte | erkennt | 不規則：比對第 3 課字表的 kennen，前面接 er |
| erneuern | erneuern | erneuerte | erneuert | 規則動詞：過去式 -te → 現在式 -t |
| ersparen | ersparen | ersparte | erspart | 規則動詞：過去式 -te → 現在式 -t |
| ertragen | ertragen | ertrug | erträgt | 不規則：比對第 3 課字表的 tragen，前面接 er |
| fehlen | fehlen | fehlte | fehlt | 規則動詞：過去式 -te → 現在式 -t |
| feiern | feiern | feierte | feiert | 規則動詞：過去式 -te → 現在式 -t |
| fernsehen | fernsehen | sah fern | sieht fern | 不規則可分動詞：比對第 3 課字表的 sehen |
| fliehen | fliehen | floh | flieht | 不規則：比對第 3 課字表的 fliehen |
| fluechten | flüchten | flüchtete | flüchtet | 規則動詞：過去式 -te → 現在式 -t |
| foerdern | fördern | förderte | fördert | 規則動詞：過去式 -te → 現在式 -t |
| fordern | fordern | forderte | fordert | 規則動詞：過去式 -te → 現在式 -t |
| fortgehen | fortgehen | ging fort | geht fort | 不規則可分動詞：比對第 3 課字表的 gehen |
| freihaben | freihaben | hatte frei | hat frei | 不規則可分動詞：比對第 3 課字表的 haben |
| fruehstuecken | frühstücken | frühstückte | frühstückt | 規則動詞：過去式 -te → 現在式 -t |
| gefallen | gefallen | gefiel | gefällt | 不規則：比對第 3 課字表的 fallen，前面接 ge |
| gehoeren | gehören | gehörte | gehört | 規則動詞：過去式 -te → 現在式 -t |
| geniessen | genießen | genoss | genießt | 不規則：比對第 3 課字表的 genießen |
| graben | graben | grub | gräbt | 不規則：比對第 3 課字表的 graben |
| grillen | grillen | grillte | grillt | 規則動詞：過去式 -te → 現在式 -t |
| haengen | hängen | hing（不及物）／hängte（及物） | hängt | 手動：兩個意思的現在式都是 hängt |
| heimgehen | heimgehen | ging heim | geht heim | 不規則可分動詞：比對第 3 課字表的 gehen |
| herausgeben | herausgeben | gab heraus | gibt heraus | 不規則可分動詞：比對第 3 課字表的 geben |
| herunterladen | herunterladen | lud herunter | lädt herunter | 不規則可分動詞：比對第 3 課字表的 laden |
| hinfallen | hinfallen | fiel hin | fällt hin | 不規則可分動詞：比對第 3 課字表的 fallen |
| hochladen | hochladen | lud hoch | lädt hoch | 不規則可分動詞：比對第 3 課字表的 laden |
| impfen | impfen | impfte | impft | 規則動詞：過去式 -te → 現在式 -t |
| kennenlernen | kennenlernen | lernte kennen | lernt kennen | 規則動詞：過去式 -te → 現在式 -t |
| klingen | klingen | klang | klingt | 不規則：比對第 3 課字表的 klingen |
| laden | laden | lud | lädt | 不規則：比對第 3 課字表的 laden |
| laufen | laufen | lief | läuft | 不規則：比對第 3 課字表的 laufen |
| legen | legen | legte | legt | 規則動詞：過去式 -te → 現在式 -t |
| lehren | lehren | lehrte | lehrt | 規則動詞：過去式 -te → 現在式 -t |
| leihen | leihen | lieh | leiht | 不規則：比對第 3 課字表的 leihen |
| malen | malen | malte | malt | 規則動詞：過去式 -te → 現在式 -t |
| mitbringen | mitbringen | brachte mit | bringt mit | 不規則可分動詞：比對第 3 課字表的 bringen |
| mitessen | mitessen | aß mit | isst mit | 不規則可分動詞：比對第 3 課字表的 essen |
| mitfeiern | mitfeiern | feierte mit | feiert mit | 規則動詞：過去式 -te → 現在式 -t |
| mitnehmen | mitnehmen | nahm mit | nimmt mit | 不規則可分動詞：比對第 3 課字表的 nehmen |
| mobben | mobben | mobbte | mobbt | 規則動詞：過去式 -te → 現在式 -t |
| nennen | nennen | nannte | nennt | 不規則：比對第 3 課字表的 nennen |
| nerven | nerven | nervte | nervt | 規則動詞：過去式 -te → 現在式 -t |
| oeffnen | öffnen | öffnete | öffnet | 規則動詞：過去式 -te → 現在式 -t |
| passen | passen | passte | passt | 規則動詞：過去式 -te → 現在式 -t |
| passieren | passieren | passierte | passiert | 規則動詞：過去式 -te → 現在式 -t |
| planschen | planschen | planschte | planscht | 規則動詞：過去式 -te → 現在式 -t |
| regnen | regnen | regnete | regnet | 規則動詞：過去式 -te → 現在式 -t |
| reisen | reisen | reiste | reist | 規則動詞：過去式 -te → 現在式 -t |
| reiten | reiten | ritt | reitet | 不規則：比對第 3 課字表的 reiten |
| riechen | riechen | roch | riecht | 不規則：比對第 3 課字表的 riechen |
| ruehren | rühren | rührte | rührt | 規則動詞：過去式 -te → 現在式 -t |
| schenken | schenken | schenkte | schenkt | 規則動詞：過去式 -te → 現在式 -t |
| schliessen | schließen | schloss | schließt | 不規則：比對第 3 課字表的 schließen |
| schmecken | schmecken | schmeckte | schmeckt | 規則動詞：過去式 -te → 現在式 -t |
| schneien | schneien | schneite | schneit | 規則動詞：過去式 -te → 現在式 -t |
| schreien | schreien | schrie | schreit | 不規則：比對第 3 課字表的 schreien |
| schwitzen | schwitzen | schwitzte | schwitzt | 規則動詞：過去式 -te → 現在式 -t |
| setzen | setzen | setzte | setzt | 規則動詞：過去式 -te → 現在式 -t |
| sich-abwechseln | sich abwechseln | wechselte sich ab | wechselt sich ab | 規則動詞：過去式 -te → 現在式 -t |
| sich-aergern-ueber | sich ärgern über | ärgerte sich | ärgert sich | 規則動詞：過去式 -te → 現在式 -t |
| sich-anhoeren | sich anhören | hörte sich an | hört sich an | 規則動詞：過去式 -te → 現在式 -t |
| sich-auskennen-mit | sich auskennen mit | kannte sich aus | kennt sich aus | 不規則可分動詞：比對第 3 課字表的 kennen |
| sich-ausruhen | sich ausruhen | ruhte sich aus | ruht sich aus | 規則動詞：過去式 -te → 現在式 -t |
| sich-beklagen | sich beklagen | beklagte sich | beklagt sich | 規則動詞：過去式 -te → 現在式 -t |
| sich-drehen-um | sich drehen um | drehte sich | dreht sich | 規則動詞：過去式 -te → 現在式 -t |
| sich-entscheiden-fuer-gegen | sich entscheiden für / gegen | entschied sich | entscheidet sich | 不規則：比對第 3 課字表的 scheiden，前面接 ent |
| sich-entschuldigen | sich entschuldigen | entschuldigte sich | entschuldigt sich | 規則動詞：過去式 -te → 現在式 -t |
| sich-entspannen | sich entspannen | entspannte sich | entspannt sich | 規則動詞：過去式 -te → 現在式 -t |
| sich-erkaelten | sich erkälten | erkältete sich | erkältet sich | 規則動詞：過去式 -te → 現在式 -t |
| sich-etwas-kaufen | sich etwas kaufen | kaufte sich | kauft sich | 規則動詞：過去式 -te → 現在式 -t |
| sich-freuen-auf | sich freuen auf | freute sich | freut sich | 規則動詞：過去式 -te → 現在式 -t |
| sich-freuen-ueber | sich freuen über | freute sich | freut sich | 規則動詞：過去式 -te → 現在式 -t |
| sich-interessieren-fuer | sich interessieren für | interessierte sich | interessiert sich | 規則動詞：過去式 -te → 現在式 -t |
| sich-kuemmern-um | sich kümmern um | kümmerte sich | kümmert sich | 規則動詞：過去式 -te → 現在式 -t |
| sich-reimen | sich reimen | reimte sich | reimt sich | 規則動詞：過去式 -te → 現在式 -t |
| sich-setzen | sich setzen | setzte sich | setzt sich | 規則動詞：過去式 -te → 現在式 -t |
| sich-streiten | sich streiten | stritt sich | streitet sich | 不規則：比對第 3 課字表的 reiten，前面接 st |
| sich-testen-lassen | sich testen lassen | ließ sich testen | lässt sich testen | 手動：lassen → lässt |
| sich-treffen | sich treffen | traf sich | trifft sich | 不規則：比對第 3 課字表的 treffen |
| sich-unsicher-fuehlen | sich unsicher fühlen | fühlte sich unsicher | fühlt sich unsicher | 手動：規則動詞 fühlen |
| sich-unterhalten | sich unterhalten | unterhielt sich | unterhält sich | 不規則：比對第 3 課字表的 halten，前面接 unter |
| sich-verabreden | sich verabreden | verabredete sich | verabredet sich | 規則動詞：過去式 -te → 現在式 -t |
| sich-verspaeten | sich verspäten | verspätete sich | verspätet sich | 規則動詞：過去式 -te → 現在式 -t |
| sich-vorbereiten-auf | sich vorbereiten auf | bereitete sich vor | bereitet sich vor | 規則動詞：過去式 -te → 現在式 -t |
| sich-wehren | sich wehren | wehrte sich | wehrt sich | 規則動詞：過去式 -te → 現在式 -t |
| sitzen | sitzen | saß | sitzt | 不規則：比對第 3 課字表的 sitzen |
| sorgen | sorgen | sorgte | sorgt | 規則動詞：過去式 -te → 現在式 -t |
| stattfinden | stattfinden | fand statt | findet statt | 不規則可分動詞：比對第 3 課字表的 finden |
| stellen | stellen | stellte | stellt | 規則動詞：過去式 -te → 現在式 -t |
| sterben | sterben | starb | stirbt | 不規則：比對第 3 課字表的 sterben |
| streiten | streiten | stritt | streitet | 不規則：比對第 3 課字表的 reiten，前面接 st |
| tauchen | tauchen | tauchte | taucht | 規則動詞：過去式 -te → 現在式 -t |
| tragen | tragen | trug | trägt | 不規則：比對第 3 課字表的 tragen |
| trauen | trauen | traute | traut | 規則動詞：過去式 -te → 現在式 -t |
| tun | tun | tat | tut | 不規則：比對第 3 課字表的 tun |
| ueberarbeiten | überarbeiten | überarbeitete | überarbeitet | 規則動詞：過去式 -te → 現在式 -t |
| uebernachten | übernachten | übernachtete | übernachtet | 規則動詞：過去式 -te → 現在式 -t |
| ueberspringen | überspringen | übersprang | überspringt | 不規則：比對第 3 課字表的 springen，前面接 über |
| ueberwinden | überwinden | überwand | überwindet | 不規則：比對第 3 課字表的 winden，前面接 über |
| umsteigen | umsteigen | stieg um | steigt um | 不規則可分動詞：比對第 3 課字表的 steigen |
| unternehmen | unternehmen | unternahm | unternimmt | 不規則：比對第 3 課字表的 nehmen，前面接 unter |
| veraendern | verändern | veränderte | verändert | 規則動詞：過去式 -te → 現在式 -t |
| veranstalten | veranstalten | veranstaltete | veranstaltet | 規則動詞：過去式 -te → 現在式 -t |
| verbieten | verbieten | verbot | verbietet | 不規則：比對第 3 課字表的 bieten，前面接 ver |
| verbluehen | verblühen | verblühte | verblüht | 規則動詞：過去式 -te → 現在式 -t |
| verbrennen | verbrennen | verbrannte | verbrennt | 不規則：比對第 3 課字表的 rennen，前面接 verb |
| verbringen | verbringen | verbrachte | verbringt | 不規則：比對第 3 課字表的 bringen，前面接 ver |
| verfaulen | verfaulen | verfaulte | verfault | 規則動詞：過去式 -te → 現在式 -t |
| verhindern | verhindern | verhinderte | verhindert | 規則動詞：過去式 -te → 現在式 -t |
| verlaengern | verlängern | verlängerte | verlängert | 規則動詞：過去式 -te → 現在式 -t |
| vermissen | vermissen | vermisste | vermisst | 規則動詞：過去式 -te → 現在式 -t |
| verschimmeln | verschimmeln | verschimmelte | verschimmelt | 規則動詞：過去式 -te → 現在式 -t |
| verschlucken | verschlucken | verschluckte | verschluckt | 規則動詞：過去式 -te → 現在式 -t |
| verstehen | verstehen | verstand | versteht | 不規則：比對第 3 課字表的 stehen，前面接 ver |
| verstopfen | verstopfen | verstopfte | verstopft | 規則動詞：過去式 -te → 現在式 -t |
| verzoegern | verzögern | verzögerte | verzögert | 規則動詞：過去式 -te → 現在式 -t |
| vorarbeiten | vorarbeiten | arbeitete vor | arbeitet vor | 規則動詞：過去式 -te → 現在式 -t |
| vorbereiten | vorbereiten | bereitete vor | bereitet vor | 規則動詞：過去式 -te → 現在式 -t |
| vorlesen | vorlesen | las vor | liest vor | 不規則可分動詞：比對第 3 課字表的 lesen |
| wachen | wachen | wachte | wacht | 規則動詞：過去式 -te → 現在式 -t |
| wachsen | wachsen | wuchs | wächst | 不規則：比對第 3 課字表的 wachsen |
| waehlen | wählen | wählte | wählt | 規則動詞：過去式 -te → 現在式 -t |
| wandern | wandern | wanderte | wandert | 規則動詞：過去式 -te → 現在式 -t |
| waschen | waschen | wusch | wäscht | 不規則：比對第 3 課字表的 waschen |
| wegwerfen | wegwerfen | warf weg | wirft weg | 不規則可分動詞：比對第 3 課字表的 werfen |
| wehtun | wehtun | tat weh | tut weh | 不規則可分動詞：比對第 3 課字表的 tun |
| werfen | werfen | warf | wirft | 不規則：比對第 3 課字表的 werfen |
| wiederholen | wiederholen | wiederholte | wiederholt | 規則動詞：過去式 -te → 現在式 -t |
| wiedersehen | wiedersehen | sah wieder | sieht wieder | 不規則可分動詞：比對第 3 課字表的 sehen |
| wuerzen | würzen | würzte | würzt | 規則動詞：過去式 -te → 現在式 -t |
| wueten | wüten | wütete | wütet | 規則動詞：過去式 -te → 現在式 -t |
| zaehlen | zählen | zählte | zählt | 規則動詞：過去式 -te → 現在式 -t |
| zahlen | zahlen | zahlte | zahlt | 規則動詞：過去式 -te → 現在式 -t |
| zubereiten | zubereiten | bereitete zu | bereitet zu | 規則動詞：過去式 -te → 現在式 -t |
| zulassen | zulassen | ließ zu | lässt zu | 不規則可分動詞：比對第 3 課字表的 lassen |
| zumachen | zumachen | machte zu | macht zu | 規則動詞：過去式 -te → 現在式 -t |
| zunehmen | zunehmen | nahm zu | nimmt zu | 不規則可分動詞：比對第 3 課字表的 nehmen |
| zusammenleben | zusammenleben | lebte zusammen | lebt zusammen | 規則動詞：過去式 -te → 現在式 -t |
| zwingen | zwingen | zwang | zwingt | 不規則：比對第 3 課字表的 zwingen |

verbrennen 原本 auxiliary 寫成全形斜線「haben／sein」，順便改成 `haben/sein`（不會輸出到網站）。

## 第二冠詞（altArticle，14 筆）

| ID | 詞 | 主冠詞 | 補的冠詞 | 理由 | 釋義 |
| --- | --- | --- | --- | --- | --- |
| der-angehoerige | Angehörige | der | die | 形容詞名詞化，指女性時用 die | 不變（家屬；親屬） |
| der-angestellte | Angestellte | der | die | 形容詞名詞化 | 不變 |
| der-auszubildende | Auszubildende | der | die | 現在分詞名詞化 | 不變 |
| der-bekannte | Bekannte | der | die | 形容詞名詞化 | 不變 |
| der-deutsche | Deutsche | der | die | 形容詞名詞化 | 德國男性（定冠詞）→ 德國人 |
| der-erwachsene | Erwachsene | der | die | 過去分詞名詞化 | 不變 |
| der-hotelangestellte | Hotelangestellte | der | die | 複合字，後半是 Angestellte | 飯店員工（男）→ 飯店員工 |
| der-verdaechtige | Verdächtige | der | die | 形容詞名詞化 | 嫌疑人（男性）→ 嫌疑人 |
| der-verwandte | Verwandte | der | die | 過去分詞名詞化 | 不變 |
| der-vorgesetzte | Vorgesetzte | der | die | 過去分詞名詞化 | 不變 |
| der-joghurt | Joghurt | der | das | Duden：der oder (besonders österreichisch und schweizerisch) das | 不變 |
| der-blog | Blog | der | das | Duden：das, auch: der（Duden 以 das 為主，這裡主冠詞維持 der 以保 ID） | 不變 |
| der-kaugummi | Kaugummi | der | das | Duden：der, auch das | 不變 |
| der-liter | Liter | der | das | Duden：der (schweizerisch nur so), auch: das | 不變 |

## 補齊三個變化形的動詞（15 個）

| ID | 不定式 | 現在式 | 過去式 | 完成式 | 助動詞 |
| --- | --- | --- | --- | --- | --- |
| abklaeren | abklären | klärt ab | klärte ab | hat abgeklärt | haben |
| ausschlafen | ausschlafen | schläft aus | schlief aus | hat ausgeschlafen | haben |
| behaupten | behaupten | behauptet | behauptete | hat behauptet | haben |
| einladen | einladen | lädt ein | lud ein | hat eingeladen | haben |
| faszinieren | faszinieren | fasziniert | faszinierte | hat fasziniert | haben |
| kraeftigen | kräftigen | kräftigt | kräftigte | hat gekräftigt | haben |
| meckern | meckern | meckert | meckerte | hat gemeckert | haben |
| sich-verknallen | sich verknallen | verknallt sich | verknallte sich | hat sich verknallt | haben |
| sich-verstaendigen | sich verständigen | verständigt sich | verständigte sich | hat sich verständigt | haben |
| spinnen | spinnen | spinnt | spann | hat gesponnen | haben |
| ueberfordern | überfordern | überfordert | überforderte | hat überfordert | haben |
| umstellen | umstellen | stellt um | stellte um | hat umgestellt | haben |
| verpassen | verpassen | verpasst | verpasste | hat verpasst | haben |
| vorankommen | vorankommen | kommt voran | kam voran | ist vorangekommen | sein |
| zaubern | zaubern | zaubert | zauberte | hat gezaubert | haben |

umstellen 依例句（Gewohnheiten umstellen）是可分動詞「調整」，不是不可分的「包圍」。

## 釋義修改（4 筆）

| ID | 前 | 後 |
| --- | --- | --- |
| das-ipad | iPad 平板電腦 | 蘋果公司的平板電腦 |
| der-deutsche | 德國男性（定冠詞） | 德國人 |
| der-hotelangestellte | 飯店員工（男） | 飯店員工 |
| der-verdaechtige | 嫌疑人（男性） | 嫌疑人 |

## 判斷後不補

- der Beamte、der Bahnbeamte：陰性是 die Beamtin，不是 die Beamte。
- der Junge、der Chinese、der Franzose、der Schwabe、der Kollege、der Kunde：弱變化名詞，陰性另有字（Chinesin 等）或意思不同。
- die Studierenden：詞條是複數形，冠詞只有 die。
- der Jugendlicher：詞形本身錯（定冠詞後應為 der Jugendliche），加 die 會變成錯的 die Jugendlicher；要改詞形，見回報。
- der Meter：Duden 寫「der, früher fachsprachlich auch: das」，das 已是舊用法。
- der Kilometer：Duden 只有 der。
- der Zentimeter：Duden 寫法和 Meter 相同（der, früher fachsprachlich auch: das），das 是舊用法，不補。
- 釋義含拉丁字母但不洩漏答案：das Karaoke（卡拉OK）、das Pflaster（OK繃）、das T-Shirt（T恤，標準中文名）、nicht A, sondern B（A、B 是佔位符）、das Bildmodell（（AI））、der N20-Motor（N20 是型號，拿掉就無法作答，維持）。

## 德文校對後追加（2026-12-06，german-reviewer 建議、Claude Code 套用）

- 第二冠詞再補 6 筆（同 Kaugummi 的標準，Duden 兩者皆可）：das Bonbon＋der、die Cola＋das、das Event＋der、der Laptop＋das、das Sandwich＋der、die Paprika＋der（釋義含「辣椒粉」，香料義只能用 der）。
- das-ipad 例句翻譯「我用 iPad 看報紙。」→「我用平板看報紙。」（填空模式會顯示例句翻譯）。
- der-auszubildende 例句 zur Zeit → zurzeit（要重產音檔）。
- sich-etwas-kaufen 現在式、過去式補上 etwas，和完成式一致。
- 冠詞題解說：der／die 兩個冠詞的人物名詞改說「指男性用 der，指女性用 die」。
- 第 7 課解說：kommen、geben、sein 的 Konjunktiv II 寫「加變音並加 -e」。
- 未處理：der-jugendlicher 詞形應為 der Jugendliche（要新增改詞形的機制與音檔）；backen 可註明 bäckt；hinfallen 的 separable 欄位。
