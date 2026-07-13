/**
 * mermaid-init.js — 初始化 Mermaid CDN 並設定容器縮放
 * 固定使用 graph TD；不做方向切換
 * Mermaid 版本鎖定：mermaid@11
 *
 * Based on cyyeh/ai-talk-notes · MIT License · Copyright (c) 2026 cyyeh
 */
(function () {
  'use strict';

  // ── 動態載入 Mermaid CDN（鎖定 v11）──────────────────────────
  const MERMAID_CDN =
    'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js';

  // 亮色模式驗證過的 8 色 categorical 色盤（固定順序，非循環隨機取色）
  // 來源：dataviz skill 參考色盤，已跑過 CVD／對比驗證（surface #fcfcfb，PASS，
  // 3 色對純白背景對比 <3:1 屬已知情況，靠節點上一律有深色文字標籤補償）
  const CATEGORICAL_PALETTE = [
    '#2a78d6', // 1 blue
    '#1baf7a', // 2 aqua
    '#eda100', // 3 yellow
    '#008300', // 4 green
    '#4a3aa7', // 5 violet
    '#e34948', // 6 red
    '#e87ba4', // 7 magenta
    '#eb6834', // 8 orange
  ];

  function hexToRgba(hex, alpha) {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  // 依 subgraph（cluster）與節點的幾何包含關係上色：
  // 同一個 subgraph 內的節點沿用該 subgraph 的色相（淺色調），維持群組識別；
  // 不屬於任何 subgraph 的節點各自依序取下一個色相。顏色只作用於節點/群組
  // 的 fill、stroke，文字一律維持既有淺色 ink，不把顏色套在文字上。
  function colorizeDiagram(svg) {
    if (!svg || svg.dataset.colorized === '1') return;
    svg.dataset.colorized = '1';

    const clusters = Array.prototype.slice.call(svg.querySelectorAll('.cluster'));
    const nodes = Array.prototype.slice.call(svg.querySelectorAll('.node'));
    if (clusters.length === 0 && nodes.length === 0) return;

    let colorIndex = 0;
    const clusterInfo = clusters.map(function (cluster) {
      const rect = cluster.querySelector('rect');
      let box = null;
      try { box = (rect || cluster).getBBox(); } catch (e) { box = null; }
      const color = CATEGORICAL_PALETTE[colorIndex % CATEGORICAL_PALETTE.length];
      colorIndex++;
      if (rect && box) {
        rect.style.fill = hexToRgba(color, 0.10);
        rect.style.stroke = color;
        rect.style.strokeWidth = '1.5px';
      }
      return { box: box, color: color };
    }).filter(function (c) { return c.box; });

    function centerInBox(nodeBox, box) {
      const cx = nodeBox.x + nodeBox.width / 2;
      const cy = nodeBox.y + nodeBox.height / 2;
      return cx >= box.x && cx <= box.x + box.width &&
             cy >= box.y && cy <= box.y + box.height;
    }

    nodes.forEach(function (node) {
      const shape = node.querySelector('rect, polygon, circle, ellipse, path');
      if (!shape) return;
      let box = null;
      try { box = shape.getBBox(); } catch (e) { return; }

      let match = null;
      clusterInfo.forEach(function (ci) {
        if (centerInBox(box, ci.box)) {
          const area = ci.box.width * ci.box.height;
          if (!match || area < match.area) match = { color: ci.color, area: area };
        }
      });

      const color = match
        ? match.color
        : CATEGORICAL_PALETTE[colorIndex++ % CATEGORICAL_PALETTE.length];

      shape.style.fill = hexToRgba(color, 0.24);
      shape.style.stroke = color;
      shape.style.strokeWidth = '2px';
    });
  }

  function loadMermaid(callback) {
    const script = document.createElement('script');
    script.src = MERMAID_CDN;
    script.onload = callback;
    script.onerror = function () {
      console.warn('[mermaid-init] CDN 載入失敗，Mermaid 圖示無法渲染');
    };
    document.head.appendChild(script);
  }

  // ── 初始化 Mermaid 設定 ──────────────────────────────────────
  function initMermaid() {
    if (typeof window.mermaid === 'undefined') return;

    window.mermaid.initialize({
      startOnLoad: false,
      theme: 'base',
      themeVariables: {
        background: '#f9f7f4',
        primaryColor: '#f4f1ec',
        primaryTextColor: '#1a1a1a',
        primaryBorderColor: '#ddd7cb',
        lineColor: '#2a78d6',
        secondaryColor: '#eeeae2',
        tertiaryColor: '#f4f1ec',
        edgeLabelBackground: '#f9f7f4',
        clusterBkg: '#eeeae2',
        titleColor: '#1a1a1a',
        nodeTextColor: '#1a1a1a',
        fontFamily: "'Noto Sans TC', 'Inter', sans-serif",
      },
      flowchart: {
        htmlLabels: true,
        curve: 'basis',
      },
      securityLevel: 'loose',
    });

    renderMermaidBlocks();
  }

  // 渲染完成後的收尾：高度 auto + 上色（在 mermaid.run() 的 Promise 完成後
  // 才呼叫，而非用 MutationObserver 猜測時機——URL 深連結會讓「初次渲染」
  // 與「lightbox 開啟渲染」幾乎同時觸發，MutationObserver 可能抓到被
  // 後續渲染覆蓋前的中間狀態，導致上色遺漏）
  function finalizeBlocks(blocks) {
    blocks.forEach(function (el) {
      const svg = el.querySelector('svg');
      if (svg) {
        svg.style.height = 'auto';
        colorizeDiagram(svg);
      }
    });
  }

  // 初次渲染的 Promise，lightbox 開啟時需等它結束才能判斷哪些區塊真的還沒處理
  let initialRenderPromise = Promise.resolve();

  // ── 渲染所有 .mermaid 區塊 ───────────────────────────────────
  function renderMermaidBlocks() {
    const blocks = document.querySelectorAll('.mermaid');
    if (blocks.length === 0) return;

    // 等待 Noto Sans TC / Inter 字型就緒後才渲染，避免量測用 fallback 字型
    // 導致節點框寬計算過窄、字型換入後文字溢出邊框
    var fontsReady = (document.fonts && document.fonts.ready)
      ? document.fonts.ready
      : Promise.resolve();

    initialRenderPromise = fontsReady.then(function () {
      return window.mermaid.run({ nodes: blocks });
    }).then(function () {
      finalizeBlocks(blocks);
    }).catch(function (err) {
      console.warn('[mermaid-init] 渲染失敗:', err);
    });
  }

  // ── 監聽 lightbox 開啟事件，重新渲染其中的 Mermaid 圖 ────────
  document.addEventListener('lightbox:opened', function (e) {
    if (typeof window.mermaid === 'undefined') return;
    const lb = e.detail && e.detail.element;
    if (!lb) return;

    // 先等初次渲染完全結束，避免兩條渲染路徑同時處理同一個區塊
    initialRenderPromise.then(function () {
      const blocks = lb.querySelectorAll('.mermaid:not([data-processed])');
      if (blocks.length === 0) return Promise.resolve();
      return window.mermaid.run({ nodes: blocks }).then(function () {
        finalizeBlocks(blocks);
      });
    }).catch(function (err) {
      console.warn('[mermaid-init] lightbox 內渲染失敗:', err);
    });
  });

  // ── 啟動 ──────────────────────────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      loadMermaid(initMermaid);
    });
  } else {
    loadMermaid(initMermaid);
  }
})();
