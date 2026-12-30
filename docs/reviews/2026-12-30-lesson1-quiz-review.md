# 第 1 課四選一：校對建議與處理結果（2026-12-30）

第一次校對（55 筆釋義和全部說明）留下 9 項建議，同一天和 `2026-12-28-quiz-review.md` 剩下的 11 筆一起改完，再請另一個沒有參與撰寫的 german-reviewer（opus／high）校對。舊的進度鍵都留在 `legacyKeys`。

## 1. 已改

| 字 | 結果 |
| --- | --- |
| sorgen | 照顧、帶來、確保（搭配 für）；擔心（搭配 sich） |
| sorgen für | 照顧；帶來；確保 |
| Oberstufe | 「中學高年級（高中階段）」放前面 |
| trauen | 信任；敢（搭配 sich）。補充：「信任」接第三格，「敢」是 sich trauen |
| abwechseln | 補充：表示「輪流」時常用 sich abwechseln |
| Fachlehrer、Nebensatz、Naturkunde | 例句翻譯和釋義用同一個說法 |
| Strömung | 兩個字庫統一成「水流；氣流；潮流；流派」 |
| wetterbedingt | 因天氣造成的；因天氣因素 |
| fürs | 為了；給（搭配中性定冠詞） |
| trotzdem | Schritte 的位置說明只留一次 |
| um | 補充：「為了」是 um … zu＋動詞原形；第四格只用在前兩個意思 |
| Erleben | 體驗（過程）。補充：和 das Erlebnis（一次具體的經歷）的差別 |
| knapp | 三個字庫統一成「不足的；將近、不到（某數量）；簡短的；差距很小的」，詞性改成形容詞 |

`meaningGroups.mjs` 拆開「汽車駕駛人／女駕駛」和「開車／開車行程」，並加 6 行：有壓力／費力／累人、將近／不到／大約、將近／幾乎、停止／中斷／打斷、正在／現在／目前／此刻、剛好／精確。

## 2. 沒改

- Sonderkräfte「特種部隊；特勤人員」：和主字庫的 Spezialkräfte 一致；沒有原筆記的上下文，校對的把握中等。
- **die Mutter 的「螺帽」和「母親」共用同一筆複習進度（已確認）**：`buildResolver` 只看冠詞和拼法，所以在第 1 課練「螺帽」會影響今日複習的「母親」。全字庫只有這一組。要修得改程式，例如讓字庫的詞條可以標明「不對應主字庫」。
- 「僱用」「解僱」的寫法：einstellen 已改「僱用」；entlassen 和它的例句還是「解雇」。
- course-notes 的 trotzdem「位置」是德文說明（Hauptsatz-Konnektor …），可以改成中文。
- 用數字鍵作答後按 Tab，焦點會從「回首頁」開始（前一個對話預覽時看到，還沒查證）。
