# Codex 任務單：第 5 課例句換成生活情境

工作目錄：`/Users/paulsung/Codex/german-astro-site/.claude/worktrees/codex-lesson5-contexts`（分支 `codex/lesson5-contexts`）。只在這個目錄裡改檔案。開始前讀 `AGENTS.md`、`docs/AI_HANDOFF.md` 最上方幾筆紀錄、`.claude/agents/content-writer.md`（你擔任「撰寫」角色，照它做，忽略開頭的 tools、model 設定）。

## 背景

第 5 課（連接詞與語序）的題庫是 `src/data/connectors-question-bank.json`。它是唯一的資料來源：`tools/build-lesson5-data.mjs` 已經過時，**不要執行它**，會把題庫改壞。

題庫裡有德文句子的題目約 121 題，其中約 58 題的句子在講「學德文、文法、動詞、規則、例句、課程」本身，例如 *Darum markiere ich zuerst das Verb.*、*Die Regel ist einfach. Jedoch machen viele Lernende denselben Fehler.*。文法沒錯，但情境太單一。

## 要做的事

1. 找出句子內容在講學德文、文法、規則、課程、考試、例句、單字的題目，改寫成日常、工作、旅行、購物、看醫生、租屋、家人朋友等情境，各種情境分散使用。改完後，講「學語言」的句子不超過全部的 15%。
2. 每一題**考的東西完全不變**：同一個連接詞、同一種語序（倒裝、動詞放最後等）、同一個錯誤類型（改錯題）、同樣的程度。
3. 一題裡所有相關欄位要一起改、彼此一致。依題型不同，可能有：`sentenceWithBlank`、`wrongSentence`、`answer`、`acceptedAnswers`、`sampleAnswer`、`sourceSentence`、`promptDe`、`tokens`、`answerText`、`options`、`blanks`、`pairs`、`explanationZh`、翻譯或中文題幹。改之前先讀 `src/components/ConnectorTrainer.jsx` 的 `isAnswerCorrect`、`getAnswerText` 和各題型的輸入元件，弄清楚每種題型用到哪些欄位、怎麼判分。
   - 排序題（`order_words`）：`tokens` 和 `answer` 用同一組詞塊，而且**只能有一種正確排法**（例如不要同時放 besser、Deutsch 這種可以互換位置的詞）。
   - 改錯題（`error_correction`）：`wrongSentence` 必須真的錯，錯在本題要考的地方；若有其他同樣正確的改法，放進 `acceptedAnswers`。
   - 選擇題：干擾選項放進新句子後必須是錯的，不能有第二個正解。
4. **不要改**：任何題目的 `id`、`type`、`moduleId`、`level`，題目的數量和順序，題庫最上方的 meta 與模組說明。
5. 2026-11-27 才校對過的 `lc5-q013`、`q038`、`q040`、`q041`、`q073`、`q123`、`q128`、`q132`、`q139` 若在範圍內可以改情境，但要保留它們的 `acceptedAnswers` 設計。

## 寫作規則

- 德文要自然，像母語者會說的話；程度不超過題目的 `level`。
- 中文用台灣用語和全形標點。
- 自己寫句子，不要抄課本。

## 完成前

1. `npm test`。如果只有「every text the site can read aloud has a recording on disk」失敗，而且缺的都是你新寫的句子，這是預期的：音檔需要網路，由 Claude Code 之後補，**不要執行 `npm run audio`**。其他測試都要通過。
2. `git diff --stat` 確認只動了 `src/data/connectors-question-bank.json`。
3. **不要 commit**，改動留在工作目錄。

## 最後的報告（用繁體中文）

- 改了幾題，各情境大約幾題。
- 改過的題目全部列出：id、題型、原句、新句。
- 你沒把握的句子另外列出。
- 測試結果。
