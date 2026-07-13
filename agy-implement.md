# 任務：實作「AI Talk Notes 繁中深度導讀版」雛形（Phase 0–3，一次做到完）

## 規格來源（唯一真相）

`/Users/lanss/projects/2_Practice/1150713_test/plan.html`（v1.3）。
先完整讀取 plan.html 再動工；本指令與 plan 衝突時，以 plan 為準。

## 工作目錄

`/Users/lanss/projects/2_Practice/1150713_test/`

## Phase 0 — 環境建立

1. `git clone https://github.com/cyyeh/ai-talk-notes ../ai-talk-notes-upstream`（**工作目錄外**，不得 clone 進本目錄）
2. 依 plan 第三節建立完整目錄結構
3. 建立 `README.md`（含 plan 第七節的 MIT 授權聲明全文）
4. 建立 `LICENSE`（MIT 全文 + `Copyright (c) 2026 cyyeh`）
5. 建立 `.gitignore`
6. 建立 `build.mjs`（改寫自原專案）、`validate.mjs`、`package.json`
7. 建立 `src/styles.css`（RWD、Mermaid、lightbox；深色主題；斷點 767px）
8. 建立 `src/scripts/mermaid-init.js`（初始化＋容器縮放，**不做方向切換**）、`modal.js`（純 JS lightbox，Esc 可關）、`reading-progress.js`、`notes.js`
9. Mermaid 以 CDN 載入並**鎖定 `mermaid@11`**，build 時不 inline

## Phase 1 — 框架頁面

- `src/head.html`
- `src/partials/hero.html`（中文頁首）、`nav.html`（9 大類導覽）、`footer.html`（授權聲明）
- `src/sections/overview.html`（9 大類概覽，含 Mermaid 類別分布圖）
- `src/sections/insights.html`（9 大跨切洞見，中英對照）

## Phase 2 — 99 篇筆記（核心，可並行）

- 來源：`../ai-talk-notes-upstream/src/notes/doc-1.html … doc-99.html`，順序依原專案 `order.json`
- **並行策略**：99 篇彼此獨立，依分類 A–I 拆給多個 subagent 並行處理；每個 subagent 負責一個分類，完成後合併 `progress.json` 狀態
- 每篇固定流程（順序不可調換）：
  1. 讀取英文原文
  2. **完整繁體中文翻譯**：台灣 AI/IT 慣用語，技術名詞首次出現保留英文；忠於原文，不混入導讀觀點
  3. **台灣專家導讀**：以 deep-guide 敘事風格 × ai-mentor 概念引導產生；含核心洞見 3–5 點＋延伸思考問題
  4. **視覺化（若適用）**：僅當內容含明確流程步驟、系統架構、或 3 項以上對照比較才產圖；統一 `graph TD`；每篇最多 2 張
  5. 依五段式模板組裝：🎥 標題區（影片連結＋分類標籤＋中英標題）→ 🌐 繁中翻譯 → 📖 專家導讀 → 📊 視覺化 → 📄 原文（`<details>/<summary>` 可折疊，保留全文）
- **每完成一篇立即寫入** `src/notes/doc-N.html`，並同步更新根目錄 `progress.json`
- `progress.json` schema：`{ "doc-N": { "translated": "pending|done|skipped", "guided": "...", "diagram": "...", "reviewed": "...", "updated_at": "ISO8601" } }`
- 若額度中斷：以 `progress.json` 為斷點，續跑時只處理非 done 的篇目

## Phase 3 — 分類頁面

- `src/sections/cat-A.html … cat-I.html`
- 每類含一張 Mermaid 架構圖（分類內演講關聯，`graph TD`）

## 附帶產出（Phase 4 的前置，不生圖）

- 產生 `src/codex-prompts/overview-prompt.txt` 與 `cat-A-prompt.txt … cat-I-prompt.txt`（純文字生圖 prompt）
- **不執行生圖**（由用戶以 Codex CLI 執行）

## 授權（每一頁都要）

所有 HTML 頁面 footer 加註：
`<!-- Based on cyyeh/ai-talk-notes · MIT License · Copyright (c) 2026 cyyeh -->`

## 完成後自我驗證（必做，貼出實際輸出）

1. `node build.mjs` → 產出單一 `index.html`
2. `node validate.mjs` → 99 篇檔案齊全、五段式區塊完整、來源連結有效、Mermaid 語法可解析、無重複/遺漏 ID
3. 回報 `progress.json` 統計（done / pending / skipped 各幾篇）

## 禁止事項

- 不做 Phase 4 生圖（Codex CLI 負責）、不做 Phase 5 優化（Claude Sonnet 5 負責）
- 不 `git commit`、不 `git push`
- 不修改 `plan.html` 與本指令檔
