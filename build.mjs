#!/usr/bin/env node
/**
 * build.mjs — 組裝 src/ 下的模組化原始檔，產出單頁 index.html。
 *
 * 注意：Mermaid 與 Google Fonts 為執行時外部依賴（CDN 動態載入），
 * build 時不 inline，以保持動態渲染能力。
 *
 * Based on cyyeh/ai-talk-notes · MIT License · Copyright (c) 2026 cyyeh
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, "src");

/** 讀取來源檔案，去除尾端多餘換行 */
function read(rel) {
  const p = path.join(SRC, rel);
  if (!fs.existsSync(p)) {
    console.warn(`[WARN] Missing: src/${rel}`);
    return `<!-- missing: src/${rel} -->`;
  }
  const text = fs.readFileSync(p, "utf8");
  return text.endsWith("\n") ? text.slice(0, -1) : text;
}

const head = read("head.html");
const styles = read("styles.css");

const hero = read("partials/hero.html");
const nav = read("partials/nav.html");
const overview = read("sections/overview.html");
const insights = read("sections/insights.html");
const footer = read("partials/footer.html");

const categories = ["A", "B", "C", "D", "E", "F", "G", "H", "I"].map((k) =>
  read(`sections/cat-${k}.html`)
);

const order = JSON.parse(read("notes/order.json"));
const notes = order.map((id) => read(`notes/${id}.html`));

const scripts = [
  read("scripts/mermaid-init.js"),
  read("scripts/modal.js"),
  read("scripts/reading-progress.js"),
  read("scripts/notes.js"),
];

const parts = [];
parts.push(head);
parts.push("    <style>");
parts.push(styles);
parts.push("    </style>");
parts.push("</head>");
parts.push("<body>");
parts.push(hero);
parts.push("");
parts.push(nav);
parts.push("");
parts.push(overview);
parts.push("");
parts.push(insights);
parts.push("");
parts.push('<div class="wrap" id="categories">');
for (const cat of categories) parts.push(cat);
parts.push("</div>");
parts.push("");
parts.push(footer);
parts.push("");
// 所有 lightbox 筆記（行內隱藏，由 modal.js 控制顯示）
parts.push('<div id="notes-data" aria-hidden="true">');
for (const note of notes) parts.push(note);
parts.push("</div>");
// Scripts（Mermaid 由 mermaid-init.js 以 CDN 動態載入）
for (const js of scripts) {
  parts.push("<script>");
  parts.push(js);
  parts.push("</script>");
}
parts.push("</body>");
parts.push("</html>");

const out = parts.join("\n") + "\n";
fs.writeFileSync(path.join(ROOT, "index.html"), out);

const lineCount = out.split("\n").length - 1;
const sizeKB = (Buffer.byteLength(out, "utf8") / 1024).toFixed(1);
console.log(
  `✅ Built index.html — ${lineCount} lines (${sizeKB} KB), ` +
    `${categories.length} categories, ${notes.length} talk notes.`
);
