# Codex 任務單：全站答題回饋去色相、合併兩套對錯色

工作目錄：`/Users/paulsung/Codex/german-astro-site/.claude/worktrees/codex-feedback-neutral`（分支 `codex/feedback-neutral`）。只在這個目錄裡改檔案。開始前讀 `AGENTS.md`、`docs/AI_HANDOFF.md` 的「顏色規則」「動態規則」「共用答題回饋模組」和最上方幾筆紀錄，以及設計依據 `docs/reviews/2026-11-27-design-options.md` 第一節「方案二」。

## 目標

答對、答錯不再靠整塊綠底、紅底表示，改成**中性底＋有色的圖示＋文字**；全站只留一套對錯色。這是冠詞色方案的第二步，第一步（第 1 課冠詞題）已完成，做法可以參考 `src/styles/global.css` 裡 `.vocab-answers button.g-btn.is-correct` 那幾條和 `VocabularyTrainer.jsx` 的冠詞按鈕。

## 要做的事

1. **一套對錯色**：目前有 `--good-*`／`--bad-*`（`:root` 與 `:root.dark`）和 `--calm-good`／`--calm-bad`（`:root` 的 calm 區塊與 `.dark`）兩套。
   - 對錯的主色定為：答對淺色 `#1f7a4d`、深色 `#7fdcab`；答錯淺色 `#b42d45`、深色 `#fb9db0`。
   - `--good-strong`、`--bad-strong` 改用這組值，並補上目前沒有的深色值。
   - `--calm-good`、`--calm-bad` 改成指向 `--good-strong`、`--bad-strong`（寫 `var(...)`），不再各自寫色碼。
   - `-soft`／`-tint` 這類淡底變數可以保留給其他用途，但答題回饋不要再用它們當整塊底色。
2. **回饋卡**（答題後出現的說明區）一律中性底（`--surface-soft` 或 calm 版面既有的中性底），標題前有圖示（lucide 的 `CheckCircle`／`XCircle`，顏色用對錯主色），標題文字維持現有用語（「答對了」「正確答案：…」「正確答案如下」）。涵蓋：
   - 第 1 課 `.vocab-feedback`（`VocabularyTrainer.jsx` 回饋區目前沒有圖示，要加）。
   - 第 2–9 課共用的 `.lc-feedback`（`src/components/lesson/ChoiceCard.jsx`）、第 3 課拼寫（`IrregularVerbTrainer.jsx` 的 `TypingCard`）、第 5 課（`ConnectorTrainer.jsx` 的 `BuildCard`）。
3. **選項按鈕**作答後：中性底。正解是對錯主色的**實線**框加打勾圖示；選錯的是**虛線**框加叉叉圖示；其他選項維持目前的樣子。涵蓋 `.lc-option[data-state]`（`ChoiceCard.jsx`）和第 1 課詞性題 `.vocab-answers button.is-correct`／`.is-wrong`。不要讓按鈕在作答後變寬或換行（第 1 課冠詞題就是靠 `flex: 1 1 0; min-width: 0` 和小字換行解決的）。
4. 字卡翻牌的「記住了／還不熟」戳章、寫作頁的差異標示若用到對錯色，改用新的同一套變數即可，版面不用改。

## 規則（`npm test` 會檢查）

- 元件裡不寫色碼、不用 Tailwind 編號色、不寫 `.dark` 覆寫；`global.css` 的色碼只能出現在變數那一行。
- 動畫只用既有的 `fx-*` class 和 `--motion-*` 時間；`fx-correct`（偽元素蓋章）和 `fx-wrong`（短搖頭）保留。
- 答題邏輯、鍵盤快捷鍵、`data-answer-option`、`answerCue` 都不要動。
- 只改 `src/styles/global.css` 和 `src/components/` 底下的檔案，不要動 `src/data/`、`public/`。

## 完成前

1. `npm test` 全部通過，`npm run build` 成功。
2. **不要 commit**，改動留在工作目錄。

## 最後的報告（用繁體中文）

- 改了哪些檔案、各做了什麼。
- 舊的 `--good-*`／`--bad-*`／`--calm-*` 變數各自現在指向什麼，有沒有刪掉哪個（刪之前確認全站沒有地方再用）。
- 你沒能確認的地方（例如深色下的對比），讓之後實際操作檢查的人知道要看哪裡。
