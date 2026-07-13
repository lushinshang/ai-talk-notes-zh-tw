/**
 * notes.js — 筆記搜尋、篩選、scroll-spy 導覽功能
 *
 * Based on cyyeh/ai-talk-notes · MIT License · Copyright (c) 2026 cyyeh
 */
(function () {
  'use strict';

  // ── Scroll-spy 導覽 ──────────────────────────────────────────
  const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
  if (navLinks.length > 0) {
    const targets = Array.from(navLinks)
      .map(function (link) {
        const id = link.getAttribute('href').slice(1);
        return document.getElementById(id);
      })
      .filter(Boolean);

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            navLinks.forEach(function (link) {
              link.classList.remove('active');
            });
            const activeLink = document.querySelector(
              `.nav-link[href="#${entry.target.id}"]`
            );
            if (activeLink) activeLink.classList.add('active');
          }
        });
      },
      { rootMargin: '-20% 0px -70% 0px', threshold: 0 }
    );

    targets.forEach(function (el) { observer.observe(el); });
  }

  // ── 平滑捲動 ────────────────────────────────────────────────
  document.querySelectorAll('.nav-link[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      const id = this.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ── 導覽列橫向捲動提示（手機版看不到捲軸，改用漸層遮罩提示還有內容）──
  const navBar = document.querySelector('.nav-bar');
  const navInner = document.querySelector('.nav-inner');
  if (navBar && navInner) {
    function updateNavScrollHint() {
      const canScrollRight =
        navInner.scrollWidth > navInner.clientWidth + navInner.scrollLeft + 2;
      const canScrollLeft = navInner.scrollLeft > 2;
      navBar.classList.toggle('has-scroll-right', canScrollRight);
      navBar.classList.toggle('has-scroll-left', canScrollLeft);
    }
    updateNavScrollHint();
    navInner.addEventListener('scroll', updateNavScrollHint, { passive: true });
    window.addEventListener('resize', updateNavScrollHint);
  }

})();
