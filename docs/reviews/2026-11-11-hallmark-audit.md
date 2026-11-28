# Hallmark 檢查報告：德語學習工作台（2026-11-11）

範圍：9 個路由（首頁、第 1～7 課、今日複習），全部視為「應用畫面」（app scope），類型推定為 editorial（站上沒有 Hallmark 標記，由我推定）。
方法：`sloplint src --scope app --before`（靜態規則，9 個網址），內建瀏覽器實看桌面 800 寬、手機 375 寬、深色與淺色。
sloplint 的自動截圖這台機器跑不了（沒有 puppeteer-core），截圖是手動取的。
沒有改任何專案檔案；原始紀錄在 `.hallmark/before.txt`、`.hallmark/before.json`。

## 四行總評

- **用途**：給中文使用者的德語練習工具，首頁只要做一件事：「開始複習」。
- **好的、要留下**：課程頁的安靜版面（中間一題、大字德文、冠詞配色 das 綠），首頁「今日複習 15 個字」加一顆主按鈕，淺色暖底配墨綠主色很一致，手機版排版沒有問題。
- **像生成的**：第 1 課一輪結算彈窗用了紫到藍漸層和回彈動畫，跟全站的墨綠安靜風格不一樣；幾個字距加大的小標；進度條用 width 做動畫。
- **壞掉的**：沒有功能壞掉。有對比不足的小字（鍵盤提示 2.56:1），停用狀態只靠變淡。

## 數字

sloplint：246 FAIL、138 REFLEX、23 WARN。逐條看過之後：

| 類別 | 數量 | 說明 |
| --- | --- | --- |
| 實際上線、需要修 | 約 30 條 | 下面「要修」列出 |
| 顏色沒有走變數（48） | 194 條 | 176 條在 `global.css`，是結構問題，見 B1 |
| 死碼造成的 | 約 30 條 | `Welcome.astro`、`NounChallengeApp.jsx`、`.home-hero` 樣式，沒有任何頁面使用 |
| 判斷後不算問題 | 約 16 條 | 見最後一節 |

## 要修（依嚴重度）

### A. 規則底線（Floor）

1. **紫到藍漸層**，一輪結算彈窗（第 1 課 `RoundSummary.jsx`）
   - `src/styles/global.css:637` `.round-pill-bar span` 進度條
   - `src/styles/global.css:655` `.round-actions .round-primary` 主按鈕
   - 建議：換成全站主色（課程頁的 `--calm-*` 墨綠），單色。
2. **用 width 做動畫**（應該用 `transform: scaleX`）
   - `global.css:637` `.round-pill-bar span`
   - `global.css:711` `.calm-progress span`（所有課程頁的進度條）
   - `global.css:761` `.today-bar span`（首頁今日進度）
3. **`transition-all`**
   - `src/components/LangLoopCard.jsx:91`
   - `src/components/LearningDashboard.jsx:49`（首頁課程卡）
4. **停用狀態只靠透明度**：應同時改底色、字色、游標
   - `global.css:389` `.vocab-answers button:disabled`
   - `global.css:873` `.calm-primary:disabled`
5. **橫向溢出**：`global.css:776` 選單打開時 `body` 設 `overflow-x: hidden`，會讓 sticky 失效；`html`、`body` 都沒有 `overflow-x: clip`。
6. **小標題用加大字距**（看起來像模板）
   - `src/components/UserAccount.jsx:357`「學習紀錄同步」：12px、字距 0.1em、琥珀色，放在標題上方
   - `src/components/RoundSummary.jsx:75`「第 N 輪完成」放在 h2 上方，和標題重複
   - `global.css:383` `.vocab-pos` 詞性標籤 11px 字距 0.06em
   - 建議：拿掉字距和大寫，用內文字體小一級；小標題的內容併進主標題。

### B. 系統性問題

1. **顏色沒有集中管理**：`global.css` 有 176 個寫死的色碼，10 個元件直接用 Tailwind 預設色（`AdjectiveDeclensionTrainer.jsx:94` 有 12 種、`IrregularVerbTrainer.jsx:218` 有 10 種）。深色模式靠 177 條 `.dark .bg-xxx` 覆寫撐著（AI_HANDOFF 也記為陷阱）。
   - 現況可以用，但每加一個淺色底就要記得補一條覆寫，這是深色模式反覆出錯的根源。
   - 建議方向：把 Tailwind 主題接到 `:root` 變數（`--surface`、`--calm-*`、冠詞色），元件改用變數名稱，淺深色一起切，`.dark` 覆寫就能逐步刪掉。這是一次較大的工作，適合分課進行。
2. **焦點框顏色寫死**：`global.css:361` `#0284c7`，應改用變數，深色模式下才能調整。

### C. 對比（WARN 40，已用算式確認）

| 位置 | 對比 | 標準 |
| --- | --- | --- |
| `global.css:454` `.kbd-hint` 鍵盤提示 | 2.56:1 | 4.5:1 |
| `global.css:374` `.vocab-tabs` 選中的分頁 | 4.10:1 | 4.5:1 |
| `global.css:857` `.lc-flag` | 4.20:1 | 4.5:1 |
| `global.css:860` `.lc-chips span` | 4.20:1 | 4.5:1 |

### D. 動態與細節

1. `global.css:639` 結算彈窗 `cubic-bezier(.34,1.56,.64,1)` 回彈。答對時 `.fx-correct` 的回彈可以保留（是回饋），彈窗出現建議改成一般減速。
2. `.fx-enter` 從透明度 0 開始（`global.css:452`），課程開始頁整塊靠這個動畫才看得到。正常瀏覽器沒問題，但在背景分頁、省電模式動畫不跑時，畫面會一直是空的（這次在隱藏的瀏覽器面板裡就重現了）。建議只動位移、不從 0 透明開始，或加 `@starting-style`。
3. 首頁手機版：右下角的深淺色切換按鈕（◐）浮在第一張課程卡上，會蓋住卡片右下角。
4. `LangLoopCard.jsx:91` 整張卡是一顆按鈕，裡面的文字很長，螢幕閱讀器會念完整串；可加 `aria-label` 簡短命名。
5. 標題沒有 `text-wrap: balance`（F3），中文標題換行時可能剩一個字。
6. 9 個非按鈕元素用了膠囊圓角（F7，`global.css:77` 起）。

## 死碼（建議刪除，需要你同意）

- `src/components/Welcome.astro`：Astro 範本留下來的，沒有頁面引用
- `src/components/NounChallengeApp.jsx`：沒有任何地方 import（裡面有 🔊 emoji 按鈕、毛玻璃、字距大寫標籤）
- `global.css:480-485` `.home-hero`、`.home-cta`：首頁已不使用

刪掉後 sloplint 的 FAIL 會少約 30 條，也不會再誤導下一個接手的人。

## 判斷後不算問題

- **破折號（19）**：`IrregularVerbTrainer.jsx:336` 是動詞三態（gehen – ging – gegangen），`ReviewApp.jsx:117` 是「A1–A2」程度範圍，都是正確用法。
- **中間點（63）**：`ConceptCard.astro` 的 12 條都是文法列表（-ung · -heit、und · aber · denn），是內容不是裝飾。想更清楚可以改成小方塊，不急。
- **`VocabularyTrainer.jsx:328`**：被判成小標題，其實是「課次 · 第幾張」計數，保留。
- **深淺色選單收合時隱藏（62）**：收合的選單本來就應該隱藏，保留。
- **純白（7b）、4px 間距（24b）**：屬於可以保留的習慣，不影響使用。

## 要修到哪個程度

上面全部用 **polish**（只修規則點出來的地方，不改版面）就能解決。課程頁的版面是這個網站最好的部分，不需要重新設計。B1（顏色集中管理）是唯一比較大的工作，但它是整理系統，不是改外觀。
