# 課程總檢視（2026-11-27）

範圍：九課、複習頁、聽力、寫作的內容，以及全站介面、視覺設計和操作。只回報，沒有改任何程式或內容。

- 內容：german-reviewer 抽樣校對（沒有瀏覽器操作，沒有母語者複核）。
- 介面：ux-reviewer 在本機 `localhost:4321` 實際操作，手機 375px 與桌面 1280px、淺色與深色。
- 彙整：Claude Code。抽查確認過的項目標「已核對」，其餘是代理的回報。

## 結論

- 沒有擋住使用的問題。德文本身品質好，各課「開始 → 作答 → 回饋 → 結算」骨架一致，深色模式在看過的頁面沒有對比問題。
- 內容最大的問題在第 1 課：約 36 筆單字的 `meaning` 夾帶德文原字或變化形，中翻德和聽寫模式會直接露出答案；填空模式的提示也把答案寫在畫面上。
- 有 4 題的正解不唯一或題目本身錯（第 4 課 1 題、第 5 課 2 題、第 2 課 erzählen 類）。
- 介面最大的問題是課與課之間不一致（回饋樣式、用語、輸入輔助、課名），以及手機上兩處長單字斷行。
- 課程缺少 A1–A2 的基礎文法（現在式變化、語序、可分動詞、規則動詞 Perfekt 等），目前九課偏 A2–B2。

## 一、建議先處理（依影響排序）

| # | 類別 | 問題 | 位置 |
| --- | --- | --- | --- |
| 1 | 內容 | `meaning` 露出答案：括號裡有德文原字、變化形、縮寫全寫或「可分／不可分」註記，約 33 筆＋3 筆。produce、spell 模式直接顯示 `meaning`（已核對） | `public/vocab/course-notes.json`、`schritte-b1-1-merged.json`；`VocabularyTrainer.jsx` |
| 2 | 操作 | 填空模式的「提示」直接顯示德文原字和整句中文，等於給答案（已核對） | `VocabularyTrainer.jsx` cloze 區塊 |
| 3 | 內容 | 母音表 `a → ie → a` 把 laufen 列為同組，laufen 是 au → ie → au（已核對） | `ConceptCard.astro` 第 30 行 |
| 4 | 內容 | `eine gute Stadt` 翻成「一座美麗的城市」（已核對） | `lesson6-adjective-declension.ts` 第 344 行 |
| 5 | 內容 | 題目有第二正解：`kasus-a1-pron-003`（das 也成立）、`lc5-q123`（um Deutsch besser zu sprechen 也對，逐字比對會判錯） | 第 4、5 課題庫 |
| 6 | 內容 | 改錯題 `lc5-q132` 的原句 Das ist nicht falsch, aber ungenau. 本身正確 | `connectors-question-bank.json` |
| 7 | 介面 | 手機長單字從中間斷行：/review 的 Sommerferien、第 8 課選項 Zustandspassiv | `ReviewApp.jsx`、`PassivTrainer.jsx`、`global.css` |
| 8 | 介面 | 首頁載入先顯示新手文案，再跳成真實狀態，登入鈕晚出現，進度條每次從 0 長 | `LearningDashboard.jsx`、`UserAccount.jsx` |
| 9 | 操作 | 三個「今日進度」對不起來：第 1 課膠囊 6/10（重新整理歸零）、首頁「今日複習 15 個字」、結算「今天已作答 16 題」 | 跨課 |
| 10 | 視覺 | 冠詞色和對錯色撞在一起（die 紅、das 綠）；複數紫和 Dativ 紫重疊；/review 的 die 色相和第 1 課不同 | `global.css` 色彩變數 |

## 二、內容

### 各課總評

| 課 | 抽查量 | 結果 |
| --- | --- | --- |
| 1 單字 | 詳讀 165 筆，另全檔腳本掃描洩漏、冠詞、複數格式、重複 | 例句自然；問題在 meaning 欄位、格式不一、重複詞條 |
| 2 動詞＋介系詞 | 104 組與 50 題 wo/da 全看 | 好；「只看動詞」題型有第二個成立的介系詞 |
| 3 不規則動詞 | 160 個動詞全看 | 三態大致正確；概念卡一處錯，幾個例句有問題 |
| 4 格位 | 155 題全看（55 題含解析） | 很好；1 題第二正解，疑問詞和第 2 課矛盾 |
| 5 連接詞 | 171 題中約 145 題 | 文法正確；2 題有錯，48% 例句都在談學德文 |
| 6 形容詞字尾 | 手寫 62 題全看，生成題 34/243 | 變格全對；1 處翻譯錯 |
| 7 Konjunktiv | 58 題全看 | 很好，無文法錯誤 |
| 8 Passiv、9 時態 | 各約 10 句 | 抽到的沒問題，抽樣很少 |
| 複習頁主字庫 | 88/4,598 筆 | 21 句截斷的課本式例句，423 句沒有中文 |
| 聽力、寫作 | 元件讀過 | 網站本身沒有內嵌德文內容可校對 |

### 必改

- `course-notes.json`：0144 Laden、0067 wissen、0014 haben、0151 gefallen、0226 setzen、0253 Aberglaube、0370 teuer、1109 dunkel、0532 allein、0279 See、1500 zur Zeit、1170 fürs、1305 per du、1306 per Sie、0443 Anmeldung、0479 hinfallen、1271 mitbringen、1410 unternehmen、0274 ÖPNV、0292 KI、0637 BAMF、0678 KZ、0679 Kfz、0533 Allerheiligen 等約 33 筆，`meaning` 只留中文，其餘移到另一欄（例如 note），作答後才顯示。
- `schritte-b1-1-merged.json`：b1_1_l05_hidden_002、b1_1_l07_supp_005、b1_1_l07_hidden_006，同上。
- `course-notes.json` 0163 circa：釋義重複兩次，改成「大約」。
- `course-notes.json` 1251 Langeweile haben：例句沒用到詞條，改成 Ich habe Langeweile, weil ich nichts zu tun habe.
- `ConceptCard.astro` 第 30 行：laufen 換成 halten 或 lassen。
- `lesson4-kasus-quest-data.json` kasus-a1-pron-003：干擾選項 das 換成 sie 或 ihn。
- `connectors-question-bank.json` lc5-q132：換一個真正錯的句子，或解說改成兩句都對但意思不同。
- `connectors-question-bank.json` lc5-q123：改詞塊讓答案唯一，或支援多個答案。
- `lesson6-adjective-declension.ts` card-03-indefinite：改成 eine schöne Stadt。
- `lexicon/site/B1.json` die-hoehe：釋義「高度」，例句卻是慣用語「太過分了」，換例句。

### 應改

第 1 課字庫
- `a1-b1-part1.json`：24 組重複（der Schlüssel、das Datum、der Teller、der Drucker 等）；index.json 寫 449，實際 466 筆。
- `schritte-b1-1-merged.json`：27 筆複數少了「die 」（die-stimme、die-zeitvorgabe 等）。
- `course-notes.json`：0304 die Studierenden 用了複數形；1158 Firenze 是義大利文，改 Florenz；1165 Franken 拆成貨幣和地區兩筆。
- `schritte-b1-1-merged.json` b1_1_l03_w034 rechts：詞性改副詞。b1_1_l02_supp_006 Ausstrahlung：補「魅力、氣場」。
- `a1-b1-part1.json` 第 148 筆 die Polizei：「警察局」改「警察」。

第 2 課
- `verb-prepositions.ts` id 46、97：例句是反身用法，動詞欄沒有 sich。
- 「只看動詞」題型：erzählen von（63）、berichten über（62）、sich entscheiden für（25）、diskutieren über（61）、sich unterhalten über（47）、sprechen über（6），另一個介系詞也成立卻可能被當干擾選項。加「也成立」排除清單。介面檢查也獨立遇到 erzählen 這題。

第 3 課
- schaffen：只有「創造」（schuf），沒提規則變化的「辦到」（schaffte）。
- binden、schlingen：例句用了衍生動詞。
- scheiden：例句是狀態被動，不是 Perfekt。
- rinnen：geronnen 會被讀成「凝固」，換例句。
- müssen、sollen、wollen：標示 hat gemusst，例句卻是雙重不定式，沒有說明。

第 4 課
- kasus-a2-prep-005、-009、-010、kasus-b1-rel-014：疑問詞用「介系詞＋was」，和第 2 課教的 wo(r)- 矛盾。
- kasus-b1-ndek-015：den Namen 的疑問詞 Wen? 改 Was?

第 5 課
- lc5-q038／q128、q041／q139、q040：改錯題只接受一個答案，補 acceptedAnswers。
- lc5-q073：seitdem 也是連接副詞，兩個選項都成立。
- 全檔 121 句中 58 句在講學德文和文法，題材單一。

第 6 課
- miniRule「看到 mit / aus / bei … 先想到 Dativ」套在 helfen 和 in＋Wo? 的題目上，規則不適用。

複習頁主字庫
- 21 筆截斷的課本式例句（die-homepage、der-tipp、null-bock、der-rechtsanwalt、die-unterlagen、die-identitaet 等）。AGENTS.md 規定例句不可抄錄教科書，這幾筆要改成自己寫的完整句子。
- 423 句例句沒有中文翻譯。
- 動詞形態格式不一（riechen、erneuern、verzoegern、ertragen 有空欄）。

### 可選

- `a1-b1-part1.json`：286 Klima 複數改 Klimas／Klimate；317 改 eine Ausbildung zum Koch；145 Bank 換例句並補「長椅」。
- `course-notes.json`：1234 kaputt 中文；1192、0936、1390 詞性與例句；1030 Putzfrau 偏舊。
- `schritte-b1-1-merged.json` b1_1_l06_w004：「我給自己買」改「我買個」。
- `verb-prepositions.ts` 42、48：「人工草莓香精的味道」、zu 100 %。
- `wo-da-practice.ts` 12、33：中文不通；danach 例句。
- `irregular-verbs.ts`：fangen 改 A2、treiben 換 Sport 例句、C1 組 22 個動詞預設隱藏；sein、kennen、gleichen 例句；senden、backen 加註。
- `ConceptCard.astro` 第 109 行：「所有帶直接受詞的動詞」改「幾乎所有」。
- 第 4 課：kasus-b1-boss-009 改 meinen Kaffee；b1-gen、b1-ndek 程度標示一致；「那些孩子們」。
- 第 5 課：lc5-q047、q048、q165 改 B1；q039、q133 的 jedoch 解說不要說絕對錯；da 的中文。
- 第 6 課：幾句語意怪的配句；咖啡量詞「一杯」。
- 第 7 課：f10 換沒有 wenn 的建議句；p8 補「wenn 子句也可用直述式」。
- `lexicon/site` das-mittel：翻譯留著斜線。

### 課程涵蓋面

- 順序：第 4 課格位是第 2 課和第 6 課的前置知識，建議排到第 2 課之前。
- 題量：第 6 課 305、第 5 課 171、第 3 課 160、第 4 課 155、第 8 課 154、第 2 課 104＋50、第 9 課 102、第 7 課 58（另有 78 個形式題）。第 5 課有重複題（q035／q118、q011／q126）。
- A1–B1 還缺的主題：
  1. 現在式動詞變化
  2. 可分與不可分動詞
  3. 規則動詞的 Perfekt，Präteritum 和 Perfekt 的分工
  4. 基本語序：動詞第二位、句框、TeKaMoLo、nicht／kein
  5. 命令式
  6. 情態動詞在句中的用法，brauchen nicht zu、lassen
  7. 比較級與最高級
  8. 時間介系詞、時間、日期、數字
  9. 反身動詞
  10. 關係子句
  11. 間接問句與 zu 不定式
  12. 位置動詞 stellen/stehen、legen/liegen、hängen
  13. 閱讀理解，以及網站自帶的分級聽力素材

## 三、介面、視覺、操作

### 做得好的

- 紙本練習簿的風格有貫徹：米色紙張底、文楷標題、黃色主按鈕、圓角卡片。
- 新使用者的首頁只有一個大按鈕「開始複習」，下一步清楚。
- 答錯時正解、例句、文法說明一次給齊；錯題自動進待複習。
- 第 4 課答題後的格位圖解很有教學價值。
- 鍵盤快捷鍵可用，焦點外框清楚；重新整理後進度還在。
- 看過的頁面沒有橫向捲動；主控台（首頁、第 3 課）沒有錯誤。

### 重要

1. /review 手機：Sommerferien 斷成「Sommerferie / n」。字級依字長縮小。
2. 第 8 課手機：選項「狀態被動（Zustandspassi / v）」斷字。
3. 首頁載入閃動（見上表 #8）。
4. 三個今日進度對不起來（見上表 #9）。
5. 第 3 課拼寫題答錯只有紅字「正確答案」，沒有圖示，也沒標哪一格錯。
6. 第 1 課填空提示洩漏答案（見上表 #2）。
7. 冠詞色和對錯色衝突（見上表 #10）。
8. 第 1 課每次進頁都跳「已載入 Schritte B1.1…」提示條，蓋住卡片或「下一個」按鈕約 10 秒。
9. 第 1 課手機：頂列、字庫、7 個模式、4 個篩選、搜尋框占掉約 430px，題目在折線以下。
10. 第 3、5 課沒有 ä ö ü ß 輔助鍵，換題不自動聚焦；第 5 課第一題就是整句打字。
11. 第 5 課「高強度改錯」「高強度選詞」像術語；待改正的句子放在錯誤色底框裡，作答前就像答錯。
12. 第 8 課範圍面板：0 題的項目看起來可按；程度要捲過 15 個範圍才看到；摘要列不顯示選了哪個範圍。
13. /writing 沒有任何入口（已核對：頁面和元件裡找不到連結）；/listening、/writing 的登入牆沒說明「受邀」是什麼。

### 次要

14. 觸控目標偏小：變音鍵約 42×39px；「跳過」「上一題」「清除」等文字連結約 30px 高；字典喇叭約 20px。
15. 第 2、4 課答題後其他選項消失，被點的按鈕跳動約 100px。
16. /review 選程度後「下一步」才冒出來，標題上跳約 70px。
17. 第 3、5 課未啟用的「檢查答案」是黃框，看起來可按；第 1 課是灰色。
18. 開始畫面垂直位置不一；第 3 課兩排 chip 加「待複習」按鈕，三組概念重疊。
19. 第 6 課題卡標籤列擁擠；「正確答案」「正解」同段出現兩次。
20. 第 1 課字卡背面有一行像模板的「練習：冠詞 + 單數、複數…」（只翻了一張）。
21. 第 7、8、9 課題卡沒有星號和「複習」按鈕；「複習」單獨放在按鈕上，看不出是動作還是狀態。
22. 課程結算只有「再來一輪」，沒有回首頁、換課、只練錯題。
23. 桌面 1280px：課程頁約 530px 窄欄，首頁英雄卡約 1100px，寬度落差大。

### 跨課不一致

| 項目 | 差異 |
| --- | --- |
| 答題回饋 | 第 1 課整塊色卡；第 2、4–9 課圖示＋文字＋解說；第 3 課只有純文字 |
| 答錯用語 | 「正確答案：」（多數）、「需要修正」（第 5 課）、「已加入待複習清單…」（第 1 課） |
| 下一步 | 第 1 課「下一個／上一個」；第 2–9 課「下一題／上一題」 |
| 評分用語 | 第 1 課「還不熟／記住了」；/review「不會／有點印象／會了」 |
| 開始畫面第三個連結 | 動詞列表、參考表、連接詞卡片、文法速查，第 7–9 課沒有 |
| 課名 | 同一課有三種名字：首頁卡、課內標題、換課選單 |
| 題卡右上動作 | 第 3、4、6 課有星號＋複習；第 1 課只有星號；其餘沒有 |
| 輸入輔助 | 只有第 1 課有變音鍵 |
| 停用按鈕 | 第 1 課灰色；第 3、5 課黃框 |
| 結算出口 | 只有 /review 有「回首頁」 |
| 進頁行為 | 第 1 課直接進內容；第 2–9 課先經過開始畫面 |

## 四、沒看到的部分

內容
- 第 1 課三個字庫約 2,500 筆的釋義和例句沒有逐條看；沒列在 index.json 的六個字庫副本完全沒看。
- 第 8、9 課各只看約 10 句；第 6 課生成題 34/243；主字庫 88/4,598。
- 音檔、`tools/lexicon` 草稿沒看。沒有母語者複核。

介面
- 深色模式沒看：第 2、3、6–9 課、/review、/listening、/writing。桌面只看了首頁、第 1 課、第 3 課開始畫面。
- 多數課的次要模式（列表、參考表、1 分鐘重點、情態動詞等）沒操作；結算畫面只看過第 2 課。
- /listening、/writing 登入後的內容沒看（未登入）。
- 音效、震動、真實觸控、手機鍵盤遮擋、iOS Safari、螢幕閱讀器、`prefers-reduced-motion` 實測都沒做。對比是目視，沒有量測。
- 主控台只讀了首頁和第 3 課。
