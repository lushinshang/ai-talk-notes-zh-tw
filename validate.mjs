#!/usr/bin/env node
/**
 * validate.mjs — 驗證 99 篇筆記完整性、五段式區塊、Mermaid 語法、
 *                來源連結、重複/遺漏 ID，以及 progress.json 狀態。
 *
 * Based on cyyeh/ai-talk-notes · MIT License · Copyright (c) 2026 cyyeh
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, "src");
const NOTES_DIR = path.join(SRC, "notes");
const SECTIONS_DIR = path.join(SRC, "sections");
const PROGRESS_FILE = path.join(ROOT, "progress.json");

let errors = 0;
let warnings = 0;

function error(msg) {
  console.error(`  ❌ ERROR: ${msg}`);
  errors++;
}

function warn(msg) {
  console.warn(`  ⚠️  WARN: ${msg}`);
  warnings++;
}

function ok(msg) {
  console.log(`  ✅ ${msg}`);
}

// ── 1. 99 篇筆記齊全檢查 ────────────────────────────────────────
console.log("\n📋 [1] 檢查 99 篇筆記是否齊全…");
const missing = [];
const present = [];
for (let i = 1; i <= 99; i++) {
  const f = path.join(NOTES_DIR, `doc-${i}.html`);
  if (!fs.existsSync(f)) {
    missing.push(i);
    error(`doc-${i}.html 不存在`);
  } else {
    present.push(i);
  }
}
if (missing.length === 0) {
  ok(`全 99 篇筆記均存在`);
} else {
  warn(`缺少 ${missing.length} 篇：${missing.join(", ")}`);
}

// ── 2. 五段式區塊完整性檢查 ──────────────────────────────────────
console.log("\n📋 [2] 檢查五段式區塊完整性…");
const REQUIRED_SECTIONS = [
  { id: "section-header",    label: "🎥 標題區" },
  { id: "section-translate", label: "🌐 繁中翻譯" },
  { id: "section-guide",     label: "📖 專家導讀" },
  { id: "section-visual",    label: "📊 視覺化" },
  { id: "section-original",  label: "📄 原文" },
];

let structOk = 0;
let structFail = 0;
for (const i of present) {
  const f = path.join(NOTES_DIR, `doc-${i}.html`);
  const content = fs.readFileSync(f, "utf8");
  const missing = REQUIRED_SECTIONS.filter(s => !content.includes(`id="${s.id}"`));
  if (missing.length > 0) {
    error(`doc-${i}.html 缺少區塊: ${missing.map(s => s.label).join(", ")}`);
    structFail++;
  } else {
    structOk++;
  }
}
if (structFail === 0) {
  ok(`${structOk} 篇五段式結構完整`);
} else {
  warn(`${structFail} 篇結構不完整`);
}

// ── 3. 來源連結（▶ Source video）有效性檢查 ──────────────────────
console.log("\n📋 [3] 檢查來源連結存在性…");
let linkOk = 0;
let linkFail = 0;
for (const i of present) {
  const f = path.join(NOTES_DIR, `doc-${i}.html`);
  const content = fs.readFileSync(f, "utf8");
  // 檢查是否有 href="https://youtu.be/... 或類似來源連結
  const hasLink = /href="https?:\/\/(youtu\.be|youtube\.com|www\.youtube\.com)/.test(content);
  if (!hasLink) {
    warn(`doc-${i}.html 找不到 YouTube 來源連結`);
    linkFail++;
  } else {
    linkOk++;
  }
}
if (linkFail === 0) {
  ok(`${linkOk} 篇均含來源連結`);
} else {
  warn(`${linkFail} 篇缺來源連結`);
}

// ── 4. Mermaid 語法真實解析檢查（實際呼叫 mermaid.parse()，非字串比對）──
console.log("\n📋 [4] 檢查 Mermaid 語法（jsdom + mermaid.parse() 實際解析）…");

const dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", { pretendToBeVisual: true });
global.window = dom.window;
global.document = dom.window.document;
global.SVGElement = dom.window.SVGElement;
Object.defineProperty(global, "navigator", { value: dom.window.navigator, configurable: true });

const mermaidLib = (await import("mermaid")).default;
mermaidLib.initialize({ startOnLoad: false });

function extractMermaidBlocks(content) {
  const blocks = [];
  const re = /<div class="mermaid"[^>]*>([\s\S]*?)<\/div>/g;
  let m;
  while ((m = re.exec(content)) !== null) {
    const inner = m[1]
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim();
    if (inner) blocks.push(inner);
  }
  return blocks;
}

const mermaidTargets = [
  ...present.map(i => ({ label: `doc-${i}.html`, file: path.join(NOTES_DIR, `doc-${i}.html`) })),
  ...(fs.existsSync(SECTIONS_DIR)
    ? fs.readdirSync(SECTIONS_DIR)
        .filter(f => f.endsWith(".html"))
        .map(f => ({ label: f, file: path.join(SECTIONS_DIR, f) }))
    : []),
];

let mermaidOk = 0;
let mermaidBad = 0;
for (const { label, file } of mermaidTargets) {
  const content = fs.readFileSync(file, "utf8");
  const blocks = extractMermaidBlocks(content);
  for (const src of blocks) {
    try {
      await mermaidLib.parse(src);
      mermaidOk++;
    } catch (e) {
      error(`${label} Mermaid 語法錯誤: ${String(e.message).split("\n")[0]}`);
      mermaidBad++;
    }
  }
}
if (mermaidBad === 0) {
  ok(`Mermaid 語法檢查通過（${mermaidOk} 個圖塊，實際 parse，非字串比對）`);
} else {
  warn(`${mermaidBad} 個 Mermaid 圖塊語法錯誤（真實解析結果）`);
}

// ── 5. 重複/遺漏 ID 檢查 ────────────────────────────────────────
console.log("\n📋 [5] 檢查重複/遺漏 doc-N ID…");
const idSet = new Set();
const dupIds = [];
for (const i of present) {
  const f = path.join(NOTES_DIR, `doc-${i}.html`);
  const content = fs.readFileSync(f, "utf8");
  const match = content.match(/id="doc-(\d+)"/);
  if (!match) {
    warn(`doc-${i}.html 找不到 id="doc-${i}"`);
  } else {
    const docId = match[1];
    if (idSet.has(docId)) {
      error(`id="doc-${docId}" 重複出現`);
      dupIds.push(docId);
    } else {
      idSet.add(docId);
    }
  }
}
if (dupIds.length === 0) {
  ok(`無重複 ID`);
}

// ── 6. progress.json 狀態統計 ────────────────────────────────────
console.log("\n📋 [6] progress.json 狀態統計…");
if (!fs.existsSync(PROGRESS_FILE)) {
  warn("progress.json 不存在");
} else {
  const progress = JSON.parse(fs.readFileSync(PROGRESS_FILE, "utf8"));
  const stats = { done: 0, pending: 0, skipped: 0, missing: 0 };
  for (let i = 1; i <= 99; i++) {
    const key = `doc-${i}`;
    if (!progress[key]) {
      stats.missing++;
    } else {
      const state = progress[key].translated;
      if (state === "done") stats.done++;
      else if (state === "skipped") stats.skipped++;
      else stats.pending++;
    }
  }
  console.log(`  📊 progress.json 統計：`);
  console.log(`     done:    ${stats.done}`);
  console.log(`     pending: ${stats.pending}`);
  console.log(`     skipped: ${stats.skipped}`);
  console.log(`     missing: ${stats.missing}`);
}

// ── 最終報告 ──────────────────────────────────────────────────────
console.log("\n" + "=".repeat(50));
if (errors === 0 && warnings === 0) {
  console.log("🎉 所有驗證通過！");
} else {
  if (errors > 0) console.log(`❌ 共 ${errors} 個 ERROR`);
  if (warnings > 0) console.log(`⚠️  共 ${warnings} 個 WARNING`);
  if (errors > 0) process.exit(1);
}
console.log("=".repeat(50) + "\n");
