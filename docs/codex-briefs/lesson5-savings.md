# Codex 任務單：第 5 課「省錢」句分散情境

工作目錄：`/Users/paulsung/Codex/german-astro-site/.claude/worktrees/codex-lesson5-savings`（分支 `codex/lesson5-savings`）。只在這個目錄裡改檔案。開始前讀 `AGENTS.md`、`.claude/agents/content-writer.md`（你擔任「撰寫」角色，照它做，忽略開頭的 tools、model 設定），以及上一輪的任務單 `docs/codex-briefs/lesson5-contexts.md`（規則相同，這次範圍小很多）。

## 背景

第 5 課題庫 `src/data/connectors-question-bank.json` 是唯一的資料來源，**不要執行 `tools/build-lesson5-data.mjs`**。上一輪把例句從「學德文」換成生活情境之後，「Ich spare Geld」（我省錢）這個句子在 lc5-q060、q078、q105、q139、q141、q153、q155、q170 等題反覆出現，學習者會覺得重複。

## 要做的事

1. 找出句子內容是「省錢」的題目（用 `Geld sparen`、`spare … Geld` 這類說法的都算）。
2. 只保留其中兩題用省錢，其餘每一題換成不同的目的或方法，例如：準時到、保持健康、找到房子、照顧小孩、準備旅行、看醫生、學會做菜、和鄰居相處。不同題之間不要再重複同一個情境。
3. 每一題**考的東西完全不變**：同一個連接詞或結構（um … zu、damit、indem、sodass、deshalb 等）、同一種語序、同一個錯誤類型、同樣的程度。
4. 同一題的相關欄位一起改、彼此一致（`sentenceWithBlank`、`wrongSentence`、`answer`、`acceptedAnswers`、`sampleAnswer`、`sourceSentence`、`tokens`、`answerText`、`blanks`、`fullAnswer`、`explanationZh`、中文題幹）。先讀 `src/components/ConnectorTrainer.jsx` 的 `isAnswerCorrect`、`getAnswerText` 弄清楚判分。
   - 排序題：`tokens` 和 `answer` 同一組詞塊、只能有一種排法。
   - 改錯題：`wrongSentence` 真的錯、錯在考點上；其他同樣正確的改法放進 `acceptedAnswers`。
   - 選擇題：干擾選項放進新句子仍然錯，不能有第二個正解。
   - um … zu 和 damit：主詞相同用 um … zu，主詞不同才用 damit（本課解說一再這樣教，不要寫出互相矛盾的句子）。
5. 不要改任何題目的 `id`、`type`、`moduleId`、`level`，題目數量和順序。

## 寫作規則

- 德文自然，程度不超過題目的 `level`；自己寫，不抄課本。
- 中文用台灣用語和全形標點。

## 完成前

1. `npm test`。只有「every text the site can read aloud has a recording on disk」失敗、而且缺的都是你新寫的句子，是預期的；**不要執行 `npm run audio`**。其他測試都要通過。
2. `git diff --stat` 確認只動了 `src/data/connectors-question-bank.json`。
3. **不要 commit**。

## 最後的報告（用繁體中文）

改過的題目全部列出：id、題型、原句、新句，以及保留省錢的是哪兩題。你沒把握的句子另外列出。
