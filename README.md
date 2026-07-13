# AI Talk Notes 繁中深度導讀版

> **基於 [cyyeh/ai-talk-notes](https://github.com/cyyeh/ai-talk-notes) 製作的台灣繁體中文深度導讀版本**

## 專案介紹

將 cyyeh/ai-talk-notes 收錄的 **99 篇 AI 工程演講筆記**，製作成台灣 AI/IT 社群專屬的繁體中文深度導讀版本，以 HTML 網頁形式呈現。

核心特色：
- 🌐 **完整繁體中文翻譯**：採台灣 AI/IT 慣用語，技術名詞首次出現保留英文
- 📖 **台灣專家導讀**：deep-guide 敘事風格 × ai-mentor 概念引導，含核心洞見與延伸思考
- 📊 **RWD 視覺化**：Mermaid 架構圖，支援桌面與手機
- 📄 **保留原文**：可折疊的英文原文區塊

## 分類架構（9 大主題）

| 類別 | 主題 | 篇數 |
|------|------|------|
| A | AI Agent 架構與設計 | 11 |
| B | Text-to-SQL / 語意查詢 | 15 |
| C | Evaluation（評測工程） | 12 |
| D | Production 可靠性 | 6 |
| E | Context Engineering & Memory | 11 |
| F | 資料基礎設施 | 14 |
| G | 安全性與企業認證 | 15 |
| H | BI 與產品資料飛輪 | 9 |
| I | 小型／專用模型與 Agent | 6 |

## 快速開始

```bash
# 安裝依賴
npm install

# 建置輸出
node build.mjs

# 驗證內容
node validate.mjs

# 開啟成品
open index.html
```

## 技術規格

- **前端框架**：純 HTML + CSS + JavaScript
- **Mermaid**：CDN 載入（鎖定 mermaid@11）
- **字型**：Google Fonts（Noto Sans TC + Inter）
- **色彩主題**：亮色護眼模式（`background: #f9f7f4` / `color: #1a1a1a`，避免純白／純黑）
- **RWD 斷點**：767px

## 致謝

由衷感謝 [cyyeh](https://github.com/cyyeh) 製作並開源了 [ai-talk-notes](https://github.com/cyyeh/ai-talk-notes) 這個蒐羅 99 篇頂尖 AI 工程演講筆記的專案。原專案的內容選材、分類架構與 build 系統設計，是本繁體中文版得以誕生的基礎；本專案僅在原作的骨架上，為台灣繁體中文讀者加上翻譯、在地化導讀與視覺化圖示。如果你也覺得原專案有價值，歡迎直接支持 [cyyeh/ai-talk-notes](https://github.com/cyyeh/ai-talk-notes)。

## License

Based on [cyyeh/ai-talk-notes](https://github.com/cyyeh/ai-talk-notes).

MIT License — Copyright (c) 2026 cyyeh

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
