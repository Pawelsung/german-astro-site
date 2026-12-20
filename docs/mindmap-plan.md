# 主題心智圖 規劃書

> 2026-12-20 Claude Code 撰寫，使用者已確認。M1、M2 和首頁入口已完成；實作和這份規劃不同的地方以 `tools/mindmap/README.md` 和 `docs/AI_HANDOFF.md` 的進度紀錄為準（限制是 3–6 組、12–40 字；沒有 `tone` 欄位；加入複習用新的 `learnFromMap()`，不是 `addToReview()`）。

## 目標

學新字時先看到整組字的關係，再進今日複習。心智圖是「學新字的第一站」和「複習前的總覽」，不取代今日複習。

## 範圍

**做**

- 16 個主題的心智圖：food、home、daily、travel、people、work、school、health、shop、leisure、media、nature、city、feel、society、time。
- 每張圖 4–6 組、每組最多 7 個字、整張 20–40 個字。字庫裡 A1–B1 可推送的字約 3,100 個（扣掉 general、grammar），估計 70–90 張圖。
- 節點依今日複習的紀錄顯示掌握程度（沒學過／學習中／已熟）。
- 「把這張圖不會的字加入今日複習」按鈕。
- 遮住中文的自測模式（試作已有）。
- 首頁入口與主題清單頁。

**不做**

- 不新增釋義或例句：圖只引用主字庫的詞條 id，內容全部來自字庫。
- 不收字庫以外的字，不為了填滿圖而補冷門字。
- general、grammar 兩個主題不畫圖（沒有語意分組可言）。
- 不改進度的儲存格式：掌握程度讀現有的 `gw-review-v1`，加入複習用現有的 `addToReview()`。

## 里程碑

| 階段 | 內容 | 誰做 | 完成條件 |
| --- | --- | --- | --- |
| M1 引擎 | 試作頁改成通用頁 `/mindmap/[slug]` 和清單頁 `/mindmap`；圖的資料格式與檢查腳本；掌握程度上色；加入今日複習；平板版面；版面能排 4–6 組 | 主工作階段 | Küche 圖在新引擎上和試作一樣能用；`npm test` 通過 |
| M2 內容試跑 | food、home、daily 三個主題的全部圖 | content-writer ×3 並行，一個主題一個檔 | 檢查腳本通過；german-reviewer 校對分組名稱；使用者抽查 |
| M3 內容鋪開 | 其餘 13 個主題 | content-writer 並行（一批 4–5 個），german-reviewer 另外校對 | 同 M2 |
| M4 上線 | 首頁入口；ux-reviewer 檢查；release-checker；更新交接文件 | 主工作階段＋檢查代理 | 檢查沒有嚴重問題；問過使用者才部署 |

M2 做完會停下來給使用者看，確認分組品質再進 M3。

## 資料格式

每個主題一個檔 `src/data/mindmaps/<topic>.mjs`，匯出多張圖：

```js
{ slug: 'kueche', topic: 'home', center: 'die-kueche',
  branches: [{ tone: 'sky', de: 'Geräte', zh: '電器', hub: null, words: ['der-kuehlschrank', …] }] }
```

檢查腳本（放進 `npm test`）：每個 id 都在字庫且為 A1–B1、同一張圖不重複、4–6 組、每組 2–7 個字、`tone` 是七種色之一、slug 不重複。另外回報每個主題有多少字沒被任何圖收進去。

## 風險

| 風險 | 對策 |
| --- | --- |
| 分組名稱（Geräte、Zutaten 這類）是新寫的德文 | 由 german-reviewer 獨立校對，寫的代理不自己校 |
| 抽象主題（feel、society）不好分組 | M2 先做具體主題；抽象主題改用「情境」分組，分不好的字寧可不收 |
| 長字或 6 組排不下 | M1 的版面在 1180px 和 1440px 都用最長的字測過 |
| 多個代理同時寫 | 一個主題一個檔，不共用檔案 |
| 字庫重建後 id 變動 | 檢查腳本會擋下不存在的 id |

## 驗收

- `npm test` 全過（含新檢查腳本），`npm run build` 成功。
- 375px、768px、1280px，淺色與深色，各看過至少兩張圖，沒有橫向溢出。
- 加入今日複習後，`/review` 真的出現那些字。
- 掌握程度上色和 `/review` 的紀錄一致。

## 不會動到的東西

Firebase 方案與規則、進度儲存格式、既有課程頁。不產生執行費用。
