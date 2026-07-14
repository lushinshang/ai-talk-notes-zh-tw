/**
 * modal.js — 純 JS lightbox，支援 Esc 關閉
 * 用於筆記 lightbox 和 Mermaid 圖片放大
 *
 * Based on cyyeh/ai-talk-notes · MIT License · Copyright (c) 2026 cyyeh
 */
(function () {
  'use strict';

  // ── 筆記 Lightbox ───────────────────────────────────────────
  let currentLightbox = null;
  let lastActiveElement = null;

  function openLightbox(id, opts) {
    opts = opts || {};
    const lb = document.getElementById(id);
    if (!lb) return;
    closeLightbox({ updateHash: false });
    lastActiveElement = document.activeElement;
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    currentLightbox = lb;
    document.body.style.overflow = 'hidden';

    // 深連結：更新網址 hash，讓筆記可分享、可被瀏覽器上一頁/下一頁導覽
    // try/catch：部分 App 內建瀏覽器（LINE / FB / Threads 等 webview）對
    // history.pushState() 有限制，可能丟出 SecurityError；一旦不處理，
    // 例外會中斷本函式後續執行，導致下方觸發 Mermaid 渲染的事件永遠不會發送，
    // 使用者會看到 lightbox 打開了但圖表區塊空白
    if (opts.updateHash !== false && window.location.hash.slice(1) !== id) {
      try {
        history.pushState({ lightbox: id }, '', '#' + id);
      } catch (e) {
        console.warn('[modal] pushState 失敗（可能在受限的 App 內建瀏覽器中）:', e);
      }
    }

    // 焦點管理：移至關閉按鈕
    const closeBtn = lb.querySelector('.lb-x, .lb-close-btn');
    if (closeBtn) {
      setTimeout(function () { closeBtn.focus(); }, 100);
    }

    // 監聽焦點循環鎖定 (Focus Trap)
    lb.addEventListener('keydown', handleFocusTrap);

    // 觸發 Mermaid 重新渲染事件
    document.dispatchEvent(new CustomEvent('lightbox:opened', {
      detail: { element: lb }
    }));
  }

  function closeLightbox(opts) {
    opts = opts || {};
    if (!currentLightbox) return;
    currentLightbox.removeEventListener('keydown', handleFocusTrap);
    currentLightbox.classList.remove('is-open');
    currentLightbox.setAttribute('aria-hidden', 'true');
    currentLightbox = null;
    document.body.style.overflow = '';

    // 深連結：關閉筆記時把 hash 清掉，避免網址停留在已關閉的筆記
    if (opts.updateHash !== false && window.location.hash) {
      try {
        history.pushState({}, '', window.location.pathname + window.location.search);
      } catch (e) {
        console.warn('[modal] pushState 失敗（可能在受限的 App 內建瀏覽器中）:', e);
      }
    }

    // 還原焦點到觸發的 Opener
    if (lastActiveElement) {
      const opener = lastActiveElement;
      setTimeout(function () { opener.focus(); }, 50);
    }
  }

  // ── 深連結同步：初次載入與瀏覽器上一頁/下一頁時，依網址 hash 開關筆記 ──
  function syncLightboxFromHash() {
    const hash = window.location.hash.slice(1);
    if (hash && hash.indexOf('doc-') === 0 && document.getElementById(hash)) {
      if (!currentLightbox || currentLightbox.id !== hash) {
        openLightbox(hash, { updateHash: false });
      }
    } else if (currentLightbox) {
      closeLightbox({ updateHash: false });
    }
  }
  window.addEventListener('popstate', syncLightboxFromHash);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncLightboxFromHash);
  } else {
    syncLightboxFromHash();
  }

  // Focus Trap 焦點鎖定
  function handleFocusTrap(e) {
    if (e.key !== 'Tab') return;
    const focusableSelectors = 'a[href], area[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), iframe, object, embed, [tabindex="0"], [contenteditable], summary';
    const focusables = currentLightbox.querySelectorAll(focusableSelectors);
    if (focusables.length === 0) return;
    
    const firstFocusable = focusables[0];
    const lastFocusable = focusables[focusables.length - 1];
    
    if (e.shiftKey) {
      if (document.activeElement === firstFocusable) {
        lastFocusable.focus();
        e.preventDefault();
      }
    } else {
      if (document.activeElement === lastFocusable) {
        firstFocusable.focus();
        e.preventDefault();
      }
    }
  }

  // ── 點擊「Full notes」或 doc-open 連結 ──────────────────────
  document.addEventListener('click', function (e) {
    // 開啟 lightbox
    const opener = e.target.closest('.doc-open, [href^="#doc-"]');
    if (opener) {
      const href = opener.getAttribute('href');
      if (href && href.startsWith('#doc-')) {
        e.preventDefault();
        openLightbox(href.slice(1));
        return;
      }
    }

    // 關閉 backdrop 或關閉按鈕
    if (
      e.target.classList.contains('lb-backdrop') ||
      e.target.closest('.lb-x') ||
      e.target.closest('.lb-close-btn')
    ) {
      e.preventDefault();
      closeLightbox();
    }
  });

  // ── Esc 關閉 ────────────────────────────────────────────────
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (imageOverlay && imageOverlay.classList.contains('open')) {
        closeImageLightbox();
      } else {
        closeLightbox();
      }
    }
  });

  // ── 圖片放大 Lightbox ────────────────────────────────────────
  const imageOverlay = document.createElement('div');
  imageOverlay.className = 'img-lightbox-overlay';
  imageOverlay.setAttribute('role', 'dialog');
  imageOverlay.setAttribute('aria-label', '圖片放大');
  imageOverlay.innerHTML = '<img src="" alt="放大圖示" />';
  document.body.appendChild(imageOverlay);

  const overlayImg = imageOverlay.querySelector('img');

  function openImageLightbox(src, alt) {
    overlayImg.src = src;
    overlayImg.alt = alt || '放大圖示';
    imageOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeImageLightbox() {
    imageOverlay.classList.remove('open');
    document.body.style.overflow = '';
    overlayImg.src = '';
  }

  imageOverlay.addEventListener('click', function (e) {
    if (e.target === imageOverlay || e.target === overlayImg) {
      closeImageLightbox();
    }
  });

  // Mermaid 輔助與動態 a11y 標籤初始化
  function initMermaidA11y() {
    document.querySelectorAll('.mermaid-wrap').forEach(function (el) {
      if (!el.getAttribute('tabindex')) {
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', '點擊或按 Enter 鍵放大圖表');
      }
    });
  }

  // 頁面初始化與動態渲染後載入 a11y 屬性
  setTimeout(initMermaidA11y, 100);
  document.addEventListener('lightbox:opened', function () {
    setTimeout(initMermaidA11y, 100);
  });

  // Mermaid wrap 點擊放大
  document.addEventListener('click', function (e) {
    const wrap = e.target.closest('.mermaid-wrap');
    if (!wrap) return;
    const svg = wrap.querySelector('svg');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    openImageLightbox(url, 'Mermaid 圖示');
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  });

  // Mermaid 鍵盤 Enter / Space 放大
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      const wrap = e.target.closest('.mermaid-wrap');
      if (wrap && document.activeElement === wrap) {
        e.preventDefault();
        const svg = wrap.querySelector('svg');
        if (!svg) return;
        const svgData = new XMLSerializer().serializeToString(svg);
        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);
        openImageLightbox(url, 'Mermaid 圖示');
        setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      }
    }
  });

  // 一般圖片點擊放大（含 Codex 生成圖示）
  document.addEventListener('click', function (e) {
    const img = e.target.closest('.note-section img, .lb-body img, .codex-figure img');
    if (!img) return;
    openImageLightbox(img.src, img.alt);
  });

})();
