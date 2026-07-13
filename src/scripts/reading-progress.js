/**
 * reading-progress.js — 閱讀進度條（頁面頂端線條）
 *
 * Based on cyyeh/ai-talk-notes · MIT License · Copyright (c) 2026 cyyeh
 */
(function () {
  'use strict';

  const bar = document.createElement('div');
  bar.id = 'reading-progress';
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', '100');
  bar.setAttribute('aria-label', '閱讀進度');
  document.body.prepend(bar);

  let ticking = false;

  function updateProgress() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.round((scrollTop / docHeight) * 100) : 0;
    bar.style.width = progress + '%';
    bar.setAttribute('aria-valuenow', progress);
    ticking = false;
  }

  document.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(updateProgress);
      ticking = true;
    }
  }, { passive: true });

  updateProgress();
})();
