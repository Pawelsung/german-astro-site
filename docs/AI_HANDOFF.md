# AI 接力工作說明（German Astro Site）

> 給下一位接手的 AI／開發者。每次工作結束都要更新這份檔案：在「進度紀錄」最上方加一筆（寫重點，幾行就好），並同步調整概覽下面的「下一步」。

## 專案快速概覽

- 網站：德語學習工作台，正式站 https://german-astro-site.web.app/（Firebase Hosting，`firebase.json` 指向 `dist`）
- 技術：Astro 7 + React 19（練習元件都是 `client:only="react"`；首頁 `LearningDashboard` 是 `client:load`，先 SSR 再於 useEffect 讀 localStorage，避免 hydration 不一致）+ Tailwind 4 + Firebase（選用的雲端同步）
- 指令：`npm run dev`（本機 4321）、`npm run build`、`npm test`（node test，2026-12-05 時 186 個測試；push 到 GitHub 時 Actions 也會跑）、`npm run check:deploy`（部署前確認建置含 Firebase 設定）、`npm run audio`（Google TTS 補音檔，金鑰在主目錄 `.env`）
- 頁面：`src/pages/lesson1-wort.astro`～`lesson9-tenses.astro`，另有 `review.astro`（今日複習）、`listening.astro`、`writing.astro`、`mindmap/`（主題心智圖）；共用外框 `src/components/LessonFrame.astro`
- 練習元件（第 2–9 課共用 `src/components/lesson/LessonApp.jsx` 的開始、作答、結算畫面和 `ChoiceCard.jsx` 選擇題）：
  - 第 1 課 `VocabularyTrainer.jsx`（四選一／中→德／填空／冠詞／聽寫／詞性／字典）
  - 第 2 課 `VerbWithPreposition.jsx`、第 3 課 `IrregularVerbTrainer.jsx`、第 4 課 `KasusQuestTrainer.jsx`、第 5 課 `ConnectorTrainer.jsx`
  - 第 6 課 `AdjectiveDeclensionTrainer.jsx`、第 7 課 `KonjunktivTrainer.jsx`、第 8 課 `PassivTrainer.jsx`、第 9 課 `TensesTrainer.jsx`
  - 複習頁 `ReviewApp.jsx`；聽力、寫作 `ListeningApp.jsx`、`WritingApp.jsx`（受邀功能，入口與權限由 `lesson/LangLoopGate.jsx` 處理）
- 首頁：`src/pages/index.astro` 在建置時計算各課題數，再傳給 `LearningDashboard.jsx`（今日任務、統計、課程卡片）
- 登入：`UserAccount.jsx`；進度儲存：`src/lib/progressStorage.ts`；每日作答與上次課程：`src/lib/dailyActivity.mjs`

## 下一步

> 2026-12-05 依全面檢視重寫，只列還沒做的事。細節與證據見 `docs/reviews/2026-12-05-project-review.md`。做完一項就刪掉或勾掉，不要讓已完成的項目留在這裡。

### 1. 同步安全
- [x] 2026-12-06 完成（見進度紀錄）。剩下：登入後的兩台裝置實測（要使用者的帳號，見第 4 節）。

### 2. 判題與操作錯誤
- [x] 2026-12-06 完成（見進度紀錄）。
- [x] 2026-12-08 完成詞形修正（見進度紀錄）。

### 3. 介面
- [x] 2026-12-16 修正快捷鍵穿透及長按誤評（已上線）。
- [x] 2026-12-06 完成：作答後捲動、只看收藏卡住、跨午夜、首頁分課待複習連結、觸控目標、第 4 課填回答案與箭頭、字卡巢狀按鈕、lang="de"。
- [x] 2026-12-16 第 1 課結算改成整頁、收藏星號移進卡片右上角，和第 2～9 課一致（已上線）。

### 4. 等使用者做的事
- [ ] 分層抽查已上線但沒抽查的內容：Menschen A2（247 筆）、課本全文（865 筆）、第 9 課（94 題）。建議比照 Schritte 6，每批抽 20–40 筆。
- [ ] 對照原書紅筆確認 4 個 OCR 還原：geraten（可能是 raten）、rechten → rechts（最可疑）、spannt → entspannt、Bau。
- [ ] iPhone 實機測一次（翻卡、滑動、音檔、登入同步，英文今日複習的 LangLoop 發音）；兩台裝置同步實測。
- [ ] （不急）複合名詞校對時發現 5 筆字庫問題（Adventskalender、Geschenkpapier、Mietwagen、Handlung、Rundfunkgebühr，見 2026-12-31 M3 第二批的進度紀錄）。
- [ ] （不急）字庫還有 43 筆「可以更好」的建議，使用者 2026-12-23 選擇先不改（`docs/reviews/2026-12-23-mindmap-shop-travel.md` 第 4 節）。
- [ ] 決定：`/writing` 要不要給入口；遠端分支 `origin/chore/german-audit-agent-team-2026-10-30` 要不要留。

### 5. 之後的功能（依序）
- [ ] 單字記憶提升（`docs/vocab-memory-plan.md`）：M0～M2 已於 2026-12-28 上線。M3 兩批都做完了（前綴動詞 2026-12-30、複合名詞 2026-12-31）；接著是 M4 句子站，開工前先開選單。等使用者：從第 1 課匯出一份備份（校正常忘字門檻）。
- [ ] 英文區：E1、E2、E3 已於 2026-12-27 上線；接著等使用者用自己的帳號試用，再做 E4（練習題，先補規格）。見 `docs/英文區規劃書.md`。
- [x] 主題心智圖 M3：2026-12-25 全部上線，正式站 16 個主題 187 張圖（見進度紀錄）。
- [ ] （不急）M3 校對的字庫問題還有 334 條沒處理（建議 240、提醒 94；33 條錯誤已改），清單在 `docs/reviews/2026-12-25-mindmap-m3-lexicon.md`。另有 24 條釋義把說明括號放在義項開頭（例如 mal、genau、die-panne、das-gleis），還沒整理。
- [ ] 文法間隔複習：文法題現在答對一次就不再出現。
- [ ] 分級短文閱讀（「用」是最弱的一段）。
- [ ] B1 文法缺口：間接問句與 ob、lassen、比較級、現在式變化、可分動詞、命令式、位置動詞。

### 6. 維護
- [ ] 在主目錄跑 `npm ci`（`node_modules` 缺 `firebase-tools`、`@firebase/rules-unit-testing`，`npm run test:rules` 跑不了）。
- [ ] 升級相依套件（astro 升到 7.4.x 可解掉一項安全公告），另開一個主題做。
- [ ] 重寫 README（大部分過時）；刪掉不生效的 `tailwind.config.mjs` 和重跑會刪資料的 `tools/build-lesson5-data.mjs`。
- [ ] `public/vocab` 有 6 份執行時沒讀的舊字庫（約 1 MB）跟著部署；每頁都載入 firebase 程式；音檔清單整包下載。
- [ ] worktree `german-learning-site-skills-b09c61`（有 5 行沒提交的 AI_HANDOFF.md 改動）和 `graphify-c33646` 還在，由使用者決定去留。

### 固定要記得的
- 心智圖只引用字庫 id、只唸字庫已有的純單字和例句；改完圖的資料跑 `node tools/mindmap/check-maps.mjs`。
- 新增或修改任何會被 `speak()` 唸出的文字後，在主目錄執行 `npm run audio`（先用 `-- --dry-run` 看數量）。新增會唸出聲的欄位時，把它加進 `tools/audioTexts.mjs` 的 `collectTexts()`。
- 改到有前綴的動詞（新增、改釋義、刪除）：看 `tools/lexicon/morph/verbs.json` 有沒有這個 id，再跑 `node tools/lexicon/build-families.mjs`，不然 `npm test` 會失敗。`verbs.json` 引用的那個意思如果被改掉，腳本會停下並指出是哪個字；`build-site-data.mjs` 最後才呼叫它，停下時其他檔案已經寫好。
- 改到名詞（新增、改釋義、改冠詞或複數、刪除）：看 `tools/lexicon/morph/nouns.json` 有沒有這個 id（整個字或成分都算），再跑 `node tools/lexicon/build-families.mjs`。新的複合名詞如果剛好能拆成字庫裡的兩個字，腳本會列出來、`npm test` 會失敗，要補「接受」（寫明用到哪個意思）或「排除」（寫理由）。成分的釋義有好幾個，或有括號、分號時，要在 `parts` 另寫短釋義。
- 同成分、同家族的字會優先當四選一的錯誤選項。新增判斷後，如果兩個字互相都說得通（Reisebüro／Reiseveranstalter），加進 `src/lib/meaningGroups.mjs` 的 `WORD_PAIRS`。
- 新增進度文件時，`PROGRESS_KEYS` 和 `firestore.rules` 的 `progressDocs()` 要一起改。
- 部署 Hosting：在主目錄 `npm test` → `npm run build` → `npm run check:deploy` → 部署。
- 部署 LangLoop：推送不會自動上線，要在 `~/Codex/LangLoop` 主目錄跑 `npx vercel deploy --prod`。兩邊都有改時先部署 LangLoop。

## 重要慣例與陷阱

- **部署 Hosting 要在主目錄建置**：Firebase 設定（`PUBLIC_FIREBASE_*`）只在主目錄的 `.env`，worktree 沒有。在 worktree 建置後部署，正式站的登入按鈕會被停用、雲端同步全部失效。
- 每日活動：本機 `gw-daily-activity-v1` 的 `days`＝本機、`others[deviceId]`＝其他裝置；雲端 `learning/activity.value.devices[deviceId]` 保存各裝置，使用 `gw-device-id-v1` 識別。同裝置同日各欄取 max，顯示跨裝置加總，每台保留最近 60 個日曆日；不可將雲端形狀直接寫進本機 key。

- **顏色一律用色彩變數，深色模式自動切換**（2026-11-11 起，取代舊的 `.dark .bg-*` 覆寫做法）。完整規則見下方「顏色規則」，`tests/design-tokens.test.mjs` 會擋下違規。
- **動態規則（紙本練習簿）**：動畫一律寫成 `global.css` 共用 class（`fx-*`）。時間只用 `--motion-100/150/200/300`，進場用 `--ease-out`、離場用 `--ease-in`；純顏色轉場可用 `ease`，不超過 150ms。只動畫 `transform`／`opacity`，不回彈、不從透明淡入整個容器（動畫沒跑時仍須可見）；答對裝飾偽元素蓋章例外。SVG 格位畫線與進度圓環保留 stroke-dashoffset；骨架循環 1.4s、tooltip 等待 400ms 是有註解的時間例外。`tests/motion-tokens.test.mjs` 檢查時間、曲線、inline transition 與 keyframes。全站 `prefers-reduced-motion` 用 `!important` 縮短元素、偽元素及 inline transition／animation 的 duration 和 delay。
- 換題 `.fx-question` 預設從右 8px 進場；往回由 `.is-back` 設 `--page-enter-x: -8px`（可繼承）。第 2～8 課由 `LessonApp` 的 next／prev 設方向，第 1 課由 `move(delta)`／評分設方向；保持每題的 React key，才會重新播放。
- 答題回饋請使用共用模組 `src/lib/answerFeedback.js`，不要在各元件重寫。
- **釋義的說明括號放後面**：寫「乘客（飛機、船的）」，不寫「（飛機、船的）乘客」。心智圖節點會截掉後面的字，括號放前面就看不到重點。
- **只有複數的名詞**（die Eltern、die Möbel）用複數灰和「複數」標籤，不算陰性。元件要顯示名詞的冠詞顏色時用 `src/lib/grammarColors.mjs` 的 `nounGender({ article, word, plural })`，不要直接用冠詞。複數欄寫法：這個意思沒有單數寫「(只有複數)」（單數詞條也要查，Duden 有 Bauchschmerz、Altkleid，那兩個就不算），字庫列的就是複數形則寫成同形（die Süßigkeiten），沒有複數寫「(無複數)」；要改就寫進 `corrections.json` 的 `plural`。
- Git：維持「一個主題一個 commit」，push／deploy 前先和使用者確認。

## 顏色規則（Codex、Claude Code 都要照做）

所有顏色都定義在 `src/styles/global.css` 最上方：淺色值放 `:root`，深色值放 `:root.dark`。元件只用變數，深色模式就會自動正確，不需要再補任何 `.dark` 覆寫。`npm test` 會檢查以下四條，違反就失敗。

1. **元件和頁面只用色彩 class**，不用 Tailwind 的編號色（`bg-sky-100`、`text-slate-500`）或 `bg-white`、`text-white`。
2. **元件裡不寫色碼**（`#xxxxxx`、`rgb()`、`style={{ color: ... }}` 裡的色碼都不行）。
3. **`global.css` 的色碼只能出現在變數那一行**（`--name: value;`），規則裡一律寫 `var(--name)`。半透明用 `color-mix(in srgb, var(--name) 30%, transparent)`。
4. **不要再寫 `.dark .bg-*`、`.dark .text-*` 覆寫。** 深色要不一樣，就在 `:root.dark` 給該變數一個深色值。

### 該用哪個 class

| 用途 | class | 舊寫法（不要再用） |
| --- | --- | --- |
| 卡片、面板底色 | `bg-surface` | `bg-white` |
| 淡底區塊 | `bg-surface-soft` | `bg-slate-50` |
| 更明顯的灰底、膠囊 | `bg-surface-muted` | `bg-slate-100`、`bg-gray-100` |
| 分隔線、外框 | `border-line` | `border-slate-200`、`border-gray-100` |
| 主要文字 | `text-ink` | `text-slate-800`、`text-slate-900` |
| 次要文字 | `text-ink-soft` | `text-slate-600`、`text-slate-700` |
| 說明、提示小字 | `text-ink-muted` | `text-slate-400`、`text-slate-500` |
| 深色按鈕上的字 | `text-on-solid` | `text-white` |
| 彩色淡底（標籤、提示框） | `bg-{色}-soft` | `bg-sky-100`、`bg-emerald-50` |
| 彩色外框 | `border-{色}-line` | `border-sky-200` |
| 彩色文字 | `text-{色}-ink` | `text-sky-700` |
| 彩色進度條、圖示、強調外框 | `bg-{色}-solid`、`text-{色}-solid`、`border-{色}-solid` | `bg-sky-500` |
| 彩色實心按鈕（配 `text-on-solid`） | `bg-{色}-strong` | `bg-amber-600` |

`{色}` 只有七種：`sky`、`indigo`、`violet`、`emerald`、`teal`、`rose`、`amber`（藍系用 sky，綠系用 emerald，紅系用 rose，橘黃系用 amber）。

透明度照常加：`bg-surface/90`、`bg-sky-soft/60`。

### 自訂 CSS 該用哪個變數

- 版面：`--page-bg`、`--surface`、`--surface-soft`、`--surface-muted`、`--border`、`--text`、`--text-muted`、`--text-faint`
- 互動：`--accent-ink`（選中、連結字色）、`--accent-line`（外框、底線）、`--accent-hover`、`--focus-ring`
- 答對、答錯：`--good-*`、`--bad-*`，各有 `strong`、`soft`、`tint`、`line`、`ink`
- 課程頁（安靜版面）：`--calm-*`；冠詞與格位：`--g-der`、`--g-die`、`--g-das`、`--g-pl`、`--case-*`
- 陰影、遮罩：`color-mix(in srgb, var(--shadow) 12%, transparent)`
- LangLoop 深色卡（兩種模式都一樣深）：`--night-*`

### 需要新顏色時

1. 先找上面有沒有能用的。
2. 真的沒有：在 `:root` 和 `:root.dark` **各加一行**，名字寫用途（`--streak-ink`），不要寫色名（`--orange-500`）。
3. 要給 Tailwind class 用，再到 `@theme inline` 加一行 `--color-xxx: var(--xxx);`，就能寫 `bg-xxx`、`text-xxx`。
4. 跑 `npm test`，再用淺色、深色各看一次。

## 共用答題回饋模組 `src/lib/answerFeedback.js`

| 匯出 | 用途 |
| --- | --- |
| `answerCue(correct)` | 記錄今日作答（`dailyActivity.recordAnswer`），播放 WebAudio 合成音效（答對兩聲上揚、答錯一聲低音），答錯時在手機輕震。**新題型務必呼叫它**，結算畫面的「今天共作答」和連續天數才會計數（首頁的每日目標是今日複習，只算 /review） |
| `useRevealOnShow(key)` | 回傳 ref；`key` 變成 truthy 時，若元素不在畫面內就平滑捲動到可見 |
| `useAnswerShortcuts({ options, answered, onSelect, onNext, enabled })` | 未作答時 `1`–`9` 選答案；作答後 `Enter`／`→` 下一題。焦點在輸入框時不觸發 |
| `SOUND_STORAGE_KEY` / `isSoundEnabled()` | 音效開關，localStorage key 為 `gw-sound-enabled`（預設開） |

答案按鈕需要加 `data-answer-option`，讓 Enter 在按鈕有焦點時仍能前往下一題。

CSS class（`src/styles/global.css` 檔尾）：
- `fx-correct`（偽元素綠框蓋章 200ms）、`fx-wrong`（4px 短搖頭 200ms）、`fx-enter`（回饋卡上滑 8px，不淡入）、`fx-question`（依方向水平滑入 8px，搭配每題 key）
- `kbd-hint`（鍵盤提示小標，觸控裝置自動隱藏）
- `sound-toggle`、`lesson-skeleton`（載入骨架）

## 長期升級藍圖（2026-10-24 與使用者討論，尚未開工）

目標：從「題庫翻頁」變成「學 → 練 → 用 → 複習」的互動學習旅程。原則上執行時不產生額外費用：全部在前端完成，圖像用自製 SVG 或開源圖示（如 OpenMoji），語音用已產生的 Google TTS 音檔。

- **A. 視覺化文法（最優先；冠詞顏色和格位圖解已完成）**
  - 全站統一的冠詞顏色：der 藍、die 紅、das 綠、複數紫
  - 格位句子圖解：用顏色標出句子角色，動詞用箭頭指向受詞
  - 形容詞字尾變化表做成可點的熱圖
  - 語序做成拖拉的句框（Satzklammer）
  - 雙向介系詞做成 Wo／Wohin 拖放情境圖
- **B. 新題型**：拖拉排序、配對、克漏字即時提示、聽寫（自然人聲）、跟讀（Web Speech 語音辨識，僅 Chrome）
- **C. 圖像化單字**：名詞配圖示；第 7 課 Wohnen 做成房間情境圖，可點各個熱點
- **D. 情境對話**：分支式小劇情（看醫生、找房子），有音檔，選擇回應
- **E. 跨課複習**：統一 SRS 的今日複習佇列、弱點地圖、每輪結算畫面
- **F. 遊戲化**：XP、等級地圖、徽章、連對 combo、限時挑戰
- **G. PWA**：可安裝、離線使用（快取音檔）

建議順序：A1 冠詞顏色 → E 結算與今日複習 → A 圖解 → B → C/D → F/G。

## 進度紀錄

### 2026-12-31 M3 構詞線索第二批：複合名詞（Claude Code；已校對、使用者已抽查、已推送、已部署）
- 位置：worktree `task-confirmation-055dc8`，分支 `claude/strange-mestorf-abb15c`，從 `bf9bbf3` 開始。由三個對話接力做完。
- 畫面：今日複習和第 1 課的「字的組成」多了複合名詞（例如 Geburt ＋ s ＋ Tag），寫出成分在這裡的意思、連接字母、變形，再列同成分的其他名詞。清單 11 個以內全列，超過只列較簡單的 8 個。沿用原樣式，沒有新 CSS，儲存格式沒有改。
- 資料：候選 590 個全部判斷過，接受 479、排除 111。判斷在 `tools/lexicon/morph/nouns.json`（`parts` 短釋義，結尾 `*` 的只在複合詞裡成立、不列進「也常表示」；`forms` 成分變形後的意思，例如 Kranken- 是病人；`hints` 一句提示，例如 Brückentag；`compounds`；`excluded`），規則在 `tools/lexicon/compounds.mjs`，由 `build-families.mjs` 寫進 `site/families.json`（94 KB，壓縮後約 32 KB；原本 30 KB／10 KB）。
- 四選一：同成分的字優先當錯誤選項；`familyIndex` 改成一個字可以屬於多個家族。`WORD_PAIRS` 從 19 組加到 57 組，都是兩個答案都說得通的（同成分的近義詞，以及基本字單用就能指複合字的，例如 Karte／Kreditkarte、Stadt／Stadtzentrum、Maschine／Waschmaschine）。出題速度和原本一樣，每題約 4～6 毫秒。
- 校對：兩位沒參與撰寫的 german-reviewer 各看一半，查證後套用，再交叉複查改過的 86 筆，意見都處理完。沒採用：Vorfahrt、Mittag 改接受（來源不確定／切法要特例）；Schlafmangel 暫留 schlafen（字庫沒有 Schlaf）；Heim／Wohnheim、Gespräch／Vorstellungsgespräch、Gespräch／Bewerbungsgespräch 不加配對（第一組規則已經擋掉，後兩組答案分得清楚）。
- 介面檢查：ux-reviewer 沒有必修。已知限制：320 寬時長的德文字會把中文欄擠到約 3～5 個字；少數字（Studentenwohnheim）沒有同成分的錯誤選項。
- 驗證：`npm test` 496 項、`npx astro build` 203 頁、`check-tags.mjs`、`check-maps.mjs`、`git diff --check` 通過，音檔要補 0 個。今日複習比對 33,352 題，每題都有四個選項、答案只出現一次；和 main 相比 2,378 題不同（316 個字），新配對逐一看過，沒有兩個都說得通的答案。320 深色看過 Krankenhaus、Altenheim、Frühstück、Brückentag、Großmutter 等 8 個字，沒有橫向捲動，測試資料已還原。
- 上線檢查：release-checker 結論是可以上線、沒有必修。沒改的建議：`wordParts.mjs` 遇到沒有 `nouns` 的舊 `families.json` 會出錯；正式站的檔名帶內容雜湊，新程式不會讀到舊檔，日後再改檔案格式時要記得。
- 上線：使用者看過 18 個例子後用選單同意。main 快轉到 `88fb6de` 並推送，GitHub 自動測試通過；主目錄 `npm test` 496 項、建置 203 頁、`check:deploy` 通過後部署 Hosting。正式站 76 個檔案（2 個頁面、全部程式、樣式和字庫資料）和本機建置逐位元相同。在正式站（沒登入）375 淺色看過 Sachbuch、Unterwäsche、Altenheim、Spielfilm、Privatleben、Kartenspiel：拆法、「也常表示」和同成分的選項都正確，沒有橫向捲動，主控台沒有錯誤，測試資料已還原。
- 沒驗證：Safari／iPhone 實機、報讀軟體、登入後的同步（這次沒有改到同步）。
- 另案（字庫，這批沒改）：Adventskalender「倒數聖誕月曆」語序、Geschenkpapier 應為「禮物包裝紙」、Mietwagen 的「租車」像動詞、Handlung 漏「行為」、Rundfunkgebühr 例句的「Bis 2013」。
- 共用筆記（不在 repo，都在 `~/Library/Application Support/Claude/side-session-notes/`）：`local_1a49a192-34b1-4205-ab32-43d82d018177/` 有 `compare.mjs`（在 worktree 根目錄放背景跑）、`compare.log`、`pairs-added.txt`；`local_8eb8307d-ff02-4916-bf47-52d6b78d14d6/nouns-review/` 有校對表和兩份複查。
- 下一步：M4 達標後的句子站（`docs/vocab-memory-plan.md`），開工前先開選單。

### 2026-12-31（續）第 1 課：開頁時每個字庫都換成最新內容（Claude Code；使用者選的；已推送、已部署）
- 位置：worktree `festive-herschel-634819`，從 `5e431ab`（＝main）開始。
- 問題：第 1 課把單字連同釋義存在瀏覽器裡，開頁時只有 Schritte 會重新讀檔。停在課程筆記、A1-B1 Part 1 或程度字庫的人一直看到舊釋義，之前幾次的釋義修正也一樣。
- 改法（`VocabularyTrainer.jsx`）：目前的字庫只要有檔案（或分級字庫載得到）就在開頁時重新讀取，再用原本的方式接回進度。使用者自己匯入的單字沒有檔案，維持原樣。讀不到檔案時照舊用瀏覽器裡的單字，並顯示錯誤訊息和「重新載入字庫」。儲存格式沒有改。
- 順便避免的副作用：讀檔需要一點時間，這段期間選的模式或篩選不會被改回去（以前 Schritte 會）。
- 驗證：`npm test` 491 項（新增 3 項；換回舊程式、故意改壞都會失敗）、`npx astro build` 203 頁、`git diff --check` 通過。瀏覽器 320 深色用舊資料實測課程筆記、A1 程度字庫、A1-B1 Part 1：釋義變新，錯題、收藏、次數、停留位置都在，主控台沒有錯誤，測試資料已還原。
- 沒驗證：登入後的同步沒有實測（合併方式沒有改）；沒有請別的代理複查。
- 上線：使用者用選單同意。main 快轉到 `9b7419e` 並推送，GitHub 自動測試通過；主目錄 `npm test` 491 項、建置 203 頁、`check:deploy` 通過後部署 Hosting。正式站 79 個檔案（3 個頁面、4 個字庫檔、全部程式和資料檔）和本機建置逐位元相同。在正式站（沒登入）放舊的課程筆記再重新整理：釋義變新，錯題、收藏、次數、停留位置都在，主控台沒有錯誤，測試資料已還原。
- 下一步：M3 第二批（複合名詞，約 531 個）使用者選了開新對話做，卡片已放好，等使用者按開始；開工前先開選單選派工。

### 2026-12-31 7 筆字庫釋義（Claude Code；使用者選的；已校對、已推送、已部署）
- 位置：worktree `festive-herschel-634819`，從 `3df7e33`（＝main）開始。由兩個對話接力做完。
- 改了：hören「聽；聽見」、mieten「租用；承租」、sich anhören「聽（節目、演講）；聽起來」、überarbeiten「修改；修訂」、umstellen「改變；調整（習慣）；換位置」、eingehen「回應；寄達、入帳；枯死」、課程筆記的 verbrennen「燙傷；燒傷；燒掉」（例句譯文和完成式說明也和主字庫一致）。課程筆記的 sich anhören、überarbeiten 加了一句補充（sich 的格位、「過勞」是 sich überarbeiten）。
- 跟著改的：`verbs.json`（eingehen 的對應意思；überarbeiten 拿掉第三個值；hören、mieten 不再需要另寫短釋義）、`meaningGroups.mjs`（寄達；租用、承租）。
- 校對：沒參與撰寫的 german-reviewer 全部接受、錯誤 0，它的建議都已套用。套用後的最後版本沒有再請人校對，文字直接用校對的建議。
- 舊進度：已上線的寫法都留在 `legacyKeys`。把上線版三個課本字庫的 2,679 個舊鍵逐一配對，沒有一筆找不到原來的字。
- 驗證：`npm test` 488 項、`npx astro build` 203 頁、`check-tags.mjs`、`check-maps.mjs`、`git diff --check` 通過，音檔要補 0 個。今日複習比對 33,352 題，每題都有四個選項；和 main 相比 54 題不同（21 個字），新配對和這 7 個字的所有配對逐一看過，沒有兩個都說得通的答案；第 1 課三個字庫也沒有缺選項的題目。瀏覽器 320 深色看過第 1 課字典的 5 個字，以及 verbrennen、überarbeiten 的認識卡：沒有橫向捲動，主控台沒有錯誤，測試資料已還原。
- 沒驗證：umstellen、eingehen 沒有看畫面（只檢查資料和選項）；淺色和寬螢幕沒有看。
- 上線：使用者用選單同意。main 快轉到 `2864c48` 並推送，GitHub 自動測試通過；主目錄 `npm test` 488 項、建置 203 頁、`check:deploy` 通過後部署 Hosting。正式站 23 個檔案和本機建置逐位元相同。在正式站（沒登入）模擬課程筆記 5 個字的舊進度：錯題、收藏、次數都接得上新釋義，主控台沒有錯誤，測試資料已還原。
- 核對時發現（原本就有，不是這次造成的）：第 1 課開頁時只有預設的 Schritte 字庫會換成新內容；停在課程筆記、A1-B1 Part 1 或程度字庫的人仍看到存在瀏覽器裡的舊釋義，重選同一個字庫也不會更新，要先換到別的字庫再換回來。今日複習沒有這個問題。使用者選了馬上修，見上一筆。
- 下一步：M3 第二批（複合名詞，約 531 個）使用者選了開新對話做，開工前先開選單選派工。

### 2026-12-30（完成）M3 構詞線索第一批：前綴動詞群（Claude Code；已校對、使用者已抽查、已推送、已部署）
- 位置：worktree `festive-herschel-634819`，分支 `claude/festive-herschel-634819`，從 `1249e6a`（＝main）開始。由兩個對話接力做完。
- 畫面：今日複習和第 1 課的認識卡、作答後說明多一塊預設收合的「字的組成」（例如 auf- ＋ machen，auf- 在這裡：打開，再列同家族的字）。原形動詞的標題是「同家族的字」；程度檢測不顯示。同家族的字優先當四選一的干擾選項。儲存格式沒有改。
- 資料：`tools/lexicon/morph/verbs.json`（前綴的常見意思、每個動詞的判斷、排除名單和理由、原形的短釋義）→ `tools/lexicon/build-families.mjs`（`build-site-data.mjs` 最後也會呼叫）→ `src/data/lexicon/site/families.json`（用 id 當鍵，30 KB，壓縮後約 10 KB）。345 個有前綴的動詞全部判斷過：接受 258、排除 87，共 127 個原形。**字庫新增有前綴的動詞時**，腳本會提醒、`npm test` 會失敗，要在 `verbs.json` 補判斷；判斷寫錯會讓腳本停下。
- 程式：`src/lib/wordParts.mjs`、`review/WordParts.jsx`、`reviewBridge.js`（家族檔跟索引一起載入；載不到照常出題，連線卡住最多等 3 秒，晚到的下一題起會用到）、`confusables.mjs`（同家族排在其他相似字之前）。
- 同場規則：`meaningGroups.mjs` 新增兩份以**德文字**為單位的清單，不影響其他題目。`WORD_PAIRS` 19 組不能同場（ausstellen／abstellen 這類，兩個答案都說得通）；`TELL_APART` 9 組可以同場（上車／下車、發明／發現這類，原本只因為中文共用一個字就被擋）。`tests/confusables.test.mjs` 逐組檢查兩個方向。
- 校對：2 個沒參與撰寫的 german-reviewer（opus／high）各看一半，逐項查過後套用；另一個複查改過的 207 筆，6 項意見全部採用。沒照字面採用的：ab-「照著抄」寫成「照著原樣」、über-「再修過一遍」寫成「從頭再過一遍」（原建議會先講出答案）；weiter- 保留「繼續」，另加「再往下傳給別人」；los-「鬆開」沒加（沒有字用到）；verlegen 解釋「改期」（和例句一致）。
- 介面檢查：ux-reviewer（opus／high）沒有必修，4 項建議都改了：四選一說明的固定按鈕加底色（新的 `.quiz-next`，只在這張卡，不動其他課的共用樣式）、展開後焦點框不再壓到第一行、前綴動詞的家族清單不重複列原形（70 個動詞因此沒有清單）、同一個原形不再出現兩種中文。沒改的小事：認識卡的標題置中而內容靠左、320 寬時中文從詞中間換行、「也常表示」最多列 6 個、報讀軟體沒有實測。
- 驗證：`npm test` 488 項、`npx astro build` 203 頁、`check-tags.mjs`、`check-maps.mjs`、`git diff --check` 通過，音檔要補 0 個。今日複習比對 33,352 題，每題都有四個選項；和 main 相比 648 題不同（107 個字），67 組新配對逐一看過，沒有兩個都說得通的答案。瀏覽器看過今日複習（320 淺深、1280 淺深）和第 1 課（320 淺深、1280 淺深），含 gehen、kommen、stellen、nehmen 家族、sich erfüllen、sich vorbereiten auf、清單為空的字和鍵盤操作：沒有橫向捲動，主控台沒有錯誤，測試資料已清掉。
- 上線檢查：release-checker（opus／high）結論是可以上線、沒有必修，自己重算過上面的數字。4 項建議都改了：家族檔卡住時不再擋住今日複習；第 1 課在家族資料晚到後會重建選項；補上接線的測試（把 12 處逐一改壞，每處都有測試抓到）；「固定要記得的」加上動詞釋義的提醒。沒改的小事：今日複習先等進度轉移才抓家族檔（多一次往返）。
- 共用筆記（不在 repo）：`~/Library/Application Support/Claude/side-session-notes/local_762fcc47-1364-4d30-b45b-97d2a4aee571/` 有複查報告、介面報告和 `compare.mjs`（比對 main、交接前、現在的題目，約 4 分鐘，放背景跑）。
- 使用者抽查（2026-12-30 選單）：45 個前綴、76 個意思照用；抽查 20 個動詞，拿掉 erwarten（推不到「期待」），改完重跑測試和題目比對，數字沒有變。
- 上線：使用者用選單同意。main 快轉到 `7b043d3` 並推送，GitHub 自動測試通過；主目錄 `npm test` 488 項、建置 203 頁、`check:deploy` 通過後部署 Hosting。正式站 17 個檔案和本機建置一致；在正式站（沒登入）看過今日複習的答錯說明、erwarten 不顯示、第 1 課認識卡，沒有主控台錯誤，測試資料已還原。沒驗證：Safari／iPhone 實機、報讀軟體、登入後的同步（這次沒有改到）。
- 下一步：先修下面 7 筆字庫釋義（使用者選的），再問 M3 第二批，也就是兩個成分都在字庫裡的複合名詞（約 531 個）。
- 字庫釋義問題（這一批沒有改字庫）：sich anhören（釋義「聽起來」和例句「聽 Podcast」對不上）、eingehen（「到達」應是信件、款項寄達）、hören（漏了「聽」）、überarbeiten（「使過勞」應是反身的「過勞」）、課程筆記的 verbrennen（「燃燒」應是「燒掉」；卡片下面寫「在『燒掉』這個意思裡」，會和釋義對不上，建議優先改）、umstellen（半形斜線和括號）、mieten（「租入」生硬）；ausstellen 沒列「關掉」；字庫沒有獨立的 halten；abmachen、annehmen、anstellen、ausstellen、bezeichnen 等 6 個字的例句和線索不是同一個意思。

### 2026-12-30（再續）補校對留下的釋義建議（Claude Code；使用者選的；已校對、已推送、已部署）
- 位置：worktree `quizzical-leakey-7eb5f1`，從 `ec440e4`（＝main）開始。
- 主字庫改 18 筆釋義、4 筆例句翻譯，knapp 的詞性改成形容詞；課程筆記和 Schritte 的同一個字一起改。清單和沒改的項目在 `docs/reviews/2026-12-28-quiz-review.md` 第 1 節、`docs/reviews/2026-12-30-lesson1-quiz-review.md`。
- 分工用使用者選的：主對話改，沒有參與的 german-reviewer（opus／high）校對。回報必修 1 項（Autofahrer 的近義詞分組要跟著改字）、建議 8 項、小事 5 項；必修和 8 項建議都已改，小事除了 entlassen 的「解雇」寫法都改了。改完的最後版本沒有再請人校對，文字大多直接用校對的建議。
- 舊進度：改過的鍵都留在 `legacyKeys`，今天稍早才上線的寫法也算；`tests/vocabulary.test.mjs` 逐筆檢查。
- 驗證：`npm test` 473 項、`npx astro build` 203 頁、`check-tags.mjs`、`check-maps.mjs` 通過，音檔要補 0 個。今日複習比對 33,336 題，238 題的選項不同（59 個字），每題仍有四個選項；`index.json` 只有 knapp 的詞性不同。瀏覽器 320 深色看過 knapp 的題目與答案說明，沒有橫向捲動、主控台沒有錯誤，測試資料已清掉。
- 沒驗證：其他改過的字沒有逐一看畫面。
- 上線：main 快轉到 `5f5fdba` 並推送，GitHub 自動測試通過；主目錄 `npm test` 473 項、建置 203 頁、`check:deploy` 通過後部署 Hosting。正式站 3 個頁面、2 個課本字庫、5 個程度檔、索引和主要程式檔與本機建置逐位元相同；上線前存的舊字庫載入後，knapp、handeln、stressig、einstellen 的進度、錯題、收藏都還在，主控台沒有錯誤，測完已還原。
- 下一步（使用者 2026-12-30 選的）：開新對話做 M3 構詞線索（`docs/vocab-memory-plan.md` 第 3 節），開工前先開選單確認派工。

### 2026-12-30（完成）第 1 課四選一：套用釋義、修複查問題、修兩個分頁互相覆蓋（Claude Code；使用者用選單同意；已推送、已部署）
- 位置：worktree `quizzical-leakey-7eb5f1`，分支 `claude/quizzical-leakey-7eb5f1`，從 `e0359ad`（＝main）開始。下一筆在 `blissful-galileo-4a8917` 的全部改動已整份複製過來，**以這裡為準**；那邊是舊的未提交副本。
- 釋義：使用者同意的修改（9 筆錯誤、5 筆露出答案、20 筆建議、8 處說明）已套用，舊進度鍵留在 `legacyKeys`。沒有參與撰寫的 german-reviewer（opus／high）看過 55 筆釋義和全部說明，回報 1 項必修（主字庫的 extravagant 沒跟著改）。照它的意見，把使用者已同意的寫法同步到另一個字庫（extravagant、sich entscheiden für/gegen、Uhr、kein），並加 3 行近義詞分組。這 4 筆同步沒有再請人校對；其餘建議沒改，見 `docs/reviews/2026-12-30-lesson1-quiz-review.md`。
- 複查報告：介面 4 項、上線檢查 5 項，全部查證並修好：
  - 一直按「跳過」不再困在同 4 個新字；先放到後面一次，再跳過就放行，下次輪到時重新認識。
  - 「上一個」從畫面上那個字的位置往回數，不會往前跳；答錯→上一個→跳過，之後仍會重考。
  - 點已選取的「全部」、在待複習換模式再回「全部」，都留在原位置；字庫載好後不會再多退一步。
  - 重考和重練的錯誤計數、待複習清單，以作答之後的結果為準。
- **兩個分頁互相覆蓋（main 上就有的問題，已修）**：兩個分頁開不同字庫，或一邊是舊版網頁，會互相把整份單字清單寫回去，停不下來，可能蓋掉剛做的進度。現在收到別的分頁的清單只更新畫面，不寫回去（`useStoredProgress` 多一個 `show`）；進度先併進 `german-vocabulary-library-v1`，下一次作答才存清單。其他課沒有用到 `show`，行為不變。
- 驗證（最後的程式）：`npm test` 473 項全過；`npx astro build` 203 頁；`check-tags.mjs`、`check-maps.mjs` 通過；音檔要補 0 個。把 15 處關鍵判斷逐一改壞，測試都抓得到。隨機操作模擬 2,000 輪、約 13 萬步，沒有發現問題。今日複習比對 33,336 題，套用前後 64 題不同（10 個字），同步 4 筆前後 9 題不同，每題仍有四個選項。
- 瀏覽器：375 深色走過跳過、上一個、重考、換篩選；兩個分頁分別開 Schritte 和 A1，進度、錯題、收藏都在；舊版分頁開著時，閒置不再寫入；320 和 1280 淺色沒有橫向捲動；今日複習走過程度檢測、認識卡、答對、答錯對照。主控台沒有錯誤，測試資料已清掉。
- 已知限制：在待複習時重新整理會丟掉「全部」的位置（要改儲存格式）；字庫被別的分頁換掉時，標題可能短暫顯示另一個字庫的名稱；選完答案還沒按「會了」就換模式，那一次不記；重練時又答錯的字，換模式後不再重考。部署後還開著的舊分頁要重新整理，才會停止互相覆蓋。
- 沒驗證：真手機、聲音、登入後兩台裝置同步；`npm run test:rules` 沒跑（規則沒改）。
- 上線：拆成 3 個 commit（釋義、四選一、兩個分頁），各自跑過測試；main 快轉到 `c95bfa6` 並推送，GitHub 自動測試通過；主目錄 `npm test` 473 項、建置 203 頁、`check:deploy` 通過後部署 Hosting。正式站 4 個頁面、4 個字庫檔、5 個程度檔和主要程式檔與本機建置逐位元相同；未登入走過認識卡、答對、答錯對照，上線前存的舊字庫載入後，改過釋義的字（quer、extravagant）進度、錯題、收藏都還在，主控台沒有錯誤，測完已還原。
- 下一步（使用者已選）：補校對留下的釋義建議，見上一筆。

### 2026-12-30 第 1 課單字學習：四選一取代字卡（Claude Code；使用者選的；複查與後續見上一筆）
- 位置：worktree `blissful-galileo-4a8917`，分支 `claude/great-merkle-4020e2`，HEAD `e0359ad`（＝main）。全部改動都還沒提交，包含新檔 `src/hooks/useLessonQuiz.js`、`src/lib/lessonQuiz.mjs`、`tests/lesson-page.mjs`、`tests/lesson1-quiz.test.mjs`。
- 使用者用選單決定：四選一取代字卡（左右滑拿掉）；一個代理實作、主對話驗收、三個代理檢查；opus／high。
- 做法：沿用今日複習的 `QuizCard`、`IntroCard`。模式的內部 id 仍是 `learn`；儲存格式沒有改。題目用課本字庫自己的釋義和例句，干擾選項用主字庫，載不到就用本字庫的字。沒練過的字先看認識卡，隔 3 張再考；「其實是猜的」留在待複習並隔 3 題再考；重考不改複習紀錄。重新打開頁面會接續上次的位置。
- 三份報告在 `~/Library/Application Support/Claude/side-session-notes/local_e52c18fd-7080-40e8-a458-a557b7740ee7/`（`lesson1-report-german.md`、`-ux.md`、`-release.md`），主對話已逐項查證。
- 依報告修好的（都有測試）：
  - 選項：`meaningGroups.mjs` 加 19 組近義詞（statt／anstatt、Meldung／Kurzmeldung、gegen／dagegen、Hinflug／Abflug 等）；第 1 課的選項拿掉只有課本才寫的文法註記和句尾標點。
  - 介面：手機的提示訊息改到畫面上方、不擋點擊（原本蓋住選項 4 秒，必修）；看「待複習」或搜尋後回「全部」會回到原位置；待複習清空不再跳重練的訊息；「上一個」回到剛看過的那張；新字第一次考按跳過會晚點再考；換模式再回來，答錯的字仍會重考；認識卡顯示「新字 · 5 / 742」；濾掉給編輯看的說明、空白樣板和重複的意思；「查看現在式變化」有三角形。再按一次目前的篩選不再從頭開始。
  - 程式：載入字庫中不能用數字鍵評分；題目被別台裝置換掉時重新計防誤觸；跨午夜不換畫面上的選項。
- 驗證：`npm test` 458 項全過，`npx astro build` 成功（203 頁）；加義項組前後比對 95,872 題，今日複習只有 76 題不同，都是點名的字或遞補，每題仍有四個選項（這次比對之後 `confusables.mjs` 沒有再改）。瀏覽器走過 375×664 淺色的完整流程（認識卡、會了、猜的、答錯對照、上一個、跳過、結算、重練、待複習清空、重新整理）。
- 查證後決定不改：同一天評分後重新整理，選項可能不同（盒子變了，要改儲存格式才能固定）；小螢幕第一題要捲動才看得到全部選項；星號在左上角、星號的讀屏名稱（全站同一寫法）；片語題的干擾選項太好猜；存檔位置是負數或文字時顯示空清單（正常操作不會發生）。
- 沒驗證：真手機、聲音、登入後兩台裝置同步。

### 2026-12-30 修 4 筆釋義錯誤（Claude Code；使用者選的；已校對、已推送、已部署）
- 新釋義：damit「為了讓；以便；用它；藉此」、können「能夠；會；可以」、locker「放鬆的；鬆動的；寬鬆的」、Mädchen für alles「什麼雜事都做的人；打雜的」。
- 改法：`tools/lexicon/corrections.json`、`schritte-overrides.json`（locker、Mädchen für alles）、`public/vocab/course-notes.json`（können，舊鍵留在 `legacyKeys`），再跑 `apply-tags.mjs`、`build-site-data.mjs` 產生 `lexicon.graded.json`、`site/` 4 個程度檔、`schritte-b1-1-merged.json`。只有這 4 個字變了。
- 校對：一個沒有參與撰寫的 german-reviewer（opus／high）看過，4 筆都通過。四選一的同場選項沒有兩個都說得通的；另有 6 對近義詞目前沒擋（模擬中沒同場過），在 `src/lib/meaningGroups.mjs` 加 3 行預防：`鬆動 鬆散 未固定`、`藉此 藉由 藉助`、`打雜 臨時工 幫手`。比對過加之前與之後，剛好只多擋那 6 對。
- 舊進度：`tests/vocabulary.test.mjs` 的 reworded 清單補了 3 筆舊鍵（können、locker、Mädchen für alles）。damit 只在分級字庫，進度用 id 對，不受釋義影響。
- 驗證：在只含這次改動的暫時 worktree 跑 `npm test` 411 項、建置 203 頁、`npm run audio -- --dry-run` 要補 0 個、`check-tags.mjs` 通過；20,845 題都湊滿四個選項、沒有說得通兩個的；重跑產生器得到相同檔案。
- 沒做：沒有在今日複習裡實際抽到這 4 張卡。校對留下的小建議（locker 補「隨和的」、damit 的詞性標示、graded 檔裡一個不顯示的舊字串）和其餘 11 筆釋義記在 `docs/reviews/2026-12-28-quiz-review.md` 第 1 節。
- 同一個 worktree 裡第 1 課四選一還在做（上層對話），那些檔案不屬於這一筆。
- 上線：使用者用選單同意提交、推送並部署。main 快轉到 `cab686d` 並推送，GitHub 自動測試通過；主目錄 `npm test` 411 項、建置 203 頁、`check:deploy` 通過後部署 Hosting。正式站 `/`、`/review/`、`/lesson1-wort/` 和兩個字庫檔與本機建置逐位元相同，4 個程度檔都有新釋義；第 1 課字典查 locker、Mädchen für alles 顯示正確，主控台沒有錯誤。

### 2026-12-28（上線）單字記憶提升 M0～M2 上線（Claude Code；已推送、已部署）
- 使用者用選單同意「提交、推送並部署」。main 快轉到 `95e26ff` 並推送，GitHub 自動測試通過；主目錄 `npm test` 411 項、建置 203 頁、`check:deploy` 通過、沒有要補的音檔後，用 `npx -y firebase-tools@15.37.0 deploy --only hosting --project german-astro-site --non-interactive` 部署。
- 驗證：正式站 `/`、`/review/`、`/lesson1-wort/`、`/mindmap/` 和本機建置逐位元相同；未登入在正式站走過選程度→認識卡→四選一→選錯對照，主控台沒有錯誤，測完已還原。
- 沒驗證：登入後的同步、真手機、聲音。
- 下一步：4 筆釋義錯誤已改（見上一筆），再開選單決定 M3。

### 2026-12-28 單字記憶提升 M2：檢查與修正（Claude Code；german-reviewer、ux-reviewer、release-checker 三個代理 opus／high 檢查與複查；使用者用選單同意提交、推送、部署，上線結果見上一筆）
- 位置：worktree `blissful-galileo-4a8917`，分支 `claude/great-merkle-4020e2`。三個代理只回報，主對話查證後修正，再請同一批代理複查。
- 必修（2 項）：跨午夜在說明畫面按「下一個」會變成白畫面，跨日改成先進載入畫面再重排當天的佇列。複查時又抓到修正帶進來的一個：在日期較早的裝置上，從心智圖加入、還沒學的字會讓「載入後重排」無限循環、整頁卡死；現在排隊中的字不會被當成「別台做過」，重排也最多一次。
- 題目：第一輪 20,845 題中約 1.1% 有兩個說得通的答案，補了約 105 組近義詞；另拆開 12 組擋得太寬的（入口／出口、因為／所以這類正是要練的）。現在每題都湊滿四個、沒有用到有疑慮的配對。選項會拿掉文法註記（`optionText`），避免從註記猜出答案。
- 操作：選答後 350 毫秒內不收鍵與點擊；重考時選項換位置、答對只有「下一個」；最後幾個新字也會隔 3 張才考（`meetInTime`）；頁首標明新字、再考一次、每週抽考進度；完成頁寫抽考結果；載入中若別台裝置有新進度會重排；每週抽考離線打不開時不算做過、隔天才按會先進入新的一天、不考當天剛評過的字；離線時離開設定頁會說明打不開。
- 驗證：`npm test` 411 項、建置 203 頁；瀏覽器走完一輪德文複習、每週抽考與最長的字（320、375 寬與桌面，深淺色），主控台沒有錯誤；英文複習的佇列行為和改之前完全相同。
- 沒驗證：真手機、聲音、登入後兩台裝置同步、英文今日複習的實際畫面（要受邀帳號）；`npm run test:rules` 沒跑（規則沒有改）。
- 沒處理：15 筆字庫釋義問題（其中 4 筆是錯誤，例如 können 漏「會；可以」）和 10 項介面建議，見 `docs/reviews/2026-12-28-quiz-review.md`。M2 的結果和跟規劃不同的地方見 `docs/vocab-memory-plan.md`。
- 上線後要告訴使用者：複習會變難，「會了」的比例會下降，剛開始到期的字可能變多，這是正常的。

### 2026-12-28 單字記憶提升 M2：四選一、認識卡、同日重考（general-purpose 代理 opus／high 實作，Claude Code 驗收；檢查結果見上一筆）
- 位置：worktree `blissful-galileo-4a8917`，分支 `claude/great-merkle-4020e2`，改動都還在工作區（約 29 個檔）。任務單 `m2-brief.md` 和校對抽樣 `quiz-sample.md`（100 題）在 `~/Library/Application Support/Claude/side-session-notes/local_e52c18fd-7080-40e8-a458-a557b7740ee7/`。
- 今日複習（德文）：看德文選中文；例句、冠詞作答後才出現；選對要按「會了」（KNOW）或「其實是猜的」（UNSURE），選錯當下就寫入並並排對照。新字先看認識卡，隔 3 張再考；答錯隔 3 張重考、最多 2 次。程度檢測維持自評翻卡。英文今日複習不變（`advanceToday` 用選項參數，預設等於原行為）。
- 新檔：`src/lib/confusables.mjs`（選項）、`meaningGroups.mjs`（約 480 組中文近義詞，只用來避免兩個選項都對）、`confusions.mjs`（`gw-confusions-v1`，只存本機）、`lessonRetry.mjs`（第 1 課順序）；`lesson/ChoiceOptions.jsx`（從 `ChoiceCard` 抽出，兩邊共用）、`review/QuizCard.jsx`、`review/IntroCard.jsx`。
- 第 1 課：答錯隔 3 題重考、結算頁「重練這幾個字」、分級字庫組內打散（字典模式不變）、換模式留在同一字、打成別的字會指出。重考與重練不寫進 `gw-review-v1`，也不清待複習標記。
- 認識卡不另占佇列位置：同一筆往後移並加 `met` 標記，所以一個新字在所有計數裡只算一個。`gw-review-v1` 的 8 欄格式沒變。
- 驗證：主對話重跑 `npm test` 389 項、建置 203 頁，確認 `english-review`、`ui-fixes` 測試、`savedReview.mjs`、`progressStorage.ts`、`firestore.rules`、`src/data`、`public` 都沒有改動，舊測試沒有刪斷言。代理在瀏覽器看過今日複習（375 與桌面、深淺色）和第 1 課（375）。主對話**沒有**親自看過 M2 的畫面。模擬每天實際點過的卡平均 18、最多 23 張。
- 沒驗證：英文今日複習的實際畫面（要受邀帳號）、真手機、聲音、兩台裝置同步、第 1 課桌面寬度。`meaningGroups.mjs` 是代理自己整理的，沒有人校對。
- 已知限制：少數功能詞用相近詞性當選項（dieser 配 wieder）；89 句例句找不到目標字，不標示；`npm test` 變成約 9 秒。
- 下一步：german-reviewer 看 100 題有沒有兩個選項都說得通（要加擋的補進 `meaningGroups.mjs`）、ux-reviewer 看畫面、release-checker 上線檢查，三個並行、只回報，用 opus／high（使用者已選）→ 修正 → 開選單問使用者要不要 commit、推送、部署（M0～M2 一起上線）。上線說明要提到複習會變難、「會了」的比例會下降。

### 2026-12-28 單字記憶提升：M0、M1 併回主線，M2 實作中（Claude Code；合併已 commit 在分支 `claude/great-merkle-4020e2`，未 push、未部署）
- 起因：使用者問「協助記憶的部分做了嗎」。M0、M1 在 12-24 做完，但只留在 `claude/serene-ardinghelli-fdfe0a`，主線的待辦沒有這一項，所以漏掉了。使用者用選單決定：接回後繼續做 M2，兩段一起上線。
- 合併（`dc20baa`，主線 `8e9edcd` ＋ `774dbab`）：6 個檔案衝突。`ReviewApp.jsx` 用拆檔後的版本，接上主線的 `CardShell`、`RatingButtons`、`useRatingKeys`、`LanguageSwitch`；`review/WordCard.jsx` 用 `nounGender`，只有複數的名詞維持複數色。
- 英文今日複習也受 M1 影響：間隔規則共用，所以「有點印象降一盒、常忘字間隔減半」一起生效；每日新字上限只有德文有。
- 驗證：`npm test` 347 項、建置 203 頁；本機瀏覽器（375px、深色、假資料）走完一輪德文複習：「忘過 4 次」標示、`die Eltern` 複數色、常忘字按「會了」只隔 2 天、短日 8 個字就完成、統計有寫入、主控台沒有錯誤。
- 沒驗證：英文今日複習的畫面（只跑了測試）、登入後的兩台裝置。
- 分工（使用者選的）：合併由主對話做；M2 派一個 general-purpose 代理（opus、high）；之後 german-reviewer、ux-reviewer、release-checker 檢查。

### 2026-12-28（上線）LangLoop 語音上線（Claude Code；兩邊都已推送、已部署）
- 使用者用選單同意「commit、推送並部署」。
- LangLoop：main 快轉到 `4c55889` 並推送；推送**不會**自動上線，在 LangLoop 主目錄用 `npx vercel deploy --prod --yes` 部署。線上 `/api/site/speak` 沒有有效權限回 401，跨網域只開放德語網站，舊接口照常。
- 網站：main 快轉到 `e700060` 並推送，GitHub 測試通過；主目錄 315 項測試、建置 203 頁、`check:deploy` 通過，00:54 只部署 `hosting`（規則沒動）。
- 正式站：9 個網址都回 200、和建置檔逐字相同，`_astro` 67 個檔案也相同；`voice.mjs`、`voice2.mjs` 對正式站全過（帳號和 LangLoop 是模擬的）；沒登入時德文複習照常播錄音。
- 沒驗證：使用者真帳號點一次真的 LangLoop 發音、iPhone 實機、接近 1200 字元要幾秒。
- 下一步：使用者用自己的帳號在 iPhone 試聽英文今日複習；之後 E4 練習題（先補規格）。

### 2026-12-28 LangLoop 語音：上線前待修 7 項全部修好（Claude Code；已上線，見上一筆）
- 接續下一筆，七項都在網站這邊改；LangLoop 程式沒有再動，只重測。
  1. 錄音清單載入失敗（斷線、非 200、HTML、沒有 `files`）會 reject 且不快取；`recordingOrClip` 這時不問 LangLoop，改用裝置語音並重抓清單，抓到後恢復錄音。沒有 `clipFor` 的德文頁也會重抓。
  2. 查字卡自己用 `useGermanSpeech`，提示放在 `<dialog>` 裡（`calm-hint`，`.listen-word-speech` 預留一行，字卡不會跳動）；寫作頁的「唸正確版」用 `speech-toast`。聽力頁只有查字卡會發音。
  3. `useGermanSpeech` 回傳 `stop`；`BottomSheet` 多一個 `onClose`（按鈕、Esc、點外面都算）。關字卡、換字、開字卡、重新批改都會停。
  4. `SPEAK_TIMEOUT_MS` 改 60 秒（LangLoop 在 Vercel 的函式上限是 300 秒）。
  5. 保留 2000 段，約 100 MB。
  6. 新增 `tests/mount.mjs`（不用瀏覽器就能跑一個 hook 或元件，`.jsx` 用 vite 內建工具轉換）和 `tests/voice-pages.test.mjs`；其餘補在 `voice-clips`、`langloop-access`。
  7. 空的或不是 `audio/` 的回應當成失敗、不存；裝置上存到空檔會重抓取代。
- Opus 代理獨立檢查（沒有必修），它抓到的兩個應修也修了：沒有內建語音的瀏覽器會一直停在「正在產生發音…」（`speakSynth` 改成先 `stop()`）；寫作頁按「用說的」會先停掉發音，免得被錄進去。它指出的測試缺口也補了。
- 驗證：網站 `npm test` 315 項、建置 203 頁；LangLoop 36 項、lint、tsc、`route.mts`；把 21 處修正和接線逐一改壞，測試都會失敗。無頭 Chrome 的 `voice.mjs` 和新的 `voice2.mjs`（清單失敗、字卡、寫作頁、聽力頁、壞回應、深色、桌面）全過。
- 沒驗證：真帳號、線上 LangLoop、iPhone 實機、接近 1200 字元要幾秒。
- 測試腳本已搬到共用筆記夾 `~/Library/Application Support/Claude/side-session-notes/local_f071c66e-31ae-4165-a079-6de18d231512/voice-tests/`：先 `npm run build`、`npx astro preview --port 4330`，再到 `browser/` 跑 `BASE=http://localhost:4330 node voice.mjs`、`node voice2.mjs`。
- 還留著的小事：斷線或 LangLoop 剛失敗的一分鐘內，沒聽過的文字要先查快取，iPhone 可能要點兩次（推論，沒在實機試）；320px 寬時「請再點一次」折成兩行，字卡會上移 24px；字卡唸「冠詞＋名詞」，所以「Bau」有錄音但「der Bau」仍會付費；`TAP_AGAIN` 不會自己消失且寫死 Safari；在寫作頁登出時音檔留到下次開首頁；超過 1200 字元仍是裝置語音；德文頁剛打開、清單沒載入就點喇叭會先用機械音（使用者沒選要做）。
- worktree `task-confirmation-055dc8` 有一行未提交的本檔改動，合併時留意。

### 2026-12-27 沒有錄音的地方改用 LangLoop 的聲音（Claude Code；待修項目已修，見上一筆）
- 使用者用選單決定：沒錄音的改用 LangLoop（英文複習卡、聽力與寫作的查字卡、「唸正確版」），德文預錄音不動；主對話實作、Opus 代理檢查、投入 high。
- **費用例外（使用者同意）**：第一次點一段文字由 LangLoop 呼叫 OpenAI 產生，估計約 0.1 美分，之後存在裝置上重播不收費；只限受邀帳號。
- 位置：網站在 worktree `adoring-kapitsa-9a2140`；LangLoop 在 `~/Codex/LangLoop/.claude/worktrees/site-speak`（分支 `claude/site-speak`，從 main `c1730f6` 開出）。
- LangLoop：新 `POST /api/site/speak`、`lib/speakRequest.ts`、`createCardSpeech()`，和 `/api/words/speak` 同聲音、同上限，不用新 migration。
- 網站：`voiceClips.mjs`（Cache Storage `gw-langloop-voice-v1`）、`langloopVoice.js`、`speakText()`；`resolveAudio` 可回 Promise，點擊當下先播 10ms 靜音解鎖 iPhone；登出清掉音檔。
- 驗證：iOS 17 模擬器 Safari 等 12 秒仍能播（沒解鎖的對照組被拒）；LangLoop build 通過；產生時間實測 2.1 秒（句子）、3.7 秒（258 字元）。

### 2026-12-27（上線）英文區 E1～E3 上線（Claude Code；已推送、已部署）
- 使用者用選單同意「直接上線」：合併並推送、更新資料庫規則、部署網站、到正式站確認。main 快轉到 `145b665` 並 push，GitHub 測試通過。
- 主目錄 `npm test` 285 項全過、建置 203 頁、`check:deploy` 通過、`dist` 沒有範例資料。
- 順序：00:48 部署 `firestore:rules`，等 10 分鐘，00:59 部署 `hosting`（都用 `npx -y firebase-tools@15.37.0 … --project german-astro-site --non-interactive`）。
- 正式站（沒登入）：`/`、`/en/`、`/en/review/`、`/review/` 等 8 頁都回 200，前述 4 頁和建置檔逐字相同；看不到「德文｜英文」，`/en/` 顯示受邀說明，主控台無錯誤。
- 主目錄原本未追蹤的 `docs/英文區規劃書.md`（最初版）移到共用筆記夾 `side-session-notes/local_d6d91647-…/英文區規劃書-主目錄最初版.md`，內容都已在正式版裡。
- 沒驗證：使用者真帳號的英文收藏與兩台裝置同步、iPhone、Safari、英文語音。
- 下一步：使用者登入試用 → E4 練習題（先補規格）。

### 2026-12-27 英文區 E3：英文進度跟著帳號同步（Claude Code；已上線，見上一筆）
- 位置：worktree `task-confirmation-055dc8`，分支 `claude/english-section-31c8a5`（E1、E2、E3 三個 commit，都在 main `6fc3cef` 之後，可以快轉）。
- 做了：`PROGRESS_KEYS` 加 `englishReview`（`gw-en-review-v1`），`firestore.rules` 的 `progressDocs()` 一起加；格式和合併規則與德文 `review` 相同，兩份永不互相合併；換帳號沿用德文的先問再合併；別台裝置做過的卡同步回來後，做題中的排題會跟上；`sample-` 假卡不上傳。
- 順便修的同步問題（德文也受益）：沒有紀錄時不再寫出空文件（會把雲端的 `lesson1Stats` 寫成 null）；兩台同時用時，一台上傳後不再蓋掉另一台的「有更新」通知。
- 獨立檢查（一個代理）：可以上線，沒有找到會弄丟德文或英文紀錄的路徑；8 個德文頁面和 main 的畫面逐像素相同。它的兩個同步建議已修並重測。
- 驗證：`npm test` 285 項、規則模擬器 10 項、worktree 建置通過；兩台模擬裝置加假的 Firestore 跑真正的同步程式，德文的雲端文件和本機紀錄逐字不變。腳本在共用筆記夾 `side-session-notes/local_829b16d4-…/英文區-瀏覽器檢查腳本/`。
- 規則測試在這台電腦的跑法：設 `JAVA_HOME=/opt/homebrew/opt/openjdk`，用 `npx -y firebase-tools@15.37.0 emulators:exec …`；`node_modules` 缺 `@firebase/rules-unit-testing`，要另外裝。
- **授權**：使用者 2026-12-26 被問「可以接著做 E3 嗎？…推送、改資料庫規則、部署，到時再一項一項問你」，回答「一次帮我做到完，不要再问我。」所以 E3 的合併、推送、規則、部署不用再問。E4 不在那個問題裡。
- 上線步驟（已全部完成，見上一筆）：
  1. 主目錄有一份未追蹤的 `docs/英文區規劃書.md`，會擋住合併。它是最初版，內容已全部包含在分支的版本裡。先移到別處留著，不要刪。
  2. 主目錄 `git merge --ff-only claude/english-section-31c8a5` → `npm test` → `npm run build` → `npm run check:deploy` → `git push`。
  3. **先部署規則**（`deploy --only firestore:rules`），等約 10 分鐘傳開，**再部署網頁**（`deploy --only hosting`）。順序反了，全部使用者的同步都會出錯。指令照下面 M3 上線那筆。
  4. 正式站確認 `/`、`/en/`、`/en/review/`、`/review/`；沒登入時看不到「德文｜英文」。請使用者用自己的帳號登入看英文收藏和同步。
- 沒驗證：真帳號、真的 Firestore、iPhone、Safari、英文語音。自動測試沒涵蓋 `UserAccount.jsx` 的上傳段和做題頁，只有上面的腳本會測到。

### 2026-12-26 英文區 E2：讀自己的收藏、類型篩選、離線備份、只給受邀帳號看（Claude Code；已 commit，未推送、未部署）
- 位置：worktree `task-confirmation-055dc8`，分支 `claude/english-section-31c8a5`。做法和決定在 `docs/英文區規劃書.md` 第 8 節 E2。
- 做了：英文卡片改讀 LangLoop 生字本（`GET /api/words` 裡 `language` 是 `en` 的）；全部／單字／片語／俚語篩選；離線備份；沒登入、沒受邀、連不上、沒有收藏各有說明；範例資料已刪。
- 使用者決定：**英文區只有受邀帳號登入後才看得到**，切換鈕預設隱藏（`siteLanguage.mjs` 的 `ENGLISH_KEY`、`global.css` 的 `data-english`）。真正的權限檢查在 LangLoop 伺服器。
- 德文這邊動到的：`LangLoopCard`（順便更新英文備份）、`LangLoopGate`（登入程式抽成 `useGoogleSignIn`，畫面不變）、`listSavedWords`（20 秒逾時、權杖過期會換一次、回傳不是清單就算錯誤）、`TodayCard`（按鈕可以是動作，德文沒用到）。
- 獨立檢查（一個代理）找到並已修：德文首頁登出後，晚到的回答讓英文入口又出現（`useLangLoopAccess` 原本就不擋過期回答，聽力和寫作頁也一起修了）；還沒評分就切走再回來會換卡；選類型時張數容易誤會；補了 6 項測試，11 種故意改壞都抓得到。
- 驗證：`npm test` 280 項全過、worktree 建置通過、`dist` 沒有範例資料。用無頭 Chrome 模擬帳號和 LangLoop 回應，走過各種狀態、篩選做題、途中名單更新、刪除、離線、登出、別人的帳號；320 到 1440 寬沒有橫向溢出，含登入後的頁首；375 深淺色、1280 深淺色看過畫面。
- 沒驗證：使用者真的帳號和真的收藏、iPhone、Safari、實際英文語音。完全沒網路時網頁打不開（沒有 service worker）。
- 下一步：使用者看畫面 → E3（先解決同一台裝置換帳號時英文紀錄算誰的；英文進度同步、`PROGRESS_KEYS` 與 `firestore.rules` 一起改、先部署規則再部署網頁）。

### 2026-12-26 英文區 E1：語言切換與英文今日複習（Claude Code；已 commit，未推送、未部署）
- 規劃書：`docs/英文區規劃書.md`（第 6 節里程碑，第 8 節是 E1 的決定與給 E2 的提醒）。位置：worktree `task-confirmation-055dc8`，分支 `claude/english-section-31c8a5`。
- 做了：`/en/`（英文首頁）、`/en/review/`（做題）、「德文｜英文」切換鈕（兩邊首頁與做完一輪的畫面）、記住上次語言、16 張範例卡片。共用部分從德文頁抽出：`HomeHeader.astro`、`TodayCard.jsx`、`review/ReviewParts.jsx`；德文頁只多了切換鈕。
- 英文紀錄放在 `gw-en-review-v1`、`gw-en-review-today-v1`，還沒同步（E3）。英文作答不記每日活動，所以**不要在英文頁用 `answerCue`**，改用 `playAnswerSound`。
- 範例資料只在開發伺服器出現，正式建置看到的是「還沒有英文收藏」。
- 檢查：獨立代理（opus／xhigh）沒有必修問題，5 條建議已處理（剩重看的卡時首頁不再說完成、分頁重新顯示時重排、上一頁回來更新數字、超長來源標題換行、本筆紀錄）。這些修正沒有再給代理看。
- 驗證：`npm test` 264 項全過、worktree 建置 203 頁、`dist` 沒有範例資料。瀏覽器走完整輪、重新整理、切換與上一頁；320 到 1280 共 8 種寬度沒有橫向溢出；375 深淺色、1280 淺色看過畫面。
- 沒驗證：iPhone、Safari、實際英文語音、登入後的頁首寬度。留著沒改：發音失敗的提示不會自己消失（第 2～9 課也是）。
- 使用者看過畫面同意，並決定範圍：先單字卡做到上線，之後再加練習題（E4）。下一步：E2 接 LangLoop 真資料。

### 2026-12-25（上線）主題心智圖 M3 上線：16 個主題 187 張圖（Claude Code；已推送、已部署）
- 使用者用選單同意「合併並產音檔」，再同意「commit、push 並部署」。主目錄 `git merge --ff-only claude/nostalgic-newton-e893de`（`f11db64` 心智圖、`2bf1633` 字庫、`ba84c87` 文件）。
- 音檔：在主目錄跑 `npm run audio`，新產 21 段、0 失敗，移除 8 段不再使用的舊音檔，commit `2edd6a5`。
- 驗證（主目錄）：`npm test` 246 項全過（`audio-coverage` 已通過）、建置 201 頁、`npm run check:deploy` 通過。
- 上線：main push 到 `2edd6a5`，用 `npx -y firebase-tools@15.37.0 deploy --only hosting --project german-astro-site` 部署。正式站的 `/mindmap/`、`/mindmap/uhrzeit/`、`/mindmap/geschaeftsleben/` 和一段新音檔都回 200。
- 沒驗證：沒有實際播放新音檔聽過；真實手機、登入後同步。
- 沒動：主目錄未追蹤的 `docs/hallmark-audit/`（不是這次的東西）。worktree `task-confirmation-055dc8` 已全部合併，可以清掉。

### 2026-12-25（再續）M3 收尾：6 筆再複核、第 1 課例句同步、版面重掃、使用者抽查通過（Claude Code；已 commit 在分支上，未 push、未合併、未部署、音檔未產生）
- 接手時重跑確認和上一筆一致：`check-maps` 通過、`npm test` 245／246（只有 `audio-coverage` 失敗）、建置 201 頁。
- 文件：`docs/reviews/2026-12-25-mindmap-m3-lexicon.md` 的「錯誤」一節已標為已處理，並列出最終寫法和原建議不同的 9 筆（willkommen、halb、gleich、verbrennen、frieren、das-blatt、das-viertel、die-herkunft、das-virus）。
- 複核：第三位 german-reviewer（opus／xhigh）看上一筆沒人複核的 6 筆，德文和中譯都沒有錯。照意見再改兩處：halb 釋義改「一半的；……點前半小時（報時）」（括號放後面）、verbrennen 完成式註記改「ist verbrannt（燒毀；燒焦）」（不是被動，不寫「被」）。這兩處是校對給的原文，沒有再給別人看。沒採用：frieren 例句中譯可改「我的耳朵馬上就會覺得冷」、das-papier 例句可改成 ein Blatt Papier、gleich 可能該標 A1。
- 使用者用選單決定：(1) 音檔「合併後在主目錄跑」；(2) 第 1 課舊字庫「只改例句」。已做：`schritte-overrides.json` 給 `b1_1_l07_hidden_007`（umweltfreundlich）換例句並補中譯、給 `b1_1_l05_w005`（der Bau）換成「Der Bau der neuen Schule dauert zwei Jahre.」；`course-notes.json` 的 laden 例句改「Kann ich hier kurz mein Handy laden?」。釋義都沒動，merged 只有這兩筆的例句欄變動，進度鍵不變。das Tor 沒動（釋義仍是「球門；大門」，例句是進球）。
- 驗證：重跑 `apply-tags.mjs`、`build-site-data.mjs`、`check-tags.mjs`、`check-maps.mjs` 都通過；`npm test` 245／246（同上）；`npm run audio -- --dry-run`：要新產 21 段（995 字元）、移除 8 段舊音檔；worktree 建置 201 頁。版面：本機開發伺服器上 187 張圖各量 375、768、1180、1280px（共 748 次，量節點溢出、互相重疊、德文被切），結果見本筆最後一行。
- 沒驗證：音檔出聲、真實手機、登入同步；版面只靠量測，這次沒有逐張目視。預覽視窗在背景時計時器會被放慢，量測要用不靠計時器的寫法。
- **使用者抽查：全部通過**（用選單回覆；清單是每個新主題 3 張圖加 33 張改過的卡片）。
- 使用者用選單同意分三個 commit（不 push）：`f11db64` 心智圖、`2bf1633` 字庫與第 1 課例句、再一個是文件（這筆紀錄所在的 commit）。都在分支 `claude/nostalgic-newton-e893de`，還沒合併。
- 下一步：問過再合併到 main → 主目錄 `npm run audio` → 上線檢查 → 問過再部署。
- 版面重掃結果：748 次量測（共 17,364 個節點）沒有橫向溢出、節點超出畫面、節點重疊或德文被切。375、768px 是清單版面，1180、1280px 是放射圖；有直向捲軸時實際寬度少 15px（375 實際 360）。抽查清單在 `docs/reviews/2026-12-25-mindmap-m3-spotcheck.md`。

### 2026-12-25（續）M3 校對的 33 條字庫錯誤已修正並複核（Claude Code；未提交、未部署、音檔未產生；因 context 用完在此交接）
- 使用者用選單選了「只改 33 條錯誤」和「字庫改完再抽查」。其餘 334 條留在 `docs/reviews/2026-12-25-mindmap-m3-lexicon.md`，沒動。**那份清單還沒標出哪 33 條已處理**（就是 severity＝錯誤的那一節），接手的人請補一句。
- 改了：`tools/lexicon/corrections.json`（meaning 16、example 25、plural 3、verb 4），重跑 `apply-tags.mjs`、`build-site-data.mjs`，site 剛好 33 個詞條變動。`schritte-overrides.json` 給 `b1_1_l05_w045`（sich verändern）、`b1_1_l07_w011`（erfordern）放了完整 practice，修正六人稱變化。`a1-b1-part1.json` 改 der Sport「(無複數)」、der Streit「die Streite（少用）」。第 1 課沒有改任何釋義，合併字庫 742 筆的進度鍵全部不變（比對過）。
- 圖跟著改：das-virus 從 `media.mjs` 的資安組拿掉（例句改成疾病義，只留 health）；das-blatt 從 `school.mjs` 的 schulsachen 拿掉（例句改成樹葉）。
- 複核：另一個 german-reviewer（opus／xhigh）看過 33 筆，27 筆沒問題，6 筆的意見已套用（willkommen、halb、gleich、verbrennen 的釋義，frieren 的完成式註記，das-blatt 改用拿掉的做法）。**這 6 筆套用後沒有再給第二人看。**
- 驗證：`check-maps` 通過；`npm test` 245／246，唯一失敗是 `audio-coverage`（預期）：試算要新產 21 段、移除 7 段舊音檔（數字是複核修正前算的，只改了釋義所以應該不變，請重跑 `npm run audio -- --dry-run` 確認）。套用 6 筆後沒有重新建置、沒有重掃版面。
- 還沒做、要問使用者：(1) 產生音檔（用使用者的 Google TTS 金鑰；沒有金鑰不要在 worktree 跑正式指令，它會先刪舊音檔）；(2) 第 1 課舊字庫要不要同步這幾筆——merged 的 umweltfreundlich（`b1_1_l07_hidden_007`）仍是不成立的句子且沒有中譯、course-notes 的 laden 仍是「Ich lade den Akku auf.」、merged 的 der Bau／das Tor 釋義和例句對不上；改釋義就要加 `legacyKeys` 並把字加進 `tests/vocabulary.test.mjs` 的 reworded 清單；(3) 使用者抽查 141 張新圖和這 33 張卡；(4) commit（圖、字庫分開）、合併、上線。
- 沒動：第 3 課 `src/data/irregular-verbs.ts` 的 frieren 仍只寫 hat gefroren；`lexicon.draft.json`、舊 Schritte 字庫的 `practice.present` 仍有錯拼（網站不讀）。

### 2026-12-25 主題心智圖 M3：其餘 11 個主題 141 張圖，已校對並套用（Claude Code 調度；未提交、未部署，等使用者抽查）
- 位置：worktree `.claude/worktrees/task-confirmation-055dc8`（分支 `claude/nostalgic-newton-e893de`）。新增 `src/data/mindmaps/` 下 11 個檔（city、people、health、school、work、leisure、media、nature、time、feel、society），改了 `daily.mjs` 一個標題的大小寫，新增兩份 `docs/reviews/2026-12-25-mindmap-m3*.md`。都還沒 commit。
- 做法（使用者用選單選的：撰寫 opus／high、校對 opus／xhigh）：11 個 content-writer 各寫一個主題 → 11 個 german-reviewer 校對，每個主題再由另一個 german-reviewer 逐條複核補漏 → 11 個代理各改自己的檔，另一個 german-reviewer 對照原檔驗收，有問題再修一輪 → 跨主題的搬字、重疊、標題大小寫由總指揮處理。
- 結果：全站 187 張圖。圖面修正套用 277 處、沒套用 17 條、複核駁回 18 條，逐條紀錄在 `docs/reviews/2026-12-25-mindmap-m3.md`。11 個主題的可推送字收錄率都在 97% 以上。
- 沒做：校對另外提出 367 條字庫問題（錯誤 33、建議 240、提醒 94，涉及 433 個詞條），**字庫完全沒動**，清單在 `docs/reviews/2026-12-25-mindmap-m3-lexicon.md`。所以抽查時會看到卡片例句和圖的場景對不上的字（dünn 講紙、das Blatt 講白紙、die Schlange 講排隊），以及幾個詞形錯誤（sich verändern、erfordern 的現在式，frieren 的完成式，der Sport 的複數）。das-virus 目前同時在 health 和 media 的圖，要和字庫一起決定留哪邊。
- 驗證：`check-maps` 通過，`npm test` 246 項全過，worktree 建置 201 頁（沒有 `.env`，不能拿來部署）。本機開發伺服器上 187 張圖各量 375、768、1180、1280px，共 748 次，沒有溢出、重疊或文字被切；目視看過 Zahlen、Krank sein。
- 沒驗證：真實手機、音檔實際出聲、登入後同步、母語者複核；觸控平板的清單模式只靠寬度量測。校對代理註明德文判斷多數憑語感，少數查過 Duden、DWDS。
- 工具注意：`check-maps.mjs --missing <topic>` 的輸出接管線會被截斷（結尾的 `process.exit`），要導到檔案再讀。README 寫整張 12–40 個字含 center，檢查程式實際不算 center。兩個都還沒修。
- 下一步：使用者抽查（建議每個主題看 2–3 張，加上報告裡標 ※ 的地方）→ 決定字庫問題的處理範圍 → 在主目錄 `npm test`、`npm run build`、`npm run check:deploy` 後才上線。只引用現有詞條，圖本身不需要新音檔。

### 2026-12-24 購物、交通旅行心智圖抽查通過並上線（Claude Code；已推送、已部署）
- 抽查：使用者逐張看過 Nahverkehr、Flughafen、Kleidung、Preisvergleich，其餘 16 張看過和同意版本不同的 6 處，全部通過。
- 抽查時改了 1 個字：der Passagier「（飛機、船的）乘客」→「乘客（飛機、船的）」（`a650583`）。46 張圖都掃過，只有這個字在節點上看不到重點。
- 上線：main 快轉到 `a650583` 並 push。主目錄 `npm test` 246 項全過、建置 60 頁、`check:deploy` 通過後，用 `npx -y firebase-tools@15.37.0 deploy --only hosting --project german-astro-site --non-interactive` 部署（從 worktree 執行時加 `--config <主目錄>/firebase.json`）。
- 驗證：正式站 61 個 HTML、60 個程式與樣式檔、第 1 課字庫、音檔清單和 8 段新音檔都和建置逐一相同，舊網址都還在，GitHub Actions 通過。瀏覽器看過清單（46 張）、搜尋、Nahverkehr 和 Geld 的卡片（1280、375px）、舊圖 Frühstück、第 1 課、今日複習的起始畫面，主控台沒有錯誤。
- 正式站現在是 5 個主題 46 張圖。一般 `npm run build` 建出來的就是正式內容，不用再排除草稿。
- 沒驗證：真實手機、音檔實際出聲、登入後的同步、母語者複核。
- 沒做：字庫 43 筆「可以更好」，使用者選擇先不改。

### 2026-12-24 單字記憶提升：M0 拆檔、M1 排程規則（Claude Code；已 commit 在分支 `claude/serene-ardinghelli-fdfe0a`，未 push、未部署）

依 `docs/vocab-memory-plan.md` 做完 M0 與 M1，實作結果、模擬數字、和規劃書不同的六處都寫在該檔的「M0、M1 實作結果」。

- 做了什麼：
  - M0：`ReviewApp.jsx` 拆出 `src/components/review/`（`ReviewParts.jsx`、`WordCard.jsx`、`ReviewSettings.jsx`），行為不變。
  - M1（`reviewStore.mjs`、`reviewQueue.mjs`）：有點印象降一盒；常忘字間隔減半（`isHard`）與「忘過 N 次」標示（`isLeech`）；每日新字上限（設定頁可改，預設 5）；湊不滿目標的短日提早完成（`shortDayGoal`、`planToday`、`dayDone.goal`）；「再做 5 個」先清到期字；心智圖加入的字算新字（`isWaiting`）；低級回顧字從盒 3 起算（每週抽考仍是盒 5）；第 1 課聽寫與詞性題對錯都不動複習紀錄、用提示答對不升級、差一點的錯記有點印象、同一天重複答錯只算一次；字卡要先翻面才能記「記住了」。
  - 新增只存本機的統計 `gw-review-stats-v1`（`src/lib/reviewStats.mjs`），不同步。
  - 每字 8 欄的儲存格式沒有變，不需要遷移；`settings` 多了 `newPerDay` 和 `dayDone.goal`，舊版程式讀到會保留或忽略。
- 驗證了什麼：`npm test` 270 個通過；`npx astro build` 41 頁；180 天模擬（`tests/review-simulation.test.mjs`，含每週抽考、三個時區）；四個面向的獨立審查加查證，22 項中成立的都已修正或寫進規劃書的已知限制；release-checker 上線檢查（沒有擋上線的問題，文件不符處已改）；ux-reviewer 介面檢查（手機 375 與桌面、深淺色，指定的 7 項都通過；回報的首頁字數多報、心智圖加字後沒有說明、設定改了當天不生效，已改文字並在瀏覽器確認）。
- 還沒做：push 與併回主線；部署（要在主目錄用 `.env` 建置並跑 `npm run check:deploy`）；兩台裝置登入實測；「忘過 N 次」標示與同一天重複答錯只算一次，審查後的版本只有測試、沒有在瀏覽器看過；首頁到期數排除字池外 429 筆；常忘字門檻等使用者匯出備份後校正。介面檢查另外看到三個原本就有的小問題（複習頁 Enter／→ 沒作用、動詞卡多一個「-」標籤、手機選程度頁最後一行只剩「改。」），沒有處理。
- 注意：併入 `claude/mindmap-shop-travel` 時 `ReviewApp.jsx` 會衝突兩處（那邊改了 genderKey → nounGender，這邊已拆檔）：兩處都保留這邊的版本，再到 `review/WordCard.jsx` 匯入 `nounGender`，把 `genderKey(article)` 改成 `nounGender({ article, word, plural })`；漏做不會報錯，但複數名詞的顏色修正會消失。改複習流程時，「開頁面要補幾個字、今天算不算完成」一律走 `planToday`，不要在元件裡另外算。
- 下一步：問過使用者再 push、併回、部署；之後是 M2（先回想再驗證、全部四選一）。

### 2026-12-24 單字記憶提升：規劃書草案（Claude Code；只有規劃，沒有改程式，未 commit）
- 起因：使用者說很難記住德文字義（隔幾天就忘、看到字沒印象、相似字混淆、進句子就不懂，四種都有）。
- 規劃書在 `docs/vocab-memory-plan.md`：原因與程式證據、M0–M6 里程碑、派工、風險、不做的事。做法是 4 個代理盤點、3 個代理提方案、1 個代理逐項挑錯，再由主工作階段整合。
- 驗證了什麼：挑錯代理逐一對過各方案引用的行號與數字；主工作階段另外抽查了 `ReviewApp.jsx` 的 `WordCard`（例句在翻面前就顯示）、`reviewStore.mjs` 的 `rateWord`、`reviewQueue.mjs` 的佇列規則。沒有跑測試、建置或開瀏覽器。
- 使用者已確認定案：範圍照規劃書全做；今日複習全部改四選一（不保留自評翻卡）；每日新字上限 5。
- 還沒做：實作都還沒開始。M0 需要使用者從第 1 課匯出一份備份來校正門檻。下一步從 M0 拆 `ReviewApp.jsx`、M1 排程規則開始，開工前照慣例開選單確認派工（這兩個 lib 檔不受 `claude/mindmap-shop-travel` 影響）。
- 提醒：語境借用的涵蓋率約 28%（B1 23%），不是早先估的 40% 以上；衍生資料一律用詞條 id 當鍵；新增進度文件會在第一次同步就上傳，規則要先部署。

### 2026-12-23 購物、交通旅行心智圖德文校對，圖、字庫、卡片都已修正（Claude Code；已上線，見上一筆）
- 提交：心智圖 `d0e1ef8`（含 Codex 12-21 沒提交的搜尋、自測和兩個新主題）、字庫與字卡 `e681d8e`、文件 `a9529fb`。
- 做法：兩個 german-reviewer 代理（opus／xhigh）各看一個主題；套用後另開兩個複查定稿，複查後再改的地方由兩人交換主題確認。代理只回報，由我用 Duden、DWDS 和字庫資料核對後套用。每一處的原本、改成、理由都在 `docs/reviews/2026-12-23-mindmap-shop-travel.md`，標 ※ 的和使用者同意的寫法不同。
- 圖（`shop.mjs`、`travel.mjs`）：9 處錯誤，加上使用者同意的 63 處建議。兩張圖換網址，都還沒上線過：`verkehrsmittel` → `transportmittel`，`hin-und-her` → `wo-und-wohin`。收錄購物 151/155、交通旅行 248/252。
- 字庫 50 筆（釋義、例句、完成式、複數）：寫在 `corrections.json`、`examples/batch-02.json`、`examples/batch-04.json`，同步到 `course-notes.json`、`a1-b1-part1.json`、`schritte-overrides.json`。改過釋義的字，舊的進度鍵留在 `legacyKeys`，有測試確認舊進度接得上。
- 工具：`corrections.json` 新增 `plural` 區段。186 筆非名詞的複數欄是「-」，改在 `build-site-data.mjs` 匯出時清掉。
- 介面：只有複數的 48 個名詞原本標成陰性紅色，心智圖、今日複習、第 1 課字卡都改成複數灰（見「重要慣例」）。填空題找分詞時略過（）裡的註記。心智圖的德文組名不再拆短字（kal-te Getränke），中文組名不再掉一個字到下一行，正式站也有這兩個問題。Codex 當時沒提交的 `MindMap.jsx`、`mindmap.css` 只改了這幾行，其他未提交的檔案沒動。
- 音檔：已在主目錄跑 `npm run audio`，新增 8 段、移除 3 段沒再用到的，清單共 11,241 段。
- 驗證：主目錄 `npm test` 246 項全過（新增 6 項），check-maps、check-tags、check-drafts 通過；第 1 課和今日複習的填空題修正前後都是 6,428 題。兩筆程式提交都另外抽出來單獨測試、建置過（240、246 項全過，各 60 頁）。用第二筆的建置成品量過 46 張圖（1280、900、768、375px，共 184 次），沒有溢出或重疊；目視看過 10 張（淺色、深色、手機寬度），今日複習和第 1 課的複數名詞卡片也看過。主目錄沒有重新建置，`dist` 仍是 12-21 的。
- 沒驗證：真實手機、音檔實際出聲、母語者複核、介面沒有另請代理檢查。
- 沒做：`docs/hallmark-audit/`（11 月的舊檢查報告）不是這次的，沒有提交。抽查、推送、部署見上一筆。
- 動手前就有的落差，沒動、也沒查原因：重跑 `build-lexicon.mjs` 會讓 `lexicon.draft.json` 多出 14 筆和這次無關的變動（例如 die-polizei、das-programm、links）。

### 2026-12-21 心智圖搜尋、反向自測已上線，購物及交通旅行仍為本機草稿（Codex）
- 只部署 Firebase Hosting，正式站仍為原本 27 張圖，保留所有網址。主目錄用 Astro build 的臨時 Vite load 外掛讀取 edccd9b 版 daily，shop/travel 回傳空陣列（本機腳本 /tmp/mm-ready.mjs，不納入 git）。建置 41 頁，check:deploy 通過；正式站 Chrome 375、1280px 驗證搜尋、開卡、反向自測、換圖、返回清單皆通過。未 commit、push 或更改資料庫。
- 注意：一般 npm run build 會建出包含草稿的 46 張圖，下一次部署前先確認新內容校對及抽查進度。
- 清單可搜尋主題、分組、冠詞和單字、中譯，接受 ä/ae/a、ö/oe/o、ü/ue/u、ß/ss。點搜尋結果的單字直接定位字卡，返回保留 q。新增「遮住德文」看中文回想，與遮中文互斥，換圖保留模式。搜尋與自測不寫學習紀錄。
- `src/data/mindmaps/travel.mjs` 12 張，涵蓋 247/252 個可推送詞。本機共 5 主題 46 張。購物、交通旅行分組待獨立德文校對及使用者抽查。請特別核對方向詞、組名和 hub 詞義是否吻合。
- 交通旅行無同名字庫詞的非 hub 分組有 Reisearten（旅行方式）、Reiseverlauf（行程安排）、Check-in（報到與行李）、Empfang（接待大廳）、Verpflegung（住宿餐飲）、Orientierung（認路）、Tourismus（觀光旅遊）、Erinnerungen（旅行紀念）、über die Straße（過馬路）、zurück（折返）、Himmelsrichtungen（東南西北）、auf der Karte（圖上位置）、mit Motor（機動二輪車）、auf dem Wasser（水上交通）、wo?（在哪裡）、wohin?（往哪裡）、hinein und hinaus（進出）、auf und ab（上下移動）、am Steuer（駕駛上路）、Fahrmanöver（行車操作）、Verkehrsregeln（通行規則）。
- 驗證：check-maps 通過，npm test 240 項通過，npm run build 60 頁，check:deploy 通過。Chrome 測手機與桌面搜尋、直接開卡、換圖與返回、無結果與清除。46 張圖一般與反向模式在 375、720、1180、1280px 掃描；瞬間縮放 Kleidung 反向 1180px 曾報重疊，待版面穩定後複測正常。未實測真機、發音及登入同步。

### 2026-12-21 心智圖操作修正與購物分組草稿（Codex，本機未部署）
- `src/data/mindmaps/shop.mjs` 8 張，含從 daily 搬來並擴充的 Kleidung（保留原 slug）。共 4 主題 34 張，購物可推送詞覆蓋 149/155。只引用現成詞條，未改進度格式。
- `MindMap.jsx`、`MindMapIndex.jsx`、`mindmapStats.mjs`、`mindmap.css`：已熟與複習中分開計算，分支詞補掌握程度，用時鐘區別待練。放射圖 Tab 進字卡、Esc 關閉回到原詞；遮中文用 ?hideZh=1 延續至換圖及重整。觸控裝置使用清單，長句換行。
- 待獨立德文校對及使用者抽查。字庫查無同名詞的分組有 Einkaufsziele（逛街去處）、vor dem Besuch（出發前）、im Laden（店裡的人）、Oberteile（上衣）、Hosen und Röcke（褲子與裙子）、für den Anlass（場合穿著）、an den Füßen（鞋襪）、Pflege und Abgabe（修補與回收）、Accessoires（配件）、Geschenke（送禮）、Mengen（計量）、mit Karte（刷卡）、Geld zurück（退款）、bei der Bank（銀行業務）。請特別檢查服裝與保固的分組、各 hub 與組名對應。
- 驗證：`node tools/mindmap/check-maps.mjs` 通過、npm test 239 項通過、npm run build 48 頁。Chrome 掃描 34 張圖在 375、720、1180、1280px 無節點重疊或橫向溢出，隔離環境測試鍵盤、遮中文、觸控平板、服裝圖加入 22 詞並重新整理核對。未測真機、實際音訊及登入同步。未做清單搜尋（待功能確認），未改 die-decke、verlegen 的例句。

### 2026-12-20 主題心智圖：引擎＋food、home、daily 三個主題（Claude Code；部署狀態見本筆最後一行）
- 規劃在 `docs/mindmap-plan.md`。做完 M1（引擎）、M2（三個主題 27 張圖）和首頁入口；M3（其餘 13 個主題）還沒做。
- 頁面：`/mindmap/`（清單，`MindMapIndex.jsx`）、`/mindmap/<slug>`（`MindMap.jsx`，1180px 以上是放射圖，以下是清單）。樣式在 `src/styles/mindmap.css`（全站第一個獨立樣式檔，`design-tokens`、`motion-tokens` 兩個測試只掃 `global.css`，改這個檔要自己守顏色與動態規則）。建置資料在 `src/lib/mindmapData.ts`。首頁入口在 `LearningDashboard.jsx`，LangLoop 卡片和「全部課程」之間。
- 內容：`src/data/mindmaps/{food,home,daily}.mjs`，只引用字庫 id，不含釋義；分支顏色和左右由程式分配。分組規則和工具在 `tools/mindmap/`（`README.md`、`check-maps.mjs`、`list-topic.mjs`）；`tests/mindmaps.test.mjs` 會跑檢查。限制是 3–6 組、每組 2–7 字、整張 12–40 字。
- 複習：`reviewStore.mjs` 新增 `queueNewWords()`、`reviewBridge.js` 新增 `learnFromMap()`，把圖上沒有紀錄的字設成今天到期（`b:0, r:0, t:0`；不加星、不算答錯）。`t:0` 是刻意的：跨裝置合併時，任何真的練過的紀錄都會贏過這筆佔位紀錄（有雙向合併測試）。儲存格式、`PROGRESS_KEYS`、`firestore.rules` 都沒變。只有可推送的字（`index.json` 第 7 欄）能排進複習，其他字不顯示掌握程度的小點。`mindmapProgress.js` 把「加入但還沒練」標成 `queued`。
- 發音：只唸字庫已有的純單字和例句（音檔都有）。不要唸「冠詞＋單字」，manifest 沒有這種鍵，會退回系統語音。
- 內容流程：三個一般代理分組（`content-writer` 只能寫草稿資料夾，所以沒用它）→ german-reviewer 獨立校對（6 條必改、約 40 條建議）→ 我套用必改和組名修正，套用後沒有再複查。
- 檢查：release-checker 提出 3 項上線前應修（跨裝置降級、名詞音檔對不到、把「都已在複習裡」誤報成失敗），都修了。ux-reviewer 提出 4 項重要、9 項次要，修了：長字超出中心圓和分支節點（依字長縮字級＋斷字）、清單模式焦點框被裁、清單頁進度條加入後就滿格、選取和焦點樣式相同、手機看不到中心詞、重新整理後沒有「去今日複習」、加入後焦點遺失、圖例缺一級、沒有小點的字沒有說明。
- 驗證：`npm test` 238 全過、建置 41 頁。修完後我自己看過 Wohnungssuche 1280px 淺色、Süßes 375px 淺色，並用腳本掃過 27 張圖在 1280px 沒有節點重疊、長字溢出或超出畫面。ux-reviewer 實測加入 15 個字後 `/review` 顯示 1 / 15、第一張是圖裡的字。
- 沒驗證：修正後沒有再請兩個檢查代理複查；發音有沒有實際出聲；1180–1279px；登入後的雲端同步；`prefers-reduced-motion`；對比度數值；真實手機。
- 已知、還沒修：
  - 放射圖下鍵盤選字後，要 Tab 過其餘的字才到詳細卡片的播放鈕（卡片已移到分支之後，但不是緊接著）。
  - 放射圖的字卡會蓋住旁邊的字（使用者選的做法），按 ✕ 或再點一次同一個字關閉；沒有 Esc 關閉。
  - 放射圖左側的中文釋義太早被截斷；葉節點在寬版高 32px（iPad 橫向低於 44px）。
  - 兩頁都是 `client:only`，載入前是空白；「遮住中文」不會帶到下一張。
  - 一次加入超過每日目標兩倍的字，今日複習當天只排到期字、不排新字（既有規則）。
  - `die-decke`、`verlegen` 的字庫例句和所在的組不符，要改字庫例句。
  - `daily` 的 Kleidung 圖只有 14 個字：使用者已決定做 shop 主題時併成完整的服裝圖，再刪掉這張。
  - `docs/hallmark-audit/` 是這次之前就有的未追蹤資料夾，不屬於這批。
- 上線（使用者要求）：commit `3bfbf02` 在 main 並 push；主目錄 `npm test`、建置、`check:deploy` 通過後，用 `npx -y firebase-tools@15.37.0 deploy --only hosting --project german-astro-site --non-interactive` 部署。正式站 `/mindmap/` 顯示 27 張圖、`/mindmap/kueche/` 載入 34 個字且主控台無錯誤、首頁有入口。沒在正式站按「加入複習」，沒登入測同步。
- 同日追加（使用者回報字卡位置奇怪）：放射圖的字卡改成貼在被點的字旁邊（`MindMap.jsx` 的 `cardPlace()`，上半部的字往下開、下半部往上開，寬 320px），可按 ✕ 關閉；720–1179px 兩欄版面的中心詞改成橫跨整排；圖的最小高度降到 560。用腳本在 1280×800 把 27 張圖 637 個字逐一點過：字卡都在圖的左右範圍內、不蓋住被點的字、離字不超過 60px。沒測 1180–1279px 和深色。

### 2026-12-16 接續 Codex 建議：聽力頁快捷鍵、第 1 課結算與星號（Claude Code；已上線）
- 以 Codex 的修正（下一筆）為基礎。commit `d8612ee`（快捷鍵）、`b12a5ad`（第 1 課）。主目錄原本未提交的 6 個檔案已還原，備份在主目錄 `.git/backup/codex-2026-12-16-shortcuts.patch`。
- 上線：main 快轉到 `b12a5ad`，主目錄 `npm test` 234 全過、建置 13 頁、`check:deploy` 通過，push 並部署 Hosting。正式站 13 頁 HTML 與建置逐一相同，第 1 課可載入、主控台無錯誤；GitHub Actions 通過。沒在正式站作答。
- 聽力頁：`ListeningApp` 是 Codex 漏掉的一處，改用 `ignorePracticeKey`。焦點在按鈕上按空白鍵不再變成播放／暫停，長按 R 不再反覆開關循環。
- 第 1 課結算：從彈窗改成和 `LessonApp` 相同的整頁（`RoundSummary.jsx` 的 `RoundPill`、`RoundResult`）。第 10 題的解說會留著，按鈕變成「看結果」；字卡評分滿 10 張直接進結算。中途換模式或範圍，這一輪的結算就不顯示。
- `answerCue` 滿一輪時回傳結算，移除 `ROUND_EVENT` 和彈窗用的 `.round-*` 樣式（保留 `.round-pill`）。
- 收藏星號：改用 `lc-flag`，放在卡片右上角，字卡正反兩面都有。
- 資料格式沒改。驗證：`npm test` 234 全過、建置 13 頁；dev 版瀏覽器實測 375 深色與淺色、1280 淺色：字卡、詞性、中→德各做完一輪，選單開啟時按鍵無效、長按只記一題、星號不會誤翻卡，主控台無錯誤。Codex 遇到的開發版載入失敗沒有重現。
- 沒測：聽力頁播放中的快捷鍵（要登入）、iPhone 實機、兩台裝置同步。沒有請另一個代理獨立檢查介面（使用者選不開代理）。

### 2026-12-16 練習快捷鍵防誤答（Codex；已由 Claude Code 提交並上線，見上一筆）
- 修改前 GitHub main 與本機均為 f6b4754，Firebase Hosting 13 頁 HTML 與本機建置逐一相同。未核對線上 Firestore 規則。
- answerFeedback.js 共用 ignorePracticeKey，套用第 1 課、共用字卡、選擇題與今日複習。擋下彈窗後方操作、長按重複事件及輸入法組字，保留按鈕空白鍵。字庫載入時暫停快捷鍵。未改資料格式或既有進度。
- npm test 232/232、build 13 頁、check:deploy 通過。Playwright 在本機建置 375 深色及 1280 淺色重測：選單按 2、→ 從誤記 1 題跳到第 3 張修成 0 題留在第 1 張，長按 1 從計 2 題修成 1 題。驗證冠詞、10 題結算、複習設定與進度重載、第 2 課翻卡及首頁和第 2～9 課入口寬度。未測 iPhone、真實帳號同步。開發版一度載入模組失敗，瀏覽器驗收採 dist。

### 2026-12-08 網站改名 Tagwerk、換標誌（Claude Code；已上線）
- 使用者覺得原本的國旗漸層「DE」標誌和「德語學習工作台」太土，從 6 組提案選了：標誌「D.」（深色底、金色 D、紅色句點）＋名稱 Tagwerk、副標「每天的德語功課」。
- 標誌只有一份圖形：`public/favicon.svg`（圓角，頁首 `<img class="home-logo">` 也用它）、`tools/icons/app-icon.svg`（方形原始檔），D 是路徑不是文字，不依賴字型。`public/favicon.ico`（32px PNG）和 `public/apple-touch-icon.png`（180px）由 sharp 從這兩份轉出。上一筆的 Äöü 對話框圖示已被取代。
- 改名的地方：`index.astro` 頁首與 title、`Layout.astro` 預設 title 和 `apple-mobile-web-app-title`、review／listening／writing 的 title。`.home-logo` 樣式拿掉漸層和文字設定。
- 驗證：`npm test` 231 項全過；本機 dev 首頁在淺色、深色下看過頁首，title 和三個 icon link 正確。沒在 iPhone 實機試。
- 上線：main 快轉到本分支，主目錄 `npm test` 231 全過、建置、`npm run check:deploy` 通過後部署 Hosting。正式站首頁 title 是 Tagwerk，favicon 與 apple-touch-icon 是新標誌。已 push。
- 沒做：README 和這份文件概覽裡的舊名稱沒改；`--flag-*` 三個色彩變數現在沒有任何地方使用，還留在 `global.css`，可以刪。

### 2026-12-08 iPhone 主畫面圖示（Claude Code；已上線）
- 新增 `public/apple-touch-icon.png`（180×180，深色底對話框＋三色 Äöü，使用者從 6 個版本選的第 6 版），原始檔 `tools/icons/app-icon.svg`（用系統的 Avenir Next 字型，重新輸出要在 macOS 用 sharp 轉）。
- `src/layouts/Layout.astro` 的 head 加 `apple-touch-icon` 和 `apple-mobile-web-app-title`（主畫面名稱「德語學習」）。使用者選擇不做全螢幕 app 模式，所以沒有 manifest，也沒加 `apple-mobile-web-app-capable`。
- 驗證：`npm run build` 13 頁，`dist` 各頁都有這個 link，圖示檔有輸出；`npm test` 231 項全過。沒在 iPhone 實機加入主畫面試過。
- 上線：main 快轉到本分支，主目錄 `npm test` 231 全過、建置 13 頁、`npm run check:deploy` 通過後部署 Hosting。正式站 `/apple-touch-icon.png` 回 200，首頁 head 有兩行設定。已 push。
- 沒做：瀏覽器分頁的 `favicon.svg`／`favicon.ico` 還是 Astro 預設火箭。已加過主畫面的舊捷徑不會自動換圖示，要刪掉重加。

### 2026-12-08 字庫詞形修正（Claude Code 實作；german-reviewer 代理 opus／high 校對；已上線）
- `corrections.json` 新增兩個區段，`apply-tags.mjs` 套用：`word`（改詞形、id 不變，舊拼法留在 variants 供舊進度對應）、`separable`（把題庫標錯的 practice.separable 改成 true）。
- 改動：`der-jugendlicher` 詞形改為 Jugendliche，補第二冠詞 die；backen 現在式顯示「backt/bäckt」；hinfallen、umgehen 的 separable 改 true；umgehen 釋義補「對待（某人）」（校對建議）。
- 校對：四筆都正確，例句「Als Jugendlicher …」不用換。
- 音檔：在這個 worktree 用主目錄 `.env` 的金鑰（以環境變數帶入）補了「Jugendliche」一段，移除舊的「Jugendlicher」。
- 驗證：`check-tags`、`check-drafts` 通過；`npm test` 231 項全過。沒有在瀏覽器實測，新音檔沒聽過。
- 上線：main 快轉到本分支，主目錄 `npm test` 231 全過、建置 13 頁、`npm run check:deploy` 通過，用 `npx firebase-tools deploy --only hosting` 部署並 push。正式站的字庫檔已有 Jugendliche 和 backt/bäckt，新音檔回 200。沒在正式站點按，新音檔沒聽過。
- 沒做：第 3 課 `irregular-verbs.ts` 的 backen 仍只寫 backt（那裡是選擇題，不會把 bäckt 判錯，只是和主字庫顯示不一致）。umgehen 的 plural 是 "-"，其他動詞是空字串。
- 另外封存了對話「Fable 5.2 工作流程規劃」（worktree task-confirmation-055dc8）。

### 2026-12-06 同步安全、判題修正、介面修正（Claude Code 實作同步與第 1 課；撰寫代理改字庫、介面代理改各課元件；german-reviewer 校對、general-purpose 獨立審查同步程式，皆 opus／high；使用者說「一次做完不要問」）
- 同步安全（`lesson1Sync.mjs`、`syncTime.mjs`、`cloudSync.mjs`、`progressStorage.ts`、`UserAccount.jsx`）：
  - 第 1 課雲端改存每個練過的字一行 `{v:2, words}`（6,000 字約 30 萬字元），本機格式不變，舊的整份陣列仍可讀。其他字庫的進度放在封存；封存裡有 id 的字只留進度，自訂匯入（`custom`）和沒有 id 的字整筆保留。
  - 提示改用 portal，課程頁看得到；同類同步錯誤 10 分鐘內只跳一次。
  - 第 2 課收藏、第 5 課書籤用三方合併（base 存 `gw-sync-marks-v1`，沒有 base 時仍取聯集）。
  - 時鐘：未來超過 10 分鐘的時間戳不採信；用伺服器 `Date` 標頭估算偏差，時鐘慢的裝置改用伺服器時間，裝置永遠信任自己的時間戳；偏差大時提醒校正。
  - 雲端格式比自己新（第 1 課 v>2、今日複習 v>1、未知 schema）就停止同步並請使用者重新整理。上傳前用 UTF-8 位元組檢查 1 MiB。
  - 同步排隊、逾時 20 秒、`syncingRef` 放 finally；登出（含 LangLoop「換帳號」）先送出待同步資料。
  - 帳號歸屬：本機記住上次同步的帳號（`gw-local-owner-v1`），換帳號登入時先問「合併到這個帳號／登出」，決定前不同步。沒有記錄的舊使用者照常合併。
- 第 1 課：拿掉重複的 keydown（← 跳兩題、空白鍵翻兩次）；作答後焦點離開模式分頁；中→德接受開頭大寫冠詞、句尾標點、省略 `...`、同義字（同字庫同釋義，附說明）、ß 寫成 ss（附說明）；填空不再只挖可分離動詞的前綴，改挖動詞本體，找不到就不出題（挖不出的字 184 → 89）；舊字庫在載入時從主字庫補第二冠詞；字卡改成整張卡一顆按鈕，背面 inert。
- 字庫：第二冠詞共 21 筆（形容詞名詞化 10 筆＋Joghurt、Blog、Kaugummi、Liter、Bonbon、Cola、Event、Laptop、Sandwich、Paprika）；15 個動詞補變化形、204 個補現在式（一律不帶代名詞）；das iPad 等 4 筆釋義；清單去重。細節見 `tools/lexicon/notes-2026-12-06-grading-fixes.md`。
- 介面（介面代理）：作答後說明卡與下一題完整進畫面；「只看收藏」清空後自動退回；今日複習跨午夜；首頁每課一個待複習連結；觸控目標 44px；第 4 課填回答案、格位圖箭頭；FlipCard／ReviewApp／聽力不再巢狀按鈕；答案加 `lang="de"`；第 7 課主詞改「sie」加說明；第 6 課階段標籤。
- 上線：main 快轉到本分支，在主目錄補 zurzeit 例句音檔（`dd20c0d`），`npm test` 229 全過，建置 13 頁，`npm run check:deploy` 通過，部署 Hosting 並 push。正式站第 1 課的程式已含字卡按鈕與帳號衝突對話框，firebase 檔含 API key。
- 驗證：worktree 裡 `npm test` 229 項，除音檔覆蓋外全過；建置 13 頁；瀏覽器實測第 1 課中→德、冠詞題 Enter、←／→、字卡點擊／空白鍵／滑動、儲存失敗提示。german-reviewer：新增內容無錯，另採用 7 項建議。獨立審查找出的問題已修，除了下面兩項。
- 沒做／已知限制：
  - 登入後的實際同步沒有測（worktree 沒有 `.env`，也不能代登入）；請使用者兩台裝置實測。
  - 收藏三方合併的罕見競態：另一台根據舊資料的寫入較晚送達時，可能吃掉剛加的收藏。要根治得改用 Firestore transaction。
  - 時鐘快的裝置上，舊的「未來時間戳」在這台仍會贏；治本是各課蓋時間戳時改用校正過的時間。
  - 部署前就開著的舊分頁會把第 1 課上傳回舊格式陣列，新版下次同步會補回；請使用者重新整理開著的分頁。
  - 有舊 `progress` 文件的帳號，舊收藏會一直被併回（既有問題）。

### 2026-12-05 收尾對帳：劃線字修正上線、加部署前檢查與 CI、清工作目錄（Claude Code；german-reviewer 代理 opus／high 複核例句；使用者用選單同意補音檔、上線、清理）

- 例句複核：另一位校對看了上一輪新寫的 5 句，德文都正確。只改兩句中文翻譯和 sich ausdenken 的釋義（`61cf5c3`）；校對建議換的兩句德文沒換，理由見 `tools/lexicon/drafts/schritte5-underlined-notes.md`。
- 上線：main 快轉到本分支，在主目錄補 5 段音檔（`9c95a0a`），`npm test` 186 全過，建置 13 頁，`npm run check:deploy` 通過，部署 Hosting 並 push。正式站的字庫檔已有新例句與新翻譯，firebase 檔含 API key。沒在正式站點按，Logis 的音檔沒聽過。
- 新增：`tools/check-deploy.mjs`（`npm run check:deploy`，擋下沒有 Firebase 設定的建置）；`.github/workflows/test.yml`（push 時跑 `npm test`，repo 是公開的，不計費）；`.gitignore` 加 `參考書籍/`。
- 文件：「下一步」依檢視結果重寫並移到概覽下面；11-19 以前的進度紀錄搬到 `docs/handoff-archive/`。
- 清理：移除 5 個 worktree（interface-check、task-suggestions-agent-menu、xian-kai-qi、hallmark-detailed-check、learning-progress-plateau；後兩個的未追蹤檔 `.hallmark/`、預覽試作頁一併刪除，使用者同意），刪掉 24 個已併入 main 的本地分支。剩 `german-learning-site-skills-b09c61`、`graphify-c33646` 兩個 worktree 沒動。
- 還沒做：見「下一步」，從「同步安全」開始。

### 2026-12-05 專案全面檢視（Claude Code 調度與彙整；release-checker、ux-reviewer、product-planner、general-purpose 四個代理 opus／high；只檢視，沒改程式）

- 報告：`docs/reviews/2026-12-05-project-review.md`。標 ✔ 的項目彙整時再確認過，其餘是代理的回報。
- 最重要的發現：雲端同步有三項會掉資料（第 1 課整份字庫存成一份雲端文件，可能超過 1 MiB；儲存與同步的錯誤提示被 `<div hidden>` 藏住；讀雲端資料不檢查格式版本）。另有第 1 課方向鍵跳兩題、填空 159 題只挖前綴、形容詞名詞化的字只收 der 等判題錯誤。
- 更正這份文件的過期內容：
  - 下一筆（11-30 劃線字第二輪校對）標題寫「未 commit」，其實已在 `29cf846` commit，只是還沒併入 main、沒補音檔、沒部署。
  - 那筆寫封存對話時 worktree「一併清掉」，實際上 9 個 worktree 都還在。
  - 「下一步」裡課本全文 865 筆、Menschen A2 247 筆、第 1 課教材合併都已校對並上線，只差使用者抽查。
- 驗證：這次沒有改程式；`npm test` 186 項、185 通過（缺 5 段音檔）；`npm run build` 成功 13 頁。
- 後續：同一天已做完收尾對帳，見上一筆。

### 2026-11-30 Schritte B1.1 劃線字第二輪校對並套用修正（Claude Code 調度與套用；german-reviewer 代理 opus／high 校對；未 commit、未產生音檔、未部署）

- 背景：這 68 筆其實已在 `d97fa4f` 校對過一輪並上線，「下一步」的待辦沒更新。這次是第二輪獨立校對。
- 校對結果：68 筆逐筆檢查，冠詞、複數、動詞變化沒有錯誤；提出 22 項（錯誤 2、不自然 3、建議 17）。使用者用選單選「全部採用」。細項見 `tools/lexicon/drafts/schritte5-underlined-notes.md`「第二輪獨立校對」。
- 改動：
  - `drafts/schritte5-underlined.json`：19 筆詞條（釋義、例句、verb.note、topic）。sich ausdenken 補「反身代名詞用第三格」是唯一的內容錯誤。
  - `corrections.json`：noPush 加 Verbotsrepublik、Erziehungsdiktatur、Energiemenge、Beinmuskulatur；`sich-erfuellen` 的釋義補上非反身用法。校對原本建議另立 erfüllen 詞條，但 check-drafts 把反身與非反身視為同一原形，使用者決定不新增。
  - 說明檔的程度統計更正為 A1 1、A2 16、B1 45、B2 6。
  - `tests/vocab-levels.test.mjs`：分級練習池 B1 1853 → 1851、B2 181 → 179（4 個詞不再推播）。
- 驗證：check-drafts 9 份全過；apply-tags、build-site-data 成功；主字庫 4,598 筆裡只有預期的 20 筆不同，ID 沒變；個人清單仍是 275。`npm test` 186 項、185 通過，唯一失敗是音檔覆蓋（預期）：`npm run audio -- --dry-run` 待產生 5 段／352 字元，另有 5 段舊音檔會移除。沒跑建置、沒看瀏覽器。
- 還沒做：
  - 使用者同意後在主目錄跑 `npm run audio` 補 5 段音檔，再 commit、併入 main、部署。
  - 使用者對照原書紅筆確認 4 個 OCR 還原：geraten（可能是 raten）、rechten → rechts（最可疑）、spannt → entspannt、Bau（可能是 bauen 的過去式）。
  - 這次改寫的 5 句德文例句是校對代理寫的，還沒有第二個人看過。
- 另外：封存了德語網站的 5 個舊對話（使用者同意），對應的 worktree 一併清掉；`german-learning-site-skills-b09c61` 裡沒提交的 AI_HANDOFF.md 改動隨之消失。

### 2026-11-30 更正 Schritte 6 抽查紀錄，Virus 改成 das／der 並上線（Claude Code，使用者用選單決定）

- 更正：`637f647` 把抽查記成「全部通過」，這是錯的。抽查頁上實際是通過 20、要改 1（#14 Virus，der 和 das 都要寫）、未標 18。使用者之後在選單逐批確認 #22–#39，全部通過，合計 38 通過、1 要改。`8846e55` 改正了下面 11-30 那筆紀錄、兩個 Schritte 6 待辦和 schritte6-notes。
- Virus（使用者選「新增另一個冠詞欄位」）：草稿可以加 `altArticle`。主冠詞維持 das，所以 ID `das-virus`、學習進度和音檔都不變。
  - 工具：check-drafts 只准名詞加 altArticle，而且要是另一個 der/die/das；apply-tags 照抄；build-site-data 把它放在 index 列的第 9 欄（沒有 variants 時，第 8 欄補 0）。`vocabLevels`、`ReviewApp`、`LangLoopWordSheet` 讀 `row[8]`。
  - 畫面：第 1 課字卡、字典、今日複習卡、LangLoop 查字卡顯示「das／der」，每個冠詞用自己的冠詞色（`grammarColors.mjs` 的 `articlesOf`）。
  - 作答：冠詞題選 der 或 das 都算對，兩個都標「正解」；中→德打 das Virus 或 der Virus 都算對，打錯時用第一個說得出原因的形式提示；字典搜尋兩種寫法都找得到。發音不變。
  - commit `e7d4aba`。
- 驗證：
  - check-drafts 全過；生成的資料只有 Virus 這一列不同；`npm test` 186 全過；worktree 和主目錄都建置 13 頁。
  - 本機 375px 深色實際操作：第 1 課字卡、字典、冠詞題（選 der）、中→德（打 der Virus、die Virus）、今日複習卡；複習卡也在淺色下確認了顏色值。
  - ui-consistency 檢查：校準代理抓到故意放進去的寫死色碼。另一個代理檢查實際改動，找出 4 點（相近錯誤的提示、說明句型、單冠詞的標記、字典搜尋），都已修正，複查沒有剩下差異。
- 音檔：`npm run audio -- --dry-run` 待產生 0 段、0 字元。
- 上線：main 快轉到 `e7d4aba` 並 push。在主目錄跑 `npm test`、建置（確認 dist 的 firebase 檔有 API key），再跑 `npx -y firebase-tools@15.37.0 deploy --only hosting --project german-astro-site --non-interactive`，成功。正式站的 index 資料和程式都有 Virus 的 der。沒在正式站點按。
- 附帶：本機測試時，在內建瀏覽器的 localhost 儲存裡答過 Virus（worktree 沒有 `.env`，不會同步到雲端）。抽查校準用的暫存複本留在系統暫存資料夾（自動刪除被擋下），不在 repo 裡。
- 還沒做：其他也常有兩個冠詞的名詞（Joghurt、Blog、Kaugummi、Liter、Meter 等）仍只列一個冠詞，要不要補由使用者決定。

### 2026-11-30 Schritte 6 使用者抽查（Claude Code 整理樣本，使用者抽查；結果已更正）

- 確認：`drafts/schritte6.json` 401 筆（A2 65、B1 322、B2 14），和未校對版 `37a7429` 比對，正好 47 筆／58 欄位不同，和 notes 一致。這批已在 11-20 隨 `d97fa4f`（含音檔）上線；`npm test` 183 全過，`npm run audio -- --dry-run` 待產生 0 段。
- 抽查：39 筆（校對改過 12、撰寫或校對存疑但維持原樣 9、依程度 × 詞性分層隨機 18，種子 20261130）。草稿沒有分課欄位，所以改用程度、詞性、主題分層。做成私人頁面 https://claude.ai/artifact/WSMLTByqdiZspPMTn3Nv4a，**更正**：`637f647` 原本寫使用者「全部通過」，是錯的（當時選單選了全部通過，之後才貼出頁面上的實際結果）。抽查頁實際標記是通過 20、要改 1、未標 18；要改的是 #14 das Virus（der、das 都要寫），未標的 #22–#39 之後由使用者在選單逐批確認，全部通過，合計 38 通過、1 要改。名單見 `tools/lexicon/drafts/schritte6-notes.md`「使用者抽查」。
- 發現：notes 寫 Geschirrspüler 釋義依使用者指定為「洗碗機（同 Spülmaschine）」，實際是「洗碗機（另一種常見說法）」，因為 check-drafts 不准釋義含德文（避免測驗洩漏答案），notes 說的檢查器例外也沒有進 commit。抽查頁有標出這筆，notes 已更正。
- 這筆紀錄當時沒改字庫、沒產生音檔、沒部署。#14 Virus 的修正見上一筆。

### 2026-11-30 第 7–9 課收藏與第 1 課評分鈕上線（Claude Code，使用者用選單同意併入、push、部署）

- `main` 快轉到 `b3e3701`（含 `3987efe` 規則、`2f9ba53` 收藏與評分鈕）並 push；`npm test` 183 全過、建置 13 頁；`npx -y firebase-tools@15.37.0 deploy --only hosting --project german-astro-site --non-interactive` 成功。
- 正式站確認：第 7 課開始畫面有「只看收藏」，題卡右上有收藏星號（實際點開一題看到）；第 8、9 課的程式包含 `lc-flag` 與「只看收藏」；第 1 課程式有 `flip-rate-unknown`，CSS 為 `.flip-rate-unknown svg{color:var(--bad-strong)}`。沒在正式站點收藏、沒看深色與手機。
- 同步與規則：讀過 `saveRemoteProgress`，各進度文件只寫 `value`＋`updatedAt`（ISO 字串），`progressMeta` 只寫 `updatedAt`＋`schema`，都在規則允許範圍。`activity` 自從 `44851de` 加入起就整份寫入（只有 `value`、`updatedAt`），沒有舊欄位會被規則擋。**實際登入驗證過**：使用者在內建瀏覽器登入正式站後，自動同步下載、合併並上傳（sessionStorage `gw-sync-state-v1` 的 `remoteAt` 是這次上傳時間，只有 `saveRemoteProgress` 成功才會寫），再按「同步」也正常，主控台沒有 `permission-denied`（只有 Firebase 彈窗的 COOP 警告）。內建瀏覽器不允許程式點開登入彈窗，登入要使用者自己按。
- **出過事故（已修）**：第一次是在 worktree 裡 `npm run build` 後部署，worktree 沒有 `.env`，`PUBLIC_FIREBASE_*` 是空的，正式站的「登入同步紀錄」按鈕變成停用（約 14:00–14:40）。改在主目錄（有 `.env`）重新建置、部署後恢復。**部署 Hosting 一律在主目錄建置**，或先確認 `dist/_astro/firebase.*.js` 裡有 API key。
- 補看（正式站、375px、不按收藏不作答）：第 8、9 課題卡右上星號 44×44、無橫向捲動，第 9 課淺色、深色都對，第 8 課看了深色；第 1 課「還不熟／記住了」淺色、深色都是中性底配紅、綠圖示，167×50。
- 清理（使用者用選單同意）：13 個 `codex-*` worktree 都已併入 main，其中 5 個只有指向本 worktree `node_modules` 的符號連結；先刪連結再 `git worktree remove`，全部移除。`codex/*` 分支保留沒刪。
- 還沒做：主目錄未追蹤的 `docs/hallmark-audit/`、`參考書籍/` 沒動。

### 2026-11-29 第 7–9 課收藏、第 1 課評分鈕、Firestore 規則（Claude Code 實作、ux-reviewer 檢查；規則未部署）

- 第 7–9 課：題卡加收藏星號（`lc-flag`，同第 6 課），開始畫面多「篩選：只看收藏」，紀錄多「收藏」數。收藏存在各題紀錄的 `starred` 欄位（同第 6 課），儲存格式沒改，雲端合併照舊以每題 `updatedAt` 判斷。
- 第 1 課「還不熟／記住了」：改成中性底（`--calm-surface`／`--calm-line`）加有色圖示（`XCircle` 用 `--bad-strong`、`CheckCircle` 用 `--good-strong`）。翻牌滑動時的戳章沒改。
- **Firestore 規則**：併入 `94e1a1d`（只允許同步用的文件、檢查欄位），並把清單補上 `lesson8`、`lesson9`、`activity`（原 commit 寫於這三份加入前，直接部署會擋掉它們的同步）。新增 `tests/firestore-rules-docs.test.mjs`（在 `npm test` 裡），檢查規則的 `progressDocs()` 和 `PROGRESS_KEYS`＋`activity` 一致。新增 devDependencies `firebase-tools`、`@firebase/rules-unit-testing`。
- 驗證：`npm test` 183 全過、建置 13 頁；`npm run test:rules`（先 `export PATH="/opt/homebrew/opt/openjdk/bin:$PATH"`）10 全過。ux-reviewer 的瀏覽器連不到 localhost，改由 Claude Code 在 375px 親自操作：第 7–9 課星號切換、作答後仍可點且不跳題、44×44、存進 localStorage；「只看收藏」只剩收藏的題、其他組合顯示「這個組合沒有題目」；第 1 課評分鈕淺色、深色都對，鍵盤 2 可用。沒看：真機、第 7–9 課深色下的星號。
- **規則已部署**（使用者同意）：`npx -y firebase-tools@15.37.0 deploy --only firestore:rules --project german-astro-site --non-interactive`，編譯與發布成功。commit `3987efe`（規則）、`2f9ba53`（收藏與評分鈕）在本分支，**還沒併入 main、沒 push、Hosting 沒重新部署**，所以正式站還看不到收藏鈕和新評分鈕。
- 下一步：登入後在正式站實際同步一次，確認第 8、9 課和每日活動不被規則擋（瀏覽器主控台不應有 permission-denied）；問使用者後把本分支併入 main、push、部署 Hosting；13 個 `codex-*` worktree 由使用者自己刪。
- 新增進度文件時：在 `PROGRESS_KEYS` 加鍵，也要加進 `firestore.rules` 的 `progressDocs()`，否則測試會失敗。

### 2026-11-30 上線（Claude Code，使用者說「直接全部做到好」）

- release-checker 檢查：無阻擋。181 測試、13 頁、音檔 11236 段與文字一一對應；第 1 課舊進度鍵全部對得到新詞條或 `legacyKeys`；`firestore.rules` 沒改，現行規則允許全部 12 份同步文件。
- `main` 快轉到 `889d98a` 並 push 到 GitHub；`npx -y firebase-tools@15.37.0 deploy --only hosting`（`firebase` 不在 PATH）。只部署 Hosting，Firestore 規則與資料庫沒動。
- 正式站確認：第 8 課作答前後選項位置相同、新的對錯色生效、第 5 課新句子音檔在 manifest 裡，主控台無錯誤。
- 沒清：13 個 `codex-*` worktree 的分支都已在 main，移除工作目錄被安全檢查擋下，留給使用者執行。主目錄有不是這次產生的未追蹤資料夾 `docs/hallmark-audit/`、`參考書籍/`，沒動。
- 還沒做：第 7–9 課題卡收藏鈕；第 1 課評分鈕的紅綠底；Firestore 規則分支；使用者抽查內容。

### 2026-11-29 第二輪派給 Codex（Claude Code 統籌；Codex 實作與撰寫；ux-reviewer、german-reviewer 檢查；未 push、未部署）

- **開 worktree 要從本分支開出**：用 `git worktree add -b codex/<名稱> <路徑> <本分支的 commit>`，不要在主目錄用 `HEAD`（主目錄的 HEAD 是 main，這次第一次就開錯了）。
- **介面**（`codex/ui-polish`，任務單 `docs/codex-briefs/ui-polish.md`）：作答後四個選項都留著（正解、選錯加框和勾叉，其他變淡）；句中填入的正解改成粗體加底線；結算畫面按鈕移到錯題清單上方；第 1 課模式列在手機改成單列可滑動。ux-reviewer 發現作答後選項整組上移 200–300px（`.lc-prompt` 是 `flex: 1`，回饋卡擠進來就縮短），已改成作答時鎖住題目卡高度（`ChoiceCard` 的 `promptHeight`），選項留在原位、回饋卡平滑捲進畫面；在 375px 量過作答前後選項位置相同。
- **第 5 課**（`codex/lesson5-savings`，任務單 `docs/codex-briefs/lesson5-savings.md`）：重複的「Ich spare Geld」八題留兩題（q139、q155），其餘六題換成煮飯、旅行、通勤、運動、找房子、照顧小孩。german-reviewer 六題都確認，無必改；可選：q153 的 Anzeigen 可改 Wohnungsanzeigen（沒改）。
- **主字庫 103 句第二句以後的例句沒有中文**：網站只顯示每個詞的第一句例句（`build-site-data.mjs` 取 `examples[0]`），使用者決定這次不補。
- 驗證：`npm test` 181 全過、建置 13 頁；新句音檔 4 段。
- 還沒做：第 7–9 課題卡收藏鈕；第 1 課「還不熟／記住了」評分鈕仍是紅綠淡底；`codex/lexicon-zh2` 是開錯沒用到的空分支，可刪；本次和之前的 `codex-*` worktree 都已合併、可清；Firestore 規則等使用者決定；push、部署。

### 2026-11-29 派三份任務給 Codex（Claude Code 統籌；Codex 撰寫與實作；german-reviewer 兩位、ux-reviewer 檢查；未 push、未部署）

- **怎麼派**：任務單放 `docs/codex-briefs/`。每份在自己的 worktree（`.claude/worktrees/codex-<名稱>`，分支 `codex/<名稱>`，從本分支開出，`node_modules` 用符號連結）以 `codex exec -c model_reasoning_effort='"medium"' --sandbox workspace-write -C <worktree> -o <結果檔> "<讀任務單照做>"` 在背景跑。Codex 不 commit、不產生音檔（沙盒沒網路）；做完由 Claude Code 在它的分支 commit、併回本分支、補音檔、派代理複查。
- **主字庫**（`codex/lexicon-zh`）：422 筆例句補中文、22 句截斷的課本片段改寫成自己寫的完整句子、4 筆釋義。全部寫在 `tools/lexicon/corrections.json`（`example`、`meaning`），再跑 `apply-tags.mjs`、`build-site-data.mjs`。german-reviewer 看完全部 424 筆：3 筆中文錯位（der-euro、extravagant、fachlich）和 hervorragend、behaupten 等已修。主字庫第一句例句已全部有中文；非第一句還有約 103 句沒中文（`corrections.example` 會取代整個例句陣列，補這些要另想辦法）。die-staffel 標 C1 可能偏高，待分級角色看。
- **主字庫重建**：`tools/lexicon/drafts/schritte5-underlined.json` 的 27 筆複數補了 die，現在重跑 `apply-tags.mjs` 會得到和 commit 相同的檔案。之後主字庫的修正一律寫進 `corrections.json` 再重建，不要直接改 `lexicon.graded.json`。
- **第 5 課**（`codex/lesson5-contexts`）：100 題的句子從「學德文」換成居家、旅行、購物、租屋等情境，考點、id、程度都沒變。german-reviewer 逐題看完，3 條應改、7 條可選，已套用 q100、q047、q149、q052、q032、q109、q111、q141、q160、q162。沒做：「Ich spare Geld」在八題重複出現；q072、q102 的 mein Mann 預設了性別。**`tools/build-lesson5-data.mjs` 已過時，重跑會刪掉三千多行，題庫 JSON 才是唯一來源。**
- **答題回饋**（`codex/feedback-neutral`）：回饋卡和作答後的選項改成中性底加勾叉圖示，正解 2px 實線、選錯 2px 虛線；`--calm-good/bad`、`--good-ink/bad-ink` 指向 `--good-strong/bad-strong`（淺 #1f7a4d／#b42d45，深 #7fdcab／#fb9db0）。ux-reviewer 發現 Codex 給選項留的 38px 內距讓第 6、8 課長選項在手機斷字，已改回 14px、圖示只在作答後出現、`overflow-wrap: break-word`；第 3 課寫錯的輸入框改成虛線框不塗底。保留沒改：句中填入的正解 `.lc-filled` 仍是綠色淡底、第 1 課「還不熟／記住了」評分鈕仍是紅綠淡底（是按鈕不是回饋，有文字）。
- **第 2 課**：測驗答錯會把該動詞排進待複習（`lesson2Missed`，和字卡評「hard」同樣的紀錄格式），首頁和開始畫面的待複習數會跟著動。
- 驗證：`npm test` 181 全過、建置 13 頁；新句子音檔共 95 段。修完 38px 內距後我在 375px 看了第 8 課 6 題沒有斷字；其他修正沒有再請代理複查。
- 還沒做：Firestore 規則 commit（`claude/german-learning-site-skills-b09c61`）仍等使用者決定；結算畫面錯題多時按鈕被推到下方、第 1 課手機模式鈕兩列、第 7–9 課題卡沒有收藏鈕；作答後未選的選項消失造成的版面跳動；使用者抽查；push、部署。

### 2026-11-29 整理並封存舊對話（Claude Code，未 push、未部署）

- 合併：把 `claude/graphify-c33646` 的 commit「Keep one list of the lessons that sync progress」cherry-pick 到本分支（`7ba78e3`），解了衝突：同步清單保留後來加的第 8、9 課和每日活動。`UserAccount.jsx` 的 `PROGRESS_DOCS` 現在是 `PROGRESS_KEYS` 的所有鍵加 `'activity'`；新增課程只要在 `PROGRESS_KEYS` 加鍵、在 `LESSON_MERGERS` 加一行，讀取、上傳、下載都會跟著走。`npm test` 180 全過、建置 13 頁；沒有用兩台裝置實測同步。
- 保存：Hallmark 檢查報告從已封存對話的工作目錄複製到 `docs/reviews/2026-11-11-hallmark-audit.md`（下方 11-12 那筆紀錄引用的 `.hallmark/audit.md` 就是它）。`.claude/launch.json` 併入兩個連本機 LangLoop 的啟動設定（`astro-dev-local-langloop`、`langloop-dev`）。
- 已封存 9 個對話（整理記憶並開新對話、任務確認、介面檢查、先開啟、兩個 fork、快速學習進度停滯、Hallmark 詳細檢查整體、Graphify）。封存後它們的工作目錄暫時還在磁碟上，由桌面 app 清理。
- 沒有保存、會隨工作目錄清掉：播放器預覽暫存檔（`src/pages/zz-player-preview.astro`、`src/components/_preview/`）、`graphify-out/` 知識圖輸出（可重新產生）、`.hallmark/before.*`。
- **沒有合併、對話也沒封存**：`claude/german-learning-site-skills-b09c61` 的 commit `94e1a1d`「Limit Firestore sync rules to the progress documents the app writes」。它改 `firestore.rules`，屬資料庫變更，等使用者決定。注意它寫於第 8、9 課和 activity 文件加入之前，合併前要確認規則允許這三份文件，否則同步會被擋。
- 8 個 `codex-*` 工作目錄的分支都已在 main 裡，還沒清。

### 2026-11-27 登入牆缺口、主字庫同步（Claude Code 實作、german-reviewer 與 ux-reviewer 檢查，未 commit、未部署）

- **重要：`public/vocab/schritte-b1-1-merged.json` 是產出檔**，由 `tools/lexicon/build-site-data.mjs` 從不可改的舊 Schritte 字庫加主字庫的劃線字合併而成，直接改它會在下次重建被蓋掉。Schritte 詞條的校對修正要寫在新的 `tools/lexicon/schritte-overrides.json`（`{ id: { 欄位: 值 } }`），建置時套用；未知的 id 會擲錯。目前有六筆（Ausstrahlung、rechts、links、Auszubildende、Wohngemeinschaft、Höhe），重建結果和已 commit 的檔案逐位元相同。
- 主字庫同步：`lexicon.graded.json`、`lexicon.draft.json` 套用第 1 課字庫的釋義清理、Langeweile haben 例句、rechts／links 改副詞、27 筆複數補 die，再重建 `site/*.json`（57 筆變動，`index.json` 只改 rechts 的詞性）。另改：Firenze「佛羅倫斯（義大利文名稱）」、in Florenz「在佛羅倫斯」、gefallen「讓（某人）喜歡；合（某人）的意」、2. OG 例句中文，字庫和主字庫兩邊一致；`tools/lexicon/examples/batch-04.json` 的 Firenze 例句中文同步（測試會比對）。
- 登入牆：`checkAccess` 加 10 秒逾時（用 AbortController，連取得 ID token 都算在內）、401 用新 token 重試一次才算沒受邀；`LangLoopGate` 的登入失敗訊息分成彈窗被擋、視窗被關、連不上網路、登入服務無法使用。
- 驗證：`npm test` 178 全過、建置 13 頁。`checkAccess` 在瀏覽器用假的 fetch 測過：受邀、沒受邀、403、500、斷線、401 後重試成功、一直 401、伺服器不回應、取 token 卡住，結果都對。「去完成今日複習」連結在未達標時出現並連到 /review。german-reviewer 逐筆比對 57 筆 site 變動和六筆覆寫，無必改；ux-reviewer 看過登入牆未登入畫面和 /review 15 張卡。兩位提出的應改都已套用，套用後沒有再複查。
- 沒看過畫面：登入牆的「沒受邀」「連不上」兩個狀態要已登入才會出現，仍只驗了邏輯；四句登入失敗訊息沒有實際觸發；/review 淺色下的 die、das 顏色；真機。
- 還沒做：冠詞色方案二；主字庫 der-see、die-wohngemeinschaft、der-auszubildende 的第二筆釋義重複或帶註記，dunkel 漏「深色的」，gefallen 的現在式變化形是空的；Franken 的地區譯名（弗蘭肯／法蘭肯）待查；總檢視剩下的三項大量重寫與可選項目；commit、部署。

### 2026-11-27 實作三項設計決策（Claude Code 實作、ux-reviewer 檢查，未 commit、未部署）

- 使用者的決定：複數改灰色空心點；第 1 課作答不算進今日複習；寫作入口先不做（`/writing` 仍沒有入口）。
- 冠詞色（方案一）：第 1 課冠詞題作答後不再帶冠詞色，正解是實線框加打勾和「正解」，選錯是虛線框加叉叉和「你選的」，沒選的變灰；三個按鈕等寬排一列。/review 的 `--calm-der/die/das` 改指向 `--g-*`。`--g-pl` 改暖灰（淺 #6b5d4f、深 #bfb3a3），`.g-dot.g-pl` 改空心。顏色規則裡的「複數紫」從此是「複數灰」。
- 今日進度（方案 B）：唯一的每日目標是今日複習。新 `src/lib/todayReview.js` 的 `readTodayReview()`，首頁、`LessonApp` 結算、第 1 課 `RoundSummary` 都讀它；結算顯示「今日複習 x / N」和小字「今天共作答 M 題」，未達標時有「去完成今日複習」連到 /review。第 1 課膠囊改成「本輪 N/10」。`dailyActivity.mjs` 的 `DAILY_GOAL` 沒有畫面在用。上方「重要慣例」裡「answerCue …首頁的每日目標才會計數」已過時：answerCue 只影響「今天共作答」和連續天數。
- 登入牆（方案 A）：新 `src/components/lesson/LangLoopGate.jsx`，/listening 和 /writing 共用，可以就地用 Google 登入。`checkAccess` 改回傳 `'ok' | 'denied' | 'error'`（只有 401／403 或 `allowed` 不是 true 算沒受邀，其餘算連不上）；`useLangLoopAccess` 多了 `email` 和 `retry()`。
- 首頁根格線加 `grid-cols-[minmax(0,1fr)]`，修掉 375px 的 2px 橫向溢出。
- 驗證：`npm test` 178 全過、建置 13 頁。ux-reviewer 在 375px 淺色與深色、1280px 抽查後提出 1 條嚴重、3 條重要，已修：冠詞按鈕換行、膠囊被擠成兩行、換帳號沒有帳號選擇器、結算數字封頂和首頁不一致。修完後我只在 375px 深色重看了冠詞題和膠囊，沒有再請代理複查。
- 沒看過畫面：登入牆的「沒受邀」「連不上」兩個狀態（只讀程式）、「去完成今日複習」連結（測試瀏覽器已達標）、/review 的 die 和 das 卡片顏色、第 4 課圖解裡的複數 chip、第 3、5、7、8、9 課結算、真機 Google 登入彈窗。
- 還沒做：`checkAccess` 沒有逾時（LangLoop 不回應會停在「確認帳號…」）、401 可能是 token 過期卻顯示沒受邀、登入失敗沒有區分彈窗被擋；冠詞色方案二（全站回饋去色相、兩套對錯色合併）；commit、部署。

### 2026-11-27 三項設計決策的方案（product-planner 規劃、Claude Code 整理，只規劃）

- 方案在 `docs/reviews/2026-11-27-design-options.md`：冠詞色與對錯色、三個今日進度、/writing 入口與登入牆。每項有現況、2–3 個方案、建議和要使用者回答的問題。
- 順帶確認：`dailyActivity.mjs` 的 `DAILY_GOAL` 沒人用；上方「answerCue …首頁的每日目標才會計數」已過時，首頁目標只算 /review。
- 還沒做：等使用者選方案，尚未實作任何一項。

### 2026-11-27 介面修正：單頁問題＋跨課一致（Claude Code 實作、ux-reviewer 檢查，未 commit、未部署）

- 新共用元件 `src/components/lesson/UmlautKeys.jsx`（ä ö ü ß，插在游標位置，`field` 回傳輸入框、`onChange` 收新值）：第 1 課輸入題、第 3 課拼寫、第 5 課整句打字都用它。之後有打德文的輸入框都要加。
- 新 `src/lib/wordSize.mjs`：字卡大字（`.calm-word`）依最長的一段字母數加 `data-size="long|xlong"` 縮字級，/review、第 2、3 課字卡已接上。
- 第 3 課拼寫：回饋加圖示、「正確答案如下」、寫錯的那格標「這一格寫錯了」、桌面自動聚焦。第 5 課：題幹拿掉「高強度」、待改正句改中性底加「待改正」小標、答錯文字統一。第 8 課「動作還是狀態」選項改單欄；第 8、9 課程度篩選移到範圍面板最上方。
- `LessonApp`：結算畫面加「回首頁」和「待複習 N 題」（N 是整課待複習數，和開始畫面同一個按鈕）；範圍面板裡沒有題目的組合顯示「這個組合沒有題目」並變淡。`.calm-primary:disabled` 不再有黃框。
- 首頁：問候語載入前留白、「文法有 N 題待複習」那行固定佔位、今日進度條不再從 0 長出來、課程列標題加 `min-w-0`（第 9 課有待複習時不再撐出橫向捲動）。
- 第 1 課：進頁不再跳「已載入…」提示（切換字庫才有）、搜尋框只在字典模式或有搜尋字時出現、測驗模式用「上一題／下一題」。
- 課名以各課 frontmatter 為準：第 8 課 h1「Passiv 被動語態」、第 9 課「時態：過去完成式與未來式」。
- 驗證：`npm test` 178 全過（新增 `tests/wordSize.test.mjs`）、建置 13 頁。ux-reviewer 在 375px 淺色與深色、1280px 抽查逐項操作，提出 4 條重要、8 條次要，已修其中 6 條（游標位置插入、按鈕文字、首頁橫向捲動、錯誤格紅框、停用變音鍵樣式、第 9 課標題換行）；這 6 條修完後只由我自己驗了游標插入和首頁寬度，沒有再請代理複查。
- 沒驗證到：第 5 課改錯題的「待改正」畫面（沒抽到題）、15 字母以上單字、第 6、7 課、多數頁面的桌面寬度、切換字庫時的提示條、真實手機。
- 還沒做：
  - 第 2 課測驗答錯不會進待複習（它用 SRS 到期判斷），所以結算沒有「待複習」按鈕。
  - 首頁載入瞬間仍先顯示「今日複習／開始複習」再換成實際狀態（版面不跳）。
  - 結算畫面錯題多時按鈕被推到畫面下方；第 1 課控制列在手機仍佔兩列模式鈕；第 7–9 課題卡沒有收藏與「複習」鈕；作答後其他選項消失造成的跳動。
  - 需要使用者先決定的三項：冠詞色與對錯色衝突、三個「今日進度」統一、/writing 入口與登入牆說明。

### 2026-11-27 內容修正：總檢視的必改＋小範圍應改（Claude Code 修正、german-reviewer 複查，未 commit、未部署）

- 第 1 課：`course-notes.json`、`schritte-b1-1-merged.json` 釋義裡的德文、變化形、縮寫搬到新欄位 `note`，釋義只留中文；`VocabularyTrainer.jsx` 在字卡背面、作答回饋、字典顯示「補充：note」，填空提示不再顯示德文原字。另修 circa、Langeweile haben 例句、rechts／links 改副詞、Ausstrahlung、Höhe 例句、27 筆複數補 die、per du／per Sie。`a1-b1-part1.json` 刪 24 筆重複（466 → 442，index.json 同步）、Polizei 改「警察」。
- 進度不受影響：有 id 的字庫靠 id 對應；改過釋義的詞條都加了 `legacyKeys`（舊的 冠詞|單字|釋義 鍵），`a1-b1-part1` 沒有 id，完全靠 `legacyKeys`。之後改釋義都要照做。
- 第 2 課：`alsoPreps` 新欄位，列出「也成立、不可當干擾選項」的介系詞（7 筆）；streiten 兩句例句改寫。第 3 課：母音表 laufen 換 halten、加情態動詞完成式說明、binden／schlingen／scheiden／rinnen 換例句、schaffen 加註。第 4 課：kasus-a1-pron-003 選項、五題疑問詞。第 5 課：lc5-q132、q123 換題，五題補 acceptedAnswers，q073 改題幹。第 6 課：eine schöne Stadt、Dativ miniRule 依題型顯示。主字庫 die-hoehe 換例句（graded、draft、site/B1 三處手動同步，沒有重跑 build）。
- 驗證：`npm test` 177 全過、建置 13 頁；音檔補 13 段。german-reviewer 複查全部 diff，提出必改 1、應改 4、可選 5，已套用其中 8 條。複查後才寫的 scheiden 新例句（Er ist im Mai aus dem Amt geschieden.）和 streiten 新例句沒有再複查。沒有在瀏覽器實際操作第 1 課的 note 顯示。
- 還沒做：
  - Studierenden、Firenze、Franken 只改了釋義，詞條沒改名（改名要同步主字庫的 lemma 對應）。
  - 主字庫 `src/data/lexicon/` 沒有同步這次的釋義清理（Langeweile haben 例句、2. OG、See、Laden、BAMF、KZ、Kfz、Studierenden、Auszubildende、teuer 等舊文字還在），/review 會看到舊版。
  - kasus-a2-prep-010 的 Worum? 用在 Wir sitzen um den Tisch. 偏怪，複查建議換成抽象用法的例句。
  - 另外三項大量重寫：主字庫 423 句缺中文、21 句截斷的課本式例句、第 5 課題材單一。可選項目也都沒做。
  - 使用者抽查、commit、部署。

### 2026-11-27 課程總檢視：內容＋介面（Claude Code 統籌、german-reviewer 與 ux-reviewer 檢查，只回報）

- 完整報告在 `docs/reviews/2026-11-27-course-review.md`，沒有改任何程式或內容。
- 重點：第 1 課約 36 筆 `meaning` 夾帶德文會露出答案、填空提示直接給答案；第 3 課母音表 laufen 分錯組；第 6 課 eine gute Stadt 翻譯錯；第 4、5 課共 3 題正解不唯一或題目本身錯；手機長單字斷行（/review、第 8 課）；首頁載入閃動；今日進度三處數字不一致；冠詞色和對錯色衝突；跨課回饋樣式與用語不一致；/writing 沒有入口。
- 驗證：內容為抽樣（第 8、9 課各約 10 句，主字庫 88/4,598），介面在本機 375px 與 1280px 操作；深色模式和桌面只看了部分頁面，報告第四節列出沒看到的範圍。
- 還沒做：所有修正都還沒動手，等使用者決定先改哪些；缺的 A1–A2 文法主題（現在式、語序、可分動詞等）只列出，未規劃。

### 2026-11-22 新增第 9 課 時態（Claude Code 統籌與實作、content-writer 撰寫、german-reviewer 校對，未部署）

- 範圍：Plusquamperfekt（形式、haben／sein、nachdem、先後順序）、Futur I（形式、用法）、Futur II、時態綜合，8 個範圍 94 題，A2 15／B1 59／B2 20。草稿 `tools/lessons/lesson9-tenses.json`，用 `node tools/lessons/build-lesson9.mjs` 產生 `src/data/lesson9-tenses.ts`（改題目改草稿再重跑，不要直接改 .ts）。
- 校對：german-reviewer 獨立校對全部 94 題、範圍說明、重點卡與頁面提示：must fix 2（futur-use-2 的 bin 也成立；pqp-form 1–6 應為 B1）、should fix 8、optional 20，全部套用。重點卡與頁面提示改用不和題目重複的例句。
- 程式：`TensesTrainer.jsx`（照第 8 課，含程度篩選）、`lesson9-tenses.astro`、`lib/tenses.mjs`；進度 key `german-lesson9-tenses-progress`，接上摘要、待複習導向、雲端同步（UserAccount PROGRESS_DOCS）、首頁課程與題數、課程連結、1 分鐘重點卡、音檔收集。既有 key 都沒動。
- 音檔 94 段。驗證：`npm test` 177 全過、建置 14 頁（含未追蹤的預覽頁；正式乾淨建置為 13 頁）；本機手機寬度作答、回饋、首頁出現第 9 課，主控台無錯誤。
- 還沒做：使用者抽查（`tools/lessons/lesson9-tenses-review.md`）、部署、push。

### 2026-11-22 Menschen A2 247 字補做校對（Claude Code 統籌、german-reviewer 校對，未部署）

- 發現：Menschen A2（`db66eb8`）、課本全文 865 字、Schritte 6 都已在 11-20 隨 d97fa4f 上線；其中 Menschen A2 一直沒有獨立校對。課本全文與 Schritte 6 已校對。
- 本次兩位 german-reviewer 分半校對 247 筆，套用 29 條（1 條錯誤：Werkstatt）。細節見 `tools/lexicon/drafts/menschen-a2-notes.md`「校對結果」。id 全部不變、音檔補 6 段、測試 173 全過。
- 另修：`apply-tags.mjs` 會把 `tools/lexicon/drafts/*.json` 全當字庫讀，第 8 課題目草稿已移到 `tools/lessons/`（`c9c8544`）。之後課程題目草稿不要放進 drafts。
- 還沒做：使用者抽查、部署、push。

### 2026-11-22 LangLoop 建立 GitHub 私人備份（Claude Code）

- `~/Codex/LangLoop` 推到私人儲存庫 https://github.com/Pawelsung/langloop（main，`origin` 已設定）。推送前掃過歷史：只有規格文件裡的 `sk-...` 佔位字，沒有真的密鑰；`.env*`、上傳檔、`data/projects`、`.audit` 都沒被追蹤。

### 2026-11-22 第 8 課 Passiv 擴充到 142 題、加入 B2（Claude Code 統籌、content-writer 撰寫、german-reviewer 校對，未部署）

- 49 → 142 題：原 7 範圍各 7 → 14 題；新增範圍 `clause`（從句裡的被動，B1）、`alternatives`（替代說法 man／sich lassen／sein＋zu／-bar，B1–B2）、`subjunctive`（虛擬式被動）、`modal-past`（情態動詞的過去被動，含從句雙不定式語序）、`participle`（分詞當形容詞），後三個全是 B2。程度 A2 15／B1 98／B2 29。
- 草稿與校對：`tools/lessons/lesson8-passiv-expansion.json`（撰寫），german-reviewer 獨立校對 93 題：答案全對、沒有第二個可接受選項；套用 15 條應改＋9 條選擇性修改（4 題過去式 A2→B1、state-13 說明、modal-past-7 時態、翻譯用語等）。使用者看過 `tools/lessons/lesson8-passiv-expansion-review.md` 後同意接入。
- 程式：`lesson8-passiv.ts` 型別加新範圍與 `'B2'`；`PassivTrainer` 新增「程度」篩選（全部／A2／B1／B2）；頁面 level 改 A2-B2。原 49 題 id 不變（測試鎖住），`german-lesson8-passiv-progress` 進度不受影響。
- 音檔：`npm run audio` 新增 93 段（Google TTS，約 4,300 字元）。
- 驗證：`npm test` 173 全過、建置通過；本機手機寬度選 B2 → 29 題、作答回饋與朗讀句正常、主控台無錯誤。
- 還沒做：部署、push。

### 2026-11-22 聽力卡片縮小、main 全部部署（Claude Code，已部署）

- 首頁聽力卡片改成一行（圖示、聽力練習、一行說明、開始聽），拿掉卡片上的「到 LangLoop 新增材料」（聽力頁裡有）。
- 使用者要求「全部處理好」：本機瀏覽器確認 Codex `cc079f8` 的第 1 課（Schritte B1.1 742 字、選字庫、我劃線的，主控台無錯誤、提示舊進度保留），之後從 main `4bc94f1` 乾淨建置並部署，`cc079f8` 已上線。真實帳號雲端同步仍未實測。
- 播放器預覽暫存檔 `src/pages/zz-player-preview.astro`、`src/components/_preview/` 仍在本 worktree（未追蹤、未部署）：刪除被確認提示擋下，需使用者自己刪。

### 2026-11-22 聽力頁「選擇材料」、手機首頁課程精簡清單（Claude Code，已部署）

- 聽力頁加「選擇材料」底部選單：列出 LangLoop 所有德文專案，打勾即放到聽力頁（LangLoop 新增 `GET /api/site/projects?all=1`、`PATCH /api/site/projects/[id]`，只能改自己的德文專案）。LangLoop commit `10652b0` 已部署 Vercel。
- 首頁：手機（<640px）課程改成一行一課的清單（`LessonRow`），整頁 2661px → 1140px，第 8 課從 2255px 移到 910px；桌面維持卡片。進度資料沒動。
- 驗證：網站 171／LangLoop 28 測試全過，兩邊建置通過；手機與桌面截圖確認；正式站假 token 回 401、PATCH 預檢通過。用使用者帳號實際勾選尚未實測。
- 部署方式同前：從正式站版本 `91ceccb` 加上本次 commit（cherry-pick 為 `b1d24ec`）建置部署；`cc079f8` 之後已於同日一起部署（見上一筆）。

### 2026-11-21 聽力頁、寫作與口說頁，串接 LangLoop（Claude Code，已部署聽力頁）

- **部署（使用者同意）**：LangLoop 建立 git（`ad4887f`），改動 commit 為 `1117722` 並 fast-forward 到 LangLoop 的 main，用 `npx vercel deploy --prod` 部署，另加 `.vercelignore` 排除本機上傳檔與截圖；正式站確認 `/api/site/projects` 沒 token 回 401、CORS 只給 german-astro-site.web.app。德語網站 commit `91ceccb`（基底 d97fa4f＝當時正式站），在暫時 worktree 從這個 commit 建置，`npx firebase-tools deploy --only hosting`；正式站 `/listening/` 200。**main 上 Codex 的 `cc079f8`（Schritte B1.1 字庫合併，標未部署）沒有一起部署。** 聽力頁已經使用者同意 fast-forward 合併進 main；main 已於 2026-11-22 整體部署。
- 播放器預覽用的 `src/pages/zz-player-preview.astro`、`src/components/_preview/` 在本 worktree 未追蹤、未部署，刪除需使用者同意。
- 新 worktree 沒有 `.env`（Firebase 設定，git 不追蹤），本機會無法登入；從主資料夾複製一份即可。
- **播放器照 LangLoop 重做（同日）**：使用者覺得整頁列句的版本不好用。`ListeningApp.jsx` 的 `Player` 改成 LangLoop 版面：中間大字單句、逐字亮起（用專案的 words 時間）、前後句小字、底部進度條／速度 0.5–1.25／上一句・播放・下一句／單句循環／全部字幕（全螢幕 dialog）、快捷鍵空白鍵・←→・R。樣式 `listen-*` 重寫。用暫時預覽頁看過桌面與手機版（預覽檔見上方部署說明）。
- **後續調整（同日）**：使用者決定先只做聽力播放。聽力頁拿掉跟讀錄音（`useRecorder`、`compareShadowing` 暫時沒有頁面使用）；首頁 LangLoop 卡片改成「聽力練習」橫卡，放在今日複習下面；寫作入口拿掉，`/writing` 仍可用網址打開，等使用者決定。已替使用者把 11/20 DW 新聞勾選「放到德語網站」（他在 LangLoop 已登入、同意測試）。

- 規格：`docs/listening-writing-spec.md`。德語網站新增 `/listening`（LangLoop 勾選「放到德語網站」的專案、逐句播放、單句循環、速度 0.75／0.9／1、點字存字、跟讀錄音與 AI 發音檢查）和 `/writing`（每週題目、打字或用說的、AI 批改附原因、重寫對照、存字）。首頁 LangLoop 卡片改成三個入口。只有 LangLoop 允許名單裡的帳號看得到，網站本身仍無額外費用。
- 新檔：`ListeningApp.jsx`、`WritingApp.jsx`、`LangLoopWordSheet.jsx`（兩頁共用的單字卡）、`hooks/useRecorder.js`、`lib/langloopClient.js`（所有 LangLoop 呼叫，`LangLoopCard` 也改用它）、`lib/listening.mjs`（斷字、字庫比對、跟讀比對，`tests/listening.test.mjs`）。`reviewBridge.js` 多了 `loadWordMatcher`、`addToReview`。樣式 `listen-*`、`write-*` 在 `global.css`，沿用 calm 版面、`picker-*`、`BottomSheet`。
- LangLoop（`~/Codex/LangLoop`，今天才建立 git，工作在分支 `listening-share`）：`/api/site/*` 六個路由、`proxy.ts` 放行帶 Bearer 的 `/api/site/*`、專案選單勾選框、migration 008（已經使用者同意套用到 Supabase）。
- 驗證：網站 `npm test` 163 全過、`npm run build` 通過；LangLoop `npm test` 28 全過、lint、build 通過；本機確認沒 token 時 401、CORS 只給 localhost:4321、未登入畫面正常。**登入後的流程還沒實測**：內建瀏覽器窗格無法完成 Google 登入。
- 還沒做什麼：登入後實測（播放、點字、跟讀、批改、iPhone 錄音）、介面檢查、兩邊 commit、部署（LangLoop 要先部署到 Vercel，網站才呼叫得到新 API）。本 worktree 基底是 d97fa4f，比 main 舊，合併前要先 rebase。

### 2026-11-20 第 1 課 Schritte B1.1 字庫合併與舊進度相容（Codex，未部署）

- 本輪小修正：移除劃線清單覆蓋課本課次的邏輯並補來源課次／標題／分類測試，確認 verrückt（b1_1_l01_w003）保留第 1 課（劃線來源為第 3 課），僅劃線新增字沿用劃線課次；重跑 apply-tags、build-site-data、npm test（166/166）、npm run build（10 頁）與 diff --check 通過，lexicon.graded.json 仍無 diff。修正後劃線字數 L1～L7：51、37、79、54、45、6、3（合計 275）。未做瀏覽器驗證，未 commit、push、部署、stash 或切分支。

- 「我的教材」改為 Schritte B1.1、課程筆記、A1-B1 Part 1 三個 preset。新增產物 `public/vocab/schritte-b1-1-merged.json`：完整字庫按冠詞＋原形去重為 459（原 460 的 das Mittel 重複），hidden 87 中 sich anstrengen 已存在，合計 545；劃線字再新增 197，總共 **742 字、275 個 underlined:true**。其餘明確標 false，依 Lektion 1～7 分組；課本 complete／hidden-advanced 已有的字保留原 lesson、lessonTitle、category，劃線來源只加 `underlined: true`；僅劃線清單新增的字使用 custom-lists 課次。篩選列沿用現有按鈕加入「我劃線的」，可與課次／模式／搜尋組合，無劃線字則隱藏。
- 產生流程：`merge-schritte.mjs` 提供去重與對照，`build-site-data.mjs` 從原始字庫及 custom-lists 經 graded 主字庫解析出的字詞產生新版字庫／三項 manifest，沒有手改產出內容。刪除獨立 public 劃線字庫，停止生成該檔；保留 `custom-lists.json` 作為劃線來源。其他舊 public 字庫（complete、enhanced、supplement、nouns、hidden-advanced、原 schritte-b1-1）仍是 build-lexicon／合併器輸入，故保留但不列入選單。
- 進度：`lesson1Words` 仍為 `deutschLernkartenDB_vPro`；UI `german-vocabulary-workspace-v1`、archive `german-vocabulary-library-v1`、wordKey 計算及統一 review store 格式／排程 key 都不變。每個詞保留先出現的舊 id／釋義，重複版本的 id／wordKey 存入 `legacyIds`／`legacyKeys`；`mergeVocabularyProgress` 對所有版本取最新時間戳進度（包含已清除錯誤／取消收藏），不改 review 排程；缺時間戳的舊備份以各進度欄位 max／收藏 OR 保守保留，不重複加總。無 id 的舊 nouns 亦可用原 wordKey 對應。
- 純函式 `migrateVocabularyUI` 將 enhanced／supplement／nouns／hidden-advanced／underlined 五種舊 preset 改為 schritte-b1-1，保留有效課次、篩選與模式，重設 index；underlined 來源強制 filter:underlined。初始化即套用；既有 default 或舊 preset 都會重新載入新版字庫並合併 archive 進度。同步事件帶回舊 words 時，用相同純進度合併函式重新補上新版內容／劃線標記，舊 words 先留存 archive。UI 與 archive 本來不在雲端同步資料中，雲端同步 words／review 的 key 無需轉換。
- 主字庫：先確認 build-lexicon 不會生成 batches 才執行。build-lexicon → apply-tags → build-site-data 後，`lexicon.graded.json` **4,598 筆完整內容逐位元不變**，`redirects.json`／ids.lock／batches 亦無 diff；draft 僅生成日期變動，已還原日期。apply-tags 將 graded canonical `schritte-b1-1` 清單改為新版對應，並更新 site/lists：742 舊字卡經既有 redirects 對應 **738 主字庫 ID**，四組詞形原本已合併。其餘歷史清單及個人劃線清單保留為相容檢視，不影響三項教材選單。
- 驗證：check-tags 9 批全過；npm test **166/166**；npm run build 10 頁成功；diff --check 通過。新增全舊字庫 id／wordKey 對應、無字消失、去重數量、275 劃線字與課次、三項 manifest、舊 preset 遷移冪等、雲端舊 id 回流／已清除狀態／review 排程保留、主清單對應測試。apply-tags／build-site-data 重跑 SHA-256 完全一致。
- 尚未驗證：實際瀏覽器／實體手機介面與真實帳號同步（依要求未啟動 dev server）。未新增詞義／例句／音訊，未 commit、push、部署、stash 或切分支。

### 2026-11-20 Schritte 6 與 B1.1 劃線字（Claude Code 統籌、Codex 撰寫、german-reviewer 校對，已部署）

- Schritte international Neu 6（B1.2）：PDF 文字層會吃掉 fi／fl 連字，改用 Vision OCR；`drafts/schritte6.json` 401 筆。
- 使用者在 Schritte 5 筆記版用紅筆劃線：手寫已平面化，沒有 PDF 註解物件。用帶座標的 Vision OCR（逐字框）＋紅色像素偵測判斷底線（腳本在暫存區，輸出在 `參考書籍/ocr/`）。紅色中文小註解會造成誤抓，所以清單排除 A1。`drafts/schritte5-underlined.json` 新增 68 筆；`tools/lexicon/custom-lists.json` 新增清單「Schritte B1.1｜我在課本劃線的字」275 字（第 1 課 → 我的教材），由 apply-tags／build-site-data 一併產生 `public/vocab/schritte-b1-1-underlined.json`。
- 三批都經獨立校對並套用；Gesundheitssprechstunde、Lottoziehung、antigrün 設 noPush。音檔 931 段。主字庫 4,129 → 4,598 筆。`npm test` 158 全過；本機瀏覽器確認清單出現在「我的教材」、字卡正常。
- 還沒做什麼：使用者抽查；劃線偵測準確度約七成，可能漏抓或多抓。

### 2026-11-20 Schritte 6 校對套用與劃線清單清理（Codex，未部署）

- 套用兩份獨立 Schritte 6 校對表全部 43 條及使用者指定存疑項，修改 47 筆／58 欄位；401 筆不變，A2 65、B1 322、B2 14。其餘存疑維持原樣，詳見 schritte6-notes「校對結果」。
- 個人劃線清單排除主字庫 A1 共 108 IDs，剩 275（L1 53、L2 36、L3 86、L4 58、L5 40、L6 2）。更新 manifest、清單產物、總數／分課測試並斷言無 A1；未改 schritte5-underlined.json。主字庫仍 4,598，所有 ID 保留；練習池 A1 846、A2 1291、B1 1858、B2 179。
- check-drafts 全 9 檔 ✓（為指定 Geschirrspüler 釋義加精確同義詞提示例外）；apply-tags／build-site-data 成功；npm test 157/158，唯一 audio-coverage 缺音檔為預期；build 成功 10 頁；diff --check 通過。
- 下一步：使用者抽查 Schritte 6；Schritte B1.1 新詞仍待另輪獨立校對。未產生音檔、commit、push、部署、stash 或切分支；其他 worktree 的未提交交接文件未觸碰。

### 2026-11-20 Schritte B1.1 紅筆劃線字與個人清單（Codex，未部署，待校對）

- 新增 `tools/lexicon/drafts/schritte5-underlined.json` **68 筆**（A1 1、A2 16、B1 48、B2 3），含 missing 還原 52 詞與 known 子字串誤判缺口 16 詞；釋義、德中例句自行撰寫。未複製 repo 外 OCR／課文，未改 `schritte6.json`。
- 個人清單 `schritte-b1-1-underlined` **383 IDs**：L1 86、L2 49、L3 113、L4 80、L5 52、L6 3；依掃描頁尾實際課次、首次出現去重。643 來源字形整理為收錄 383、重複 45、功能詞 141、其他排除 74。完整原形規則、排除及存疑項見 `tools/lexicon/drafts/schritte5-underlined-notes.md`。
- 新增可維護來源 `tools/lexicon/custom-lists.json`；apply-tags 合併至 lists.graded，build-site-data 同步輸出 site 清單與 public 字庫；第 1 課字庫／範圍選單可選「Schritte B1.1｜我在課本劃線的字」，沿用現有分課介面。沒有改 UI 或瀏覽器獨立介面審查。
- 主字庫 4,530→4,598，原 4,530 筆內容及 ID 全保留，ids.lock 僅增 68。check-drafts 全 9 檔 ✓；apply-tags／build-site-data 成功；npm test 157/158，唯一 audio-coverage 預期失敗；build 成功 10 頁；audio dry-run 11,012 段、缺 931 段／29,179 字元。新增清單 ID／去重／功能詞／選單及產物一致性測試。
- 未產生音檔、commit、push、部署、stash 或切分支。尚待獨立德文校對、使用者對照紅筆抽查（特別 Bauten、政治評論詞與既有 sich erfüllen 的非反身用法），再核准音檔與部署。另一 Claude worktree 的交接檔原有未提交修改，未碰觸。

### 2026-11-20 Schritte international Neu 6（B1.2）補字草稿（Codex，未部署，待校對）

- 撰寫角色完整處理 repo 外 1,209 個候選字形，新增 `tools/lexicon/drafts/schritte6.json` **401 筆**：A2 66、B1 334、B2 1（bürgerschaftlich，字表教到的正式公民參與用語）。釋義及德中例句自行撰寫，未複製課本或原候選清單進 repo。
- 473 來源字形對應 401 新詞；其他排除 682（專名 305、低優先／透明組合 130、英文圖庫／OCR 雜訊 100、數字 82、教材文法術語 65），還原後已有 54（39 原形）。完整互斥索引、分級理由與待校對用法見 `tools/lexicon/drafts/schritte6-notes.md`。
- 指定腳本生成主字庫 4,129→4,530、練習池 3,707→4,108；原有 4,129 筆整筆內容與 ID 全部保留，ids.lock 只新增 401 行。固定測試數更新 A1 845、A2 1276、B1 1822、B2 163。
- 驗證：check-drafts 全 8 檔 ✓；apply-tags／build-site-data 成功；npm test 156/157，唯一 audio-coverage 缺音檔失敗為預期；build 成功（10 頁）；audio dry-run 共 10,877 段、待產生 796 段／24,862 字元；diff --check 通過。沒有產生音檔、commit、push、部署、stash 或切分支。
- 尚待另一角色／另一次獨立德文校對、使用者抽查，再經核准產生音檔與部署。優先確認 bürgerschaftlich、Litfaßsäule 及地域飲食詞分級，Virus／Tonne／Folie／treten 多義與三形。本次沒有兼任獨立校對。另一 Claude worktree 的交接檔原有未提交修改，未碰觸。

### 2026-11-20 課本 OCR 與補字（Claude Code 統籌、Codex 撰寫、german-reviewer 校對，已部署）

- 用 macOS Vision（Swift 小程式，暫存區）把 `參考書籍` 的掃描檔 OCR，輸出在 `參考書籍/ocr/`（repo 外、不進 git；課本內容不可提交）。兩個 Schritte PDF 是同一本；Schritte B1.1 字表原本就已收錄，B1.2（Schritte 6）資料夾裡沒有。
- 第一輪：Menschen A2.1／A2.2 的 Lernwortschatz 與字表 → `drafts/menschen-a2.json` 247 筆。第二輪：課本全文逐字比對 → `drafts/textbook-fulltext.json` 865 筆（主字庫原本缺 bekommen、natürlich、genug 等基本字）。主字庫 3,017 → 4,129 筆。
- 兩輪都經獨立校對（第一輪 18 項、第二輪約 85 項＋存疑項）並全數套用；音檔 2,209 段已產生。
- 還沒做什麼：使用者抽查；全文比對只收出現 2 次以上的字形。

### 2026-11-20 課本全文獨立校對意見套用（Codex，未部署）

- 四組獨立校對表的 85 條意見（錯誤 10、不自然 33、建議 42）全部套用，加上使用者指定存疑項，共修正 97 筆／123 欄位；865 筆總數不變。詳細分組統計及保留的存疑項見 `tools/lexicon/drafts/textbook-fulltext-notes.md`「校對結果」。
- 只在本 worktree 修改；graded／site 由指定腳本生成。四個未上線改名詞條的舊鎖 besonder、das-aupair、der-verdaechtiger、der-hotelangestellter 移除，由 apply-tags 加入新 ID；沒有 redirect，其餘既有 ID 保留。
- 驗證：check-drafts 全 7 檔 ✓、apply-tags／build-site-data 成功；npm test 156/157，唯一 audio-coverage 缺音檔為預期；build 成功（10 頁）。固定程度數更新 A1 845、A2 1210（B1 1488、B2 162 不變）。逐欄比對校對表及 ID 保留檢查、diff --check 通過。
- 尚待使用者抽查、核准後音檔生成／部署；未 commit、push、部署、stash、切分支或產生音檔。另一 worktree 的交接檔有未提交修改，未碰觸。

### 2026-11-20 課本全文補缺第二輪（Codex 撰寫，未部署）

- 完整檢視 repo 外 OCR 高頻未知字形 2,560 筆，未複製原清單／OCR 進 repo。新增 `tools/lexicon/drafts/textbook-fulltext.json` **865 筆**：A1 146、A2 392、B1 327、B2 0，釋義與德中例句自行撰寫。依最早對應字形的出現次數排序。
- 1,051 個來源字形對應本輪 864 個原形／說法，另補 in Ordnung。排除 1,509：專名 530、較專門／低優先／透明組合 380、教材文法術語 198、英文品牌圖庫／OCR 雜訊 166、還原後已有 146（117 個既有詞條）、規則數字 82、待確認 7。全清單分類索引、疑慮與校對重點見 `tools/lexicon/drafts/textbook-fulltext-notes.md`。
- 依使用者要求生成 graded／site：主字庫 3264→4129，練習池 2842→3707；保留原有 3264 個 id 與原形，不改儲存格式。固定測試字數改為 A1 855、A2 1200、B1 1488、B2 162。
- 驗證：check-drafts 全 7 檔 ✓、check-tags 全 9 批 ✓；apply-tags／build-site-data 成功；npm test 157 項中 156 通過，唯一缺音檔 audio-coverage 為預期；build 成功（10 頁）；diff --check 通過。audio dry-run：總文字 10081 段，待產生 **2209 段、56751 字元**，包含上一輪未生成音檔。沒有產生音檔、commit／push／部署／stash／切分支。
- 協作注意：本次沒有寫入 `menschen-a2.json`，但執行途中觀察到該檔出現其他工作修改；保留不覆蓋、不回復。衍生資料包含生成時的工作區內容；不要把該檔現有 diff 歸因於本輪新增。另一 Claude worktree 的交接檔原先也有未提交改動，未動對方檔案。
- 已完成：865 筆的獨立德文校對並套用（見上筆紀錄）。尚待使用者抽查、核准後音檔生成／部署。待確認來源字形：Mark、Specht、Brudler、Timbel、Mönchen、Losung、Obei。撰寫者沒有兼任獨立校對。

### 2026-11-20 Menschen A2 字表補缺草稿（Codex 撰寫，未部署）

- 僅在 `codex-menschen-vocab` worktree／`codex/menschen-vocab` 工作。逐筆篩選 repo 外 OCR 候選 311 筆，以新增前 `lexicon.graded.json` 的 word／variants 及 `lexicon.draft.json` 去重，統一 sich、可分符號、大小寫及 Umlaut 轉寫；未複製原候選清單進 repo。
- `tools/lexicon/drafts/menschen-a2.json` 新增 247 筆自行撰寫的釋義、德中例句及動詞變化：A1 29、A2 157、B1 61。排除 64 筆：專名／品牌／地名等 5、OCR 殘字／截斷 7、還原後已有 3、文法術語 1、較專門／低優先／地域用語等 48。明細與疑慮見 `tools/lexicon/drafts/menschen-a2-notes.md`。
- 明確還原 Ol→Öl、gartnern→gärtnern；hinte→hinten 為待確認推測。spricht→sprechen、lemen→lernen、uro→Euro（推測）還原後已有。可分動詞移除 •，另以 verb.note 標示。
- 依本次使用者明確要求執行 apply-tags／build-site-data，主字庫 3017→3264、練習池 2595→2842；原有 id 全數保留。`tests/vocab-levels.test.mjs` 固定數更新為 A1 709、A2 808、B1 1161（B2 162）。未改儲存格式。
- 驗證：check-drafts 247 筆 ✓、check-tags 通過；311 筆完整分類與新增前主字庫正規化去重斷言通過；`npm test` 157 項中 156 通過，唯一失敗為缺新增音檔的 audio-coverage（依任務要求預期）；`npm run build` 成功（10 頁）；`git diff --check` 通過。
- `npm run audio -- --dry-run`：總文字 8362 段，待產生 **490 段、12749 字元**；未產生音檔，未 commit／push／部署。
- 尚未完成：所有 247 筆的獨立德文校對、使用者抽查、核准後音檔生成及部署。校對特別注意 hinte 還原、Pfund 單位、程度邊界、疑問代副詞詞性及動詞助動詞說明。本次撰寫者沒有兼任獨立校對。

> 2026-11-19 以前的進度紀錄搬到 `docs/handoff-archive/2026-10-24_to_2026-11-19.md`。
