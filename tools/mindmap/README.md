# 主題心智圖：分組規則

給負責分組的人或代理看。規劃在 `docs/mindmap-plan.md`。

## 要做什麼

把主字庫一個主題裡 A1–B1 的字，分成多張心智圖。每個主題一個檔：`src/data/mindmaps/<topic>.mjs`。只能寫自己那個主題的檔，不要動別的檔。

```
node tools/mindmap/list-topic.mjs <topic>            # 列出這個主題的字（id、程度、詞性、是否可推送、德文、中文）
node tools/mindmap/check-maps.mjs                    # 檢查全部的圖
node tools/mindmap/check-maps.mjs --missing <topic>  # 這個主題還沒被任何圖收進去的可推送字
```

## 格式

```js
export default [
  { slug: 'kueche', de: 'Küche', zh: '廚房', center: 'die-kueche',
    branches: [
      { de: 'Geräte', zh: '電器', words: ['der-kuehlschrank', 'der-herd'] },
      { de: 'Geschirr', zh: '碗盤杯具', hub: 'das-geschirr', words: ['der-teller', 'die-tasse'] }
    ] }
];
```

| 欄位 | 說明 |
| --- | --- |
| `slug` | 網址用，小寫英數和連字號，ä→ae、ö→oe、ü→ue、ß→ss。全站不可重複，取具體一點（`im-restaurant`，不要 `essen-2`） |
| `de`、`zh` | 這張圖的標題。`de` 是名詞時不加冠詞 |
| `center` | 選填。標題本身是字庫詞條時填它的 id，圖中心就可以點開看例句 |
| `branches[].de`、`.zh` | 分組名稱。`zh` 2–6 個字 |
| `branches[].hub` | 選填。分組名稱本身是字庫詞條時填 id |
| `branches[].words` | 字庫詞條 id，照「先學的在前」排 |

完整範例見 `src/data/mindmaps/home.mjs` 的 Küche。

## 限制（檢查腳本會擋）

- 一張圖 3–6 組，每組 2–7 個字，整張 12–40 個字（含 center 和 hub）。
- 只能用字庫裡 A1–B1 的 id。同一張圖裡一個 id 只能出現一次。

## 分組原則

1. **一張圖是一個具體的場景或概念**，學習者會在同一個情境用到這些字（在餐廳、早餐、租房子），不是照字母或詞性切。
2. **分組要有語意**：同類的東西、同一個動作流程、或同一個字尾的複合字（-zimmer、-karte）。動詞和它常搭配的名詞可以放同一張圖，動詞自己成一組。
3. **分組名稱用常見、簡短的德文**，最好本身就是字庫裡的字（填 `hub`）。不是字庫的字也可以，但要是德國人真的會用的上位詞，名詞大寫、動詞小寫。沒把握的在回報裡列出來，會有人另外校對。
4. **優先收標了 `push` 的字**。沒標 `push` 的片語如果很適合這個場景可以收。
5. **可以借別的主題的字**（Küche 就同時用了 food 和 home 的字），用 `list-topic.mjs` 查別的主題。但這個檔的圖要以自己主題的字為主。
6. **同一個字盡量只放在一張圖**。真的同時屬於兩個場景才重複。
7. **放不進任何一組的字不要硬塞**，留著沒關係。目標是這個主題可推送的字收到七成以上，不是全收。
8. **不要新增字、不要寫釋義或例句**：圖只引用 id，內容全部來自字庫。不要參考或抄錄任何教科書、字表的分類方式。

## 交件

- 跑 `node tools/mindmap/check-maps.mjs` 到通過為止。
- 回報：幾張圖、主題內可推送的字收了多少、哪些分組名稱不是字庫詞條（列出 de 和 zh）、哪些地方沒把握。
- 不要 commit，不要改其他檔案。
