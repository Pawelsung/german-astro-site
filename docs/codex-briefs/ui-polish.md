# Codex 任務單：介面次要項目

工作目錄：`/Users/paulsung/Codex/german-astro-site/.claude/worktrees/codex-ui-polish`（分支 `codex/ui-polish`）。只在這個目錄裡改檔案。開始前讀 `AGENTS.md`、`docs/AI_HANDOFF.md` 的「顏色規則」「動態規則」「共用答題回饋模組」和最上方幾筆紀錄。這個網站主要在手機上用，每一項都以 375px 寬為準。

## 要做的事

1. **作答後選項不再消失**（`src/components/lesson/ChoiceCard.jsx`）
   - 現在作答後只留正解和選中的兩個選項，其他的被移除，卡片縮短、回饋卡往上跳。
   - 改成四個選項都留在原位：正解和選中的照現在的樣式（實線、虛線框加勾叉），其他選項變淡（降低對比，例如用 `--calm-muted` 文字、`--calm-line` 框），保持 `disabled`。
   - 選項的位置、大小在作答前後都不能變；回饋卡出現在選項下方。
   - 原本程式註解說移除選項是為了騰出空間給解說，改完後確認手機上回饋卡仍會自動捲進畫面（`useRevealOnShow` 已在用）。
2. **句中填入的正解不再是綠底**（`src/styles/global.css` 的 `.lc-filled`）
   - 這是答題後填進句子空格的正解文字，不是對錯回饋。改成中性的強調：例如粗體加 `--calm-accent` 底線或淡色底（從現有變數挑），淺色、深色都要清楚。
3. **結算畫面按鈕不被錯題清單推走**（`src/components/lesson/LessonApp.jsx` 的 `phase === 'result'` 區塊、`global.css` 的 `.lf-mistakes`）
   - 錯題多（8 題以上）時，「再來一輪」等按鈕被推到畫面下方要捲動才看得到。
   - 改法擇一：錯題清單限制高度並可在內部捲動；或把錯題清單放到按鈕下面。主要按鈕「再來一輪」在 375×812 的畫面上要不用捲動就看得到。
4. **第 1 課手機上的模式切換佔兩列**（`src/components/VocabularyTrainer.jsx` 的 `.vocab-tabs`，`global.css` 裡 `.vocab-tabs` 有好幾條規則，含 `.calm-page .vocab-tabs` 的 media query）
   - 7 個模式（字卡、中→德、填空、冠詞、聽寫、詞性、字典）在手機排成 4＋3 兩列，加上旁邊的設定鈕，題目被擠到折線以下。
   - 改成手機上單列、可左右滑動（`overflow-x: auto`，隱藏捲軸，按鈕不換行、不縮到小於 44px 高），目前選中的模式要捲進可見範圍。桌面寬度維持一列。
   - 確認觸控目標至少 44×44px。

## 規則（`npm test` 會檢查）

- 元件裡不寫色碼、不用 Tailwind 編號色、不寫 `.dark` 覆寫；`global.css` 的色碼只能出現在變數那一行。
- 動畫只用既有的 `fx-*` class 和 `--motion-*` 時間。
- 答題邏輯、鍵盤快捷鍵（`1`–`9` 選答案、`Enter` 下一題）、`data-answer-option`、`answerCue`、儲存格式都不要動。
- 只改 `src/styles/global.css` 和 `src/components/` 底下的檔案。

## 完成前

1. `npm test` 全部通過，`npm run build` 成功。
2. **不要 commit**，改動留在工作目錄。

## 最後的報告（用繁體中文）

- 每一項改了哪些檔案、怎麼改。
- 你沒能確認的地方（例如手機實際畫面、深色），讓之後實際操作檢查的人知道要看哪裡。
