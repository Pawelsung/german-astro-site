# Codex 任務單：主字庫例句補中文、重寫截斷例句

工作目錄：`/Users/paulsung/Codex/german-astro-site/.claude/worktrees/codex-lexicon-zh`（分支 `codex/lexicon-zh`）。只在這個目錄裡改檔案。開始前讀 `AGENTS.md`、`docs/AI_HANDOFF.md` 最上方幾筆紀錄、`.claude/agents/content-writer.md`（你擔任「撰寫」角色，照它做，忽略開頭的 tools、model 設定）。

## 背景

複習頁（/review）讀的是主字庫 `src/data/lexicon/site/*.json`，它由兩支腳本產生：

1. `node tools/lexicon/apply-tags.mjs`：從各字庫、`tools/lexicon/tags/`、`tools/lexicon/corrections.json`、`tools/lexicon/examples/*.json` 組出 `src/data/lexicon/lexicon.graded.json`。
2. `node tools/lexicon/build-site-data.mjs`：從 graded 產生 `src/data/lexicon/site/*.json` 和 `public/vocab/schritte-b1-1-merged.json`。

目前重跑這兩支腳本會得到和已 commit 完全相同的檔案。**不要直接改 `lexicon.graded.json` 或 `site/*.json`**，所有修正都寫進 `tools/lexicon/corrections.json`，再重跑兩支腳本。先讀 `apply-tags.mjs` 弄清楚 `corrections.json` 裡 `example`、`meaning` 兩個鍵的格式（`example` 是 `{ id: { de, zh } }`，會整個取代該詞條的例句）。

## 要做的事

1. **補中文翻譯**：`lexicon.graded.json` 裡第一句例句有德文、但 `zh` 是空字串的詞條，目前約 422 筆（A1 144、A2 143、B1 100、B2 33、C1 2）。為每一筆寫中文翻譯，德文原句不動，寫進 `corrections.json` 的 `example`（`de` 照抄原句）。
2. **重寫截斷的例句**：下面 20 筆的例句是從課本或音檔截下的片段（開頭或結尾是 `...`，或從小寫字開始）。AGENTS.md 規定例句不可抄錄教科書。為每一筆**自己寫一句完整、自然的新德文例句**加中文翻譯，寫進 `example`：
   aussergewoehnlich、die-behauptung、einmalig、fit-halten、der-gerichtsprozess、die-homepage、die-identitaet、null-bock、passend、die-perspektive、der-preisnachlass、der-rechtsanwalt、das-schriftsystem、der-senior、sich-verstaendigen、die-staffel、der-tipp、die-unterlagen、verpassen、wertvoll
   做完再掃一次全部例句，若還有同類截斷片段（開頭 `...`／`…`，或明顯沒頭沒尾），一併重寫，並在最後的報告列出。
3. **釋義小修**（寫進 `corrections.json` 的 `meaning`）：
   - der-see：兩筆釋義「湖」「湖泊」合併成一筆「湖；湖泊」。
   - die-wohngemeinschaft：合併成「合租公寓；共同居住」。
   - der-auszubildende：刪掉帶語法註記的第二筆「男性學徒／受訓者（形容詞名詞化）」，只留「學徒；受培訓者」。
   - dunkel：「暗的；深色的」。

## 寫作規則

- 中文用台灣用語和全形標點（例：公車、計程車、捷運、網路、軟體、影片、冰箱、公尺、公斤）。翻譯要自然，不要逐字直譯。
- 新德文例句：完整句子、句尾有標點、包含該詞條的字（測試會檢查詞根）、程度不超過詞條的 `level`、內容日常，不要寫「學德文、上課、這個字」這類樣板句。
- 不要改任何詞條的 id、單字、冠詞、複數、程度。

## 完成前

1. `node tools/lexicon/apply-tags.mjs`，再 `node tools/lexicon/build-site-data.mjs`。
2. `npm test`。如果只有「every text the site can read aloud has a recording on disk」失敗，而且缺的都是你新寫的德文例句，這是預期的：音檔需要網路，由 Claude Code 之後補，**不要執行 `npm run audio`**。其他測試都要通過。
3. `git diff --stat` 確認只動了 `tools/lexicon/corrections.json`、`src/data/lexicon/lexicon.graded.json`、`src/data/lexicon/site/*.json`；`public/vocab/` 不應有變動。
4. **不要 commit**，改動留在工作目錄。

## 最後的報告（用繁體中文）

- 補了幾筆翻譯、重寫了幾句、改了幾筆釋義。
- 20 句重寫的新例句全部列出（id、德文、中文）。
- 你沒把握的翻譯或例句另外列出。
- 測試結果。
