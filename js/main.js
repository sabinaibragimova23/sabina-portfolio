/**
 * main.js — Sabina's storybook garden.
 * Navigation, scroll effects, scenery and every section's interaction.
 * Vanilla JS, no dependencies. All text comes from I18n.t() (js/i18n.js).
 * Every animation checks prefers-reduced-motion and shows the final state instead.
 * All illustrations below are original inline SVG.
 *
 * Contents (one init function per page area, called in this order at the bottom):
 *   Helpers ........... $, $$, wait, clamp, ease, seeded, svgEl, replayClass, scroll loop, toast
 *   ART ............... original SVG markup (seeds, sprouts, flowers, butterfly, books, bakes)
 *   initHeader ........ sticky header, mobile menu, active link, scroll-progress bar
 *   initReveals ....... fade-in on scroll for .reveal elements
 *   initTheme ......... evening-garden easter egg (sun pressed 3 times)
 *   initMotion ........ "Pause animations" toggle (footer + mobile menu), remembered
 *   initScenery ....... garden dividers, edge trees, flowers and butterflies
 *   initHero .......... #home     typing line, photo fallback, ticker, trees, hello note
 *   initAbout ......... #about    education timeline
 *   initSubjects ...... #subjects flip cards, sprouts, mini visualisations (VIZ)
 *   initProjects ...... #projects tilt, card animations, case-study modal
 *   initSkills ........ #skills   skill garden, bubbles, watering, filters
 *   initAchievements .. #achievements ornaments, terminal
 *   initActivities .... #activities photo slider, garland + confetti, staircase
 *   initBooks ......... #books    bookshelf, page-turn viewer, sleepy cat
 *   initBaking ........ #baking   oven, recipe cards, gallery
 *   initPlans ......... #plans    garden trail with walking girl and signs
 *   initContact ....... #contact  copy email, mailbox
 */
(function () {
  'use strict';

  /* =========================================================
     Helpers
     ========================================================= */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  /** True when the visitor's "Pause animations" toggle is on (class set on <html>). */
  var paused = function () { return document.documentElement.classList.contains('paused'); };
  /** No motion wanted: OS reduced-motion setting OR the site's own pause toggle. Effects show final states. */
  var reduced = function () { return motionQuery.matches || paused(); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var ease = function (k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
  var SVG_NS = 'http://www.w3.org/2000/svg';

  var I18n = window.I18n || { t: function () { return ''; }, onChange: function () {}, ready: Promise.resolve() };
  var t = function (key, vars) { return I18n.t(key, vars); };

  /** Run fn after the first language is applied and after every switch. */
  function onLang(fn) { I18n.ready.then(fn); I18n.onChange(fn); }

  /** Call cb once, the first time el scrolls into view. */
  function whenVisible(el, cb, threshold) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { cb(); return; }
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); cb(); }
    }, { threshold: threshold || 0.3 });
    io.observe(el);
  }

  /** Small seeded random generator, so decorations look the same on every visit. */
  function seeded(seed) {
    var s = (seed * 9301 + 49297) % 233280 || 1;
    return function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
  }

  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    return el;
  }

  /** Re-trigger a one-shot CSS animation class. */
  function replayClass(el, cls, ms) {
    el.classList.remove(cls);
    void el.getBoundingClientRect();
    el.classList.add(cls);
    if (ms) setTimeout(function () { el.classList.remove(cls); }, ms);
  }

  /** One rAF-throttled scroll/resize loop shared by all scroll-driven effects. */
  var scrollTasks = [];
  var ticking = false;
  function runScrollTasks() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; scrollTasks.forEach(function (fn) { fn(); }); });
  }
  window.addEventListener('scroll', runScrollTasks, { passive: true });
  window.addEventListener('resize', runScrollTasks);

  var toastTimer;
  function toast(message) {
    var el = $('.toast');
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-visible'); }, 2600);
  }

  /* =========================================================
     Original SVG art
     ========================================================= */
  var ART = {
    seed: '<svg viewBox="0 0 26 26"><ellipse cx="13" cy="15" rx="7" ry="9" fill="#B98A5E" transform="rotate(-20 13 15)"/><path d="M10 10c2 3 4 4 7 4" stroke="#8A6A58" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M13 6c1-3 4-4 6-3-1 3-3 4-6 3z" fill="#6CC294"/></svg>',

    sprouts: {
      pp: '<path d="M27 56V30" stroke="#2F6B4F" stroke-width="3" stroke-linecap="round"/><path d="M27 34C8 32 5 14 13 5c17 2 21 17 14 29z" fill="#4CAF7A"/><path d="M14 17l-3 3 3 3M21 17l3 3-3 3M19 15l-3 10" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 44c4-8 11-10 17-8-2 7-9 10-17 8z" fill="#86D0A5"/>',
      dm: '<path d="M27 56V22" stroke="#2F6B4F" stroke-width="3" stroke-linecap="round"/><path d="M27 46c-7-1-12-6-13-12 7 0 12 5 13 12z" fill="#86D0A5"/><g><circle cx="27" cy="9" r="4" fill="#3E9C6A"/><circle cx="35" cy="14" r="4" fill="#D9774A"/><circle cx="34" cy="23" r="4" fill="#5B7FBF"/><circle cx="20" cy="23" r="4" fill="#3E9C6A"/><circle cx="19" cy="14" r="4" fill="#D9774A"/><circle cx="27" cy="27" r="4" fill="#5B7FBF"/></g><circle cx="27" cy="18" r="3.4" fill="#F2C14E"/>',
      stats: '<path d="M27 56V46" stroke="#8A6A58" stroke-width="4" stroke-linecap="round"/><path d="M5 48C16 48 17 10 27 10s11 38 22 38z" fill="#6CC294"/><path d="M15 46v-6M21 46V30M27 46V20M33 46V30M39 46v-6" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>',
      db: '<path d="M18 56v-8M36 56v-8" stroke="#8A6A58" stroke-width="3.5" stroke-linecap="round"/><rect x="7" y="18" width="40" height="31" rx="6" fill="#4CAF7A"/><rect x="7" y="18" width="40" height="9" rx="5" fill="#2F6B4F"/><path d="M7 37h40M20 27v22M34 27v22" stroke="#fff" stroke-width="1.6" opacity=".75"/>',
      la: '<path d="M27 56V34" stroke="#8A6A58" stroke-width="4" stroke-linecap="round"/><path d="M8 34h30l8-26H16z" fill="#6CC294"/><path d="M15 34l8-26M23 34l8-26M31 34l8-26M10 27h31M12 21h31M14 14h31" stroke="#fff" stroke-width="1.2" opacity=".8"/><path d="M27 34l10-6" stroke="#2F6B4F" stroke-width="2.4" stroke-linecap="round"/>'
    },

    flower: function (color) {
      return '<svg viewBox="0 0 34 44" aria-hidden="true" focusable="false"><path d="M17 44V18" stroke="#2F6B4F" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M17 34c-6 0-10-4-11-9 6 0 10 4 11 9z" fill="#6CC294"/>' +
        '<g class="petals" fill="' + color + '"><circle cx="17" cy="6" r="5"/><circle cx="23" cy="11" r="5"/><circle cx="21" cy="18" r="5"/><circle cx="13" cy="18" r="5"/><circle cx="11" cy="11" r="5"/></g>' +
        '<circle cx="17" cy="12.5" r="3.6" fill="#F2C14E"/></svg>';
    },

    butterfly: '<svg viewBox="0 0 30 26"><g class="wing wing-l"><ellipse cx="9" cy="9" rx="8" ry="7" fill="#F4B7A0"/><ellipse cx="10" cy="19" rx="5" ry="5" fill="#D9A7C7"/></g><g class="wing wing-r"><ellipse cx="21" cy="9" rx="8" ry="7" fill="#F4B7A0"/><ellipse cx="20" cy="19" rx="5" ry="5" fill="#D9A7C7"/></g><rect x="14" y="5" width="2.4" height="17" rx="1.2" fill="#5A3A2A"/><path d="M15 5c-1-3-3-4-5-4M15.4 5c1-3 3-4 5-4" stroke="#5A3A2A" stroke-width="1" fill="none"/></svg>',

    edgeTree: function (rnd) {
      var g = ['#86D0A5', '#6CC294', '#4CAF7A', '#A8D5BA'];
      var c = function () { return g[Math.floor(rnd() * g.length)]; };
      return '<svg viewBox="0 0 120 260"><path d="M60 260V120" stroke="#A97C5B" stroke-width="12" stroke-linecap="round"/><path d="M60 170l-20-18M60 150l22-16" stroke="#A97C5B" stroke-width="6" stroke-linecap="round"/>' +
        '<circle cx="60" cy="110" r="48" fill="' + c() + '"/><circle cx="36" cy="128" r="28" fill="' + c() + '"/><circle cx="86" cy="124" r="30" fill="' + c() + '"/><circle cx="62" cy="70" r="34" fill="' + c() + '"/>' +
        '<circle cx="46" cy="90" r="5" fill="#F4B7A0"/><circle cx="80" cy="104" r="5" fill="#F6D28B"/><path d="M20 260c10-20 30-22 40-8 10-14 30-12 40 8z" fill="#8FCBA5"/></svg>';
    },

    imgFallback: function (kind) {
      if (kind === 'bake') {
        return '<svg class="img-fallback" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><rect width="400" height="300" fill="#FDEBE0"/><circle cx="330" cy="60" r="40" fill="#FBE3B0" opacity=".7"/>' +
          '<ellipse cx="200" cy="200" rx="130" ry="34" fill="#fff"/><ellipse cx="200" cy="190" rx="96" ry="26" fill="#E8B56A"/><path d="M110 188c30-30 150-30 180 0" fill="#D9934B"/>' +
          '<path d="M140 176q20-12 40 0M190 170q20-12 40 0M240 176q14-8 26 0" stroke="#FBE7C4" stroke-width="5" fill="none" stroke-linecap="round"/>' +
          '<g fill="#4CAF7A"><path d="M70 90c0-20 14-34 34-34 0 20-14 34-34 34z"/><path d="M300 240c0-16 11-27 27-27 0 16-11 27-27 27z"/></g></svg>';
      }
      return '<svg class="img-fallback" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><rect width="400" height="300" fill="#E8F5EC"/>' +
        '<rect x="90" y="110" width="220" height="150" fill="#FFFDF7"/><path d="M80 112 200 60l120 52z" fill="#F6C9AE"/>' +
        '<g fill="#A8D5BA"><rect x="110" y="140" width="18" height="120"/><rect x="160" y="140" width="18" height="120"/><rect x="222" y="140" width="18" height="120"/><rect x="272" y="140" width="18" height="120"/></g>' +
        '<path d="M60 40Q200 110 340 40" stroke="#8A6A58" stroke-width="2" fill="none"/>' +
        '<g><circle cx="100" cy="58" r="8" fill="#F2C14E"/><circle cx="150" cy="72" r="8" fill="#D9774A"/><circle cx="200" cy="76" r="8" fill="#4CAF7A"/><circle cx="250" cy="72" r="8" fill="#5B7FBF"/><circle cx="300" cy="58" r="8" fill="#F2C14E"/></g>' +
        '<path d="M0 270c80-20 160-20 240-6s120 8 160 0v36H0z" fill="#8FCBA5"/></svg>';
    },

    /* Book illustrations (viewBox 0 0 200 260) */
    books: {
      b1: '<defs><linearGradient id="g-b1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3A26B"/><stop offset=".55" stop-color="#F7C98B"/><stop offset="1" stop-color="#FBE7C4"/></linearGradient></defs><rect width="200" height="260" fill="url(#g-b1)"/><circle cx="132" cy="150" r="30" fill="#FBE3B0" opacity=".9"/><path d="M0 200c40-40 120-60 200-30v90H0z" fill="#A6452E"/><path d="M0 225c60-25 130-25 200-5v40H0z" fill="#7B2D32"/><path d="M70 175c2-26 1-46-4-62" stroke="#3A2A22" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M68 130l-16-12M67 120l14-14M66 112l-6-16" stroke="#3A2A22" stroke-width="3" stroke-linecap="round"/><ellipse cx="62" cy="98" rx="30" ry="20" fill="#3F4A2E"/><ellipse cx="80" cy="108" rx="20" ry="14" fill="#4E5B36"/><ellipse cx="46" cy="112" rx="16" ry="11" fill="#4E5B36"/>',
      b2: '<defs><radialGradient id="g-b2" cx=".5" cy=".38" r=".5"><stop offset="0" stop-color="#FFF2C9"/><stop offset="1" stop-color="#2E3A4A" stop-opacity="0"/></radialGradient></defs><rect width="200" height="260" fill="#2E3A4A"/><circle cx="100" cy="100" r="95" fill="url(#g-b2)" opacity=".55"/><g fill="#C9CED6"><path d="M58 120h16v80H58z"/><path d="M48 200h36l6 14H42z"/><ellipse cx="66" cy="120" rx="14" ry="4"/><path d="M126 120h16v80h-16z"/><path d="M116 200h36l6 14h-48z"/><ellipse cx="134" cy="120" rx="14" ry="4"/></g><path d="M62 120v-26h8v26zM130 120v-26h8v26z" fill="#F5EEDD"/><path class="flame" d="M66 92c-5-6-3-14 0-18 3 4 5 12 0 18z" fill="#F7C35C"/><path class="flame" d="M134 92c-5-6-3-14 0-18 3 4 5 12 0 18z" fill="#F7C35C"/><rect y="214" width="200" height="46" fill="#232D3A"/>',
      b3: '<rect width="200" height="260" fill="#EAF4F7"/><path d="M0 190c50-30 140-34 200-10v80H0z" fill="#A8D5BA"/><path d="M0 220c70-18 140-14 200 0v40H0z" fill="#7FB896"/><rect x="118" y="150" width="54" height="34" fill="#F6E3CC"/><path d="M112 152l33-22 33 22z" fill="#B97A6A"/><g fill="#8FB7C9"><rect x="126" y="160" width="8" height="10"/><rect x="141" y="160" width="8" height="10"/><rect x="156" y="160" width="8" height="10"/></g><rect x="20" y="48" width="74" height="46" rx="16" fill="#fff"/><path d="M40 92l-6 16 18-14z" fill="#fff"/><text x="57" y="81" text-anchor="middle" font-size="30" font-weight="800" fill="#7B2D32" font-family="Georgia, serif">?</text><rect x="104" y="72" width="74" height="46" rx="16" fill="#FDEBE0"/><path d="M160 116l6 16-18-14z" fill="#FDEBE0"/><text x="141" y="105" text-anchor="middle" font-size="30" font-weight="800" fill="#2F6B4F" font-family="Georgia, serif">!</text>',
      b4: '<rect width="200" height="260" fill="#2C3150"/><g fill="#F6EBC8"><circle cx="30" cy="30" r="1.6"/><circle cx="170" cy="24" r="1.4"/><circle cx="150" cy="60" r="1.2"/><circle cx="50" cy="70" r="1.2"/></g><path d="M0 200c60-30 130-30 200-6v66H0z" fill="#4B4466"/><path d="M0 230c60-16 140-16 200 0v30H0z" fill="#3A3552"/><rect x="58" y="70" width="84" height="110" rx="6" fill="#5A4E6E"/><circle cx="100" cy="125" r="46" fill="#F7D27A" opacity=".25"/><rect x="66" y="78" width="68" height="94" fill="#FCE8B0" opacity=".85"/><path d="M100 78v94M66 125h68" stroke="#5A4E6E" stroke-width="5"/><rect x="94" y="132" width="12" height="30" fill="#FFFDF7"/><path class="flame" d="M100 130c-5-6-3-13 0-17 3 4 5 11 0 17z" fill="#F2A93B"/>',
      b5: '<rect width="200" height="260" fill="#E6D08A"/><rect x="0" y="0" width="60" height="260" fill="#D4BB6E"/><rect x="140" y="0" width="60" height="260" fill="#C9AE60"/><g fill="#8E7A45" opacity=".55"><rect x="14" y="30" width="22" height="30"/><rect x="14" y="90" width="22" height="30"/><rect x="160" y="50" width="22" height="30"/><rect x="160" y="120" width="22" height="30"/><rect x="84" y="40" width="30" height="38"/></g><rect x="84" y="110" width="30" height="38" fill="#FFE9A8"/><path d="M84 129h30M99 110v38" stroke="#8E7A45" stroke-width="3"/><path d="M60 260l18-40h44l18 40z" fill="#7A6A4A"/><path d="M70 240h60M74 230h52M78 220h44" stroke="#5E5038" stroke-width="3"/>',
      b6: '<rect width="200" height="260" fill="#EAF2F6"/><path d="M0 170c60-10 140-10 200 0v90H0z" fill="#D9C87A"/><path d="M0 200c70-6 140-6 200 0v60H0z" fill="#B9C97A"/><path d="M100 260c-6-30 20-50 4-90" stroke="#E8DDB0" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M58 178c2-20 0-36-4-48M54 150l-14-10M56 140l14-12" stroke="#5A4632" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="54" cy="96" r="38" fill="#4E6B3A"/><circle cx="28" cy="112" r="22" fill="#5D7A44"/><circle cx="80" cy="110" r="24" fill="#5D7A44"/><circle cx="56" cy="72" r="24" fill="#6B8A4E"/><path d="M150 160c0-10 0-20 2-28" stroke="#F4F4F0" stroke-width="4"/><ellipse cx="152" cy="126" rx="10" ry="16" fill="#9CBF7A"/>',
      b7: '<rect width="200" height="260" fill="#3B2F5C"/><circle cx="130" cy="70" r="36" fill="#F6EBC8"/><circle cx="120" cy="62" r="6" fill="#E5D6A8"/><g fill="#F6EBC8"><path d="M40 40l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M170 140l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z"/><circle cx="70" cy="90" r="1.6"/><circle cx="30" cy="120" r="1.4"/></g><path d="M0 260V200h30v-20h20v20h20v-30c0-14 10-22 16-26 6 4 16 12 16 26v30h20v-24h24v24h20v-16c0-10 7-16 12-18 5 2 12 8 12 18v76z" fill="#1F1A33"/><circle cx="86" cy="140" r="3" fill="#F6EBC8"/>',
      b8: '<rect width="200" height="260" fill="#F7E3C4"/><circle cx="150" cy="60" r="22" fill="#F6C27A"/><path d="M0 160c60-10 140-10 200 0v100H0z" fill="#D9C08E"/><path d="M40 160c0-22 18-36 40-36s40 14 40 36z" fill="#FFF8EE"/><rect x="40" y="158" width="80" height="26" fill="#FFF8EE"/><path d="M48 158h64" stroke="#A9553A" stroke-width="4"/><path d="M80 124v-6" stroke="#8A6A58" stroke-width="3"/><rect x="74" y="164" width="12" height="20" fill="#A9553A"/><path d="M30 236l70-14 70 14v12l-70-10-70 10z" fill="#FFFDF7"/><path d="M100 222v26" stroke="#D9C2A3" stroke-width="2"/><path d="M44 236h44M112 236h44M48 242h36M116 242h36" stroke="#D9C2A3" stroke-width="2"/><path d="M150 230l30-50" stroke="#5A3A2A" stroke-width="2.4"/><path d="M180 180c-10 4-18 14-20 26 10-4 18-14 20-26z" fill="#8FB7C9"/>'
    },

    /* Bakes (viewBox 0 0 120 80) — used on cards and on the oven tray */
    bakes: {
      cinnamon: '<ellipse cx="60" cy="64" rx="54" ry="12" fill="#fff" stroke="#EAD9C6" stroke-width="2"/><g><circle cx="34" cy="50" r="16" fill="#D9934B"/><circle cx="62" cy="44" r="18" fill="#C97F3D"/><circle cx="88" cy="52" r="15" fill="#D9934B"/></g><g fill="none" stroke="#8A4F23" stroke-width="2.4" stroke-linecap="round"><path d="M34 50m-2 0a2 2 0 1 1 4 0a5 5 0 1 1-10 0a9 9 0 1 1 18 0"/><path d="M62 44m-2 0a2 2 0 1 1 4 0a6 6 0 1 1-12 0a10 10 0 1 1 20 0"/><path d="M88 52m-2 0a2 2 0 1 1 4 0a5 5 0 1 1-10 0a8 8 0 1 1 16 0"/></g><path d="M50 32q6 4 12 0t12 0" stroke="#FFF8EE" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
      napoleon: '<ellipse cx="60" cy="66" rx="52" ry="11" fill="#fff" stroke="#EAD9C6" stroke-width="2"/><path d="M24 60V26l66-8v42z" fill="#F3D9A4"/><path d="M24 34l66-8M24 42l66-8M24 50l66-8" stroke="#FFF5E1" stroke-width="4"/><path d="M90 18l10 8v34l-10 0z" fill="#E6C487"/><g fill="#E6C487"><circle cx="36" cy="22" r="2"/><circle cx="50" cy="20" r="2.4"/><circle cx="66" cy="18" r="2"/><circle cx="80" cy="16" r="2.2"/></g>',
      cookies: '<ellipse cx="60" cy="64" rx="54" ry="12" fill="#fff" stroke="#EAD9C6" stroke-width="2"/><circle cx="42" cy="46" r="20" fill="#D9A15E"/><circle cx="78" cy="50" r="18" fill="#E0AE6E"/><g fill="#5A3A2A"><circle cx="34" cy="40" r="3"/><circle cx="46" cy="50" r="3"/><circle cx="50" cy="38" r="2.4"/><circle cx="72" cy="46" r="3"/><circle cx="84" cy="54" r="2.6"/><circle cx="80" cy="42" r="2.2"/></g>',
      cupcakes: '<ellipse cx="60" cy="68" rx="50" ry="9" fill="#fff" stroke="#EAD9C6" stroke-width="2"/><path d="M38 66l-6-26h56l-6 26z" fill="#F4B7A0"/><path d="M44 40l3 26M54 40l1 26M66 40l-1 26M76 40l-3 26" stroke="#E8956B" stroke-width="2"/><path d="M30 42c0-10 8-14 14-12 2-8 10-12 16-12s14 4 16 12c6-2 14 2 14 12z" fill="#F6C9D8"/><path d="M40 34c6 2 14 2 20-2 6 4 14 4 20 2" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="60" cy="16" r="6" fill="#D9574C"/><path d="M60 10c2-5 6-7 9-7" stroke="#4CAF7A" stroke-width="2" fill="none"/>',
      charlotte: '<ellipse cx="60" cy="62" rx="54" ry="14" fill="#F6C9AE"/><ellipse cx="60" cy="52" rx="46" ry="16" fill="#E8B56A"/><g fill="none" stroke="#C97F3D" stroke-width="2.6" stroke-linecap="round"><path d="M28 50q8-8 16 0M44 44q8-8 16 0M60 50q8-8 16 0M76 44q8-8 16 0M40 58q8-8 16 0M62 58q8-8 16 0"/></g><g fill="#fff" opacity=".7"><circle cx="38" cy="46" r="1.4"/><circle cx="70" cy="40" r="1.4"/><circle cx="86" cy="54" r="1.4"/></g>',
      brownies: '<ellipse cx="60" cy="66" rx="52" ry="11" fill="#fff" stroke="#EAD9C6" stroke-width="2"/><rect x="22" y="38" width="34" height="26" rx="3" fill="#5A3A2A"/><rect x="62" y="40" width="34" height="24" rx="3" fill="#6B4632"/><rect x="40" y="18" width="34" height="24" rx="3" fill="#4E3123"/><path d="M26 44l8-3 8 4 8-3M66 46l8-3 8 4 8-3M44 24l8-3 8 4 8-3" stroke="#8A5A40" stroke-width="2" fill="none" stroke-linecap="round"/>'
    }
  };

  /* =========================================================
     Header, menu, active section, progress bar, reveals
     ========================================================= */
  /** Header — mobile menu (focus trap, scroll lock), active nav link, header shadow and scroll-progress bar. */
  function initHeader() {
    var header = $('.site-header');
    var toggle = $('.menu-toggle');
    var nav = $('#main-nav');
    var bar = $('.scroll-progress');

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', t(open ? 'a11y.menuClose' : 'a11y.menuOpen'));
      nav.classList.toggle('is-open', open);
      document.documentElement.classList.toggle('menu-lock', open); // stop the page behind from scrolling
      if (open) { var first = $('a', nav); if (first) first.focus(); }
    }
    var isOpen = function () { return toggle.getAttribute('aria-expanded') === 'true'; };
    // Focus cycle while open: menu links, menu language buttons, then the toggle (to close it).
    function trapItems() { return $$('a, button', nav).concat(toggle); }
    toggle.addEventListener('click', function () { setOpen(!isOpen()); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (!isOpen()) return;
      if (e.key === 'Escape') { setOpen(false); toggle.focus(); return; }
      if (e.key !== 'Tab') return;
      var items = trapItems();
      var i = items.indexOf(document.activeElement);
      e.preventDefault();
      var next = i === -1 ? 0 : (i + (e.shiftKey ? -1 : 1) + items.length) % items.length;
      items[next].focus();
    });
    // Close when focus (or a tap) lands anywhere outside the menu and its toggle.
    function outside(target) { return !nav.contains(target) && !toggle.contains(target); }
    document.addEventListener('focusin', function (e) { if (isOpen() && outside(e.target)) setOpen(false); });
    document.addEventListener('pointerdown', function (e) { if (isOpen() && outside(e.target)) setOpen(false); });
    window.matchMedia('(min-width: 1280px)').addEventListener('change', function (e) { if (e.matches) setOpen(false); });
    onLang(function () { toggle.setAttribute('aria-label', t(isOpen() ? 'a11y.menuClose' : 'a11y.menuOpen')); });

    scrollTasks.push(function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? clamp(window.scrollY / max, 0, 1) : 0).toFixed(4) + ')';
    });

    var links = $$('.nav-list a');
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (a) { a.removeAttribute('aria-current'); });
          if (byId[entry.target.id]) byId[entry.target.id].setAttribute('aria-current', 'location');
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      $$('main section[id]').forEach(function (s) { io.observe(s); });
    }
  }

  /** Fades in every .reveal element the first time it scrolls into view. */
  function initReveals() {
    var items = $$('.reveal');
    if (!('IntersectionObserver' in window)) { items.forEach(function (el) { el.classList.add('is-visible'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /** Swap a broken <img> for an illustrated fallback so no empty block is ever shown. */
  function guardImage(img, kind, labelKey, caption) {
    function fail() {
      if (img.dataset.failed) return;
      img.dataset.failed = '1';
      var wrap = document.createElement('div');
      wrap.innerHTML = ART.imgFallback(kind);
      var svg = wrap.firstChild;
      svg.setAttribute('role', 'img');
      svg.setAttribute('data-i18n-attr', 'aria-label:' + labelKey);
      I18n.ready.then(function () { svg.setAttribute('aria-label', t(labelKey)); });
      img.hidden = true;
      img.parentNode.insertBefore(svg, img);
      if (caption) {
        var cap = document.createElement('figcaption');
        cap.setAttribute('data-i18n', caption);
        I18n.ready.then(function () { cap.textContent = t(caption); });
        img.parentNode.appendChild(cap);
      }
    }
    if (img.complete && img.naturalWidth === 0) fail();
    else img.addEventListener('error', fail);
  }

  /* =========================================================
     Evening garden (easter egg: press the sun 3 times)
     ========================================================= */
  var THEME_KEY = 'sabina-theme';
  /** Evening garden — three presses on the hero sun toggle html.evening; the choice is saved (sabina-theme). */
  function initTheme() {
    var sun = $('.scene-sun');
    var root = document.documentElement;
    var count = 0;
    var timer;
    function label() { sun.setAttribute('aria-label', t(root.classList.contains('evening') ? 'a11y.moonNight' : 'a11y.sunDay')); }
    onLang(label);
    sun.addEventListener('click', function () {
      if (!reduced()) replayClass(sun, 'is-poked', 450);
      count++;
      clearTimeout(timer);
      timer = setTimeout(function () { count = 0; }, 1800);
      if (count < 3) return;
      count = 0;
      var evening = root.classList.toggle('evening');
      try { localStorage.setItem(THEME_KEY, evening ? 'evening' : 'day'); } catch (e) { /* ignore */ }
      label();
      toast(t(evening ? 'a11y.eveningOn' : 'a11y.eveningOff'));
    });
  }

  /* =========================================================
     "Pause animations" toggle
     ========================================================= */
  var MOTION_KEY = 'sabina-motion';
  /** "Pause animations" — pauses every CSS animation (html.paused) and every JS effect loop (via reduced()); remembered. */
  function initMotion() {
    var buttons = $$('.motion-toggle');
    function render() { buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(paused())); }); }
    render();
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var on = document.documentElement.classList.toggle('paused');
        try { localStorage.setItem(MOTION_KEY, on ? 'paused' : 'playing'); } catch (e) { /* ignore */ }
        render();
        document.dispatchEvent(new Event('motionchange'));
        runScrollTasks();
      });
    });
  }

  /* =========================================================
     Hero: typing line, photo fallback, ticker, trees, note
     ========================================================= */
  /** #home — typing line, hero photo fallback, "Currently" ticker, shaking trees and the hello note. */
  function initHero() {
    var out = $('.typing-text');
    var typingLine = $('.hero-typing');
    var token = 0;
    var CYCLES = 2;       // the typing line stops after two full cycles (WCAG 2.2.2)
    var finished = false;
    function settle(lines) { out.textContent = lines[0]; typingLine.classList.add('is-done'); }
    async function run() {
      var my = ++token;
      var lines = t('hero.typing');
      if (!Array.isArray(lines) || !lines.length) return;
      if (finished || reduced()) { settle(lines); return; }
      typingLine.classList.remove('is-done');
      for (var cycle = 0; cycle < CYCLES; cycle++) {
        for (var i = 0; i < lines.length; i++) {
          var line = lines[i];
          for (var c = 1; c <= line.length; c++) { if (my !== token) return; out.textContent = line.slice(0, c); await wait(55); }
          await wait(1700);
          for (var d = line.length; d >= 0; d--) { if (my !== token) return; out.textContent = line.slice(0, d); await wait(25); }
          await wait(350);
        }
      }
      if (my !== token) return;
      finished = true;
      settle(lines);
    }
    onLang(run);
    motionQuery.addEventListener('change', run);
    document.addEventListener('motionchange', run);

    // Hero photo -> illustrated placeholder if missing
    var img = $('.hero-photo');
    var placeholder = $('.photo-placeholder');
    function fail() { img.hidden = true; placeholder.hidden = false; }
    if (img.complete && img.naturalWidth === 0) fail(); else img.addEventListener('error', fail);

    // Ticker: duplicate items so the loop is seamless; pause button
    var ticker = $('.ticker');
    var track = $('.ticker-track', ticker);
    var toggle = $('.ticker-toggle', ticker);
    onLang(function () {
      $$('[aria-hidden="true"]', track).forEach(function (li) { li.remove(); });
      $$('li', track).forEach(function (li) {
        var copy = document.createElement('li');
        copy.textContent = li.textContent;
        copy.setAttribute('aria-hidden', 'true');
        track.appendChild(copy);
      });
      toggle.setAttribute('aria-label', t(ticker.classList.contains('is-paused') ? 'a11y.play' : 'a11y.pause'));
    });
    toggle.addEventListener('click', function () {
      var paused = ticker.classList.toggle('is-paused');
      toggle.setAttribute('aria-pressed', String(paused));
      toggle.setAttribute('aria-label', t(paused ? 'a11y.play' : 'a11y.pause'));
    });

    // Below 600px the marquee is replaced by one item at a time that fades every 4 s.
    // It stops while paused, focused, in a hidden tab, or with reduced motion.
    var smallScreen = window.matchMedia('(max-width: 599px)');
    var tickIndex = 0;
    function showTick(i) {
      var items = $$('li:not([aria-hidden])', track);
      tickIndex = (i + items.length) % items.length;
      items.forEach(function (li, k) { li.classList.toggle('is-current', k === tickIndex); });
    }
    showTick(0);
    setInterval(function () {
      if (!smallScreen.matches || reduced() || document.hidden ||
          ticker.classList.contains('is-paused') || ticker.matches(':focus-within')) return;
      showTick(tickIndex + 1);
    }, 4000);

    // Trees: shake, drop leaves / apples, and a hello note from the left tree
    var scene = $('.hero-scene');
    var note = $('.tree-note', scene);
    var noteTimer;
    $$('.scene-tree', scene).forEach(function (tree) {
      tree.addEventListener('click', function () {
        var kind = tree.getAttribute('data-tree');
        if (!reduced()) {
          replayClass(tree, 'is-shaking', 800);
          dropFrom(tree, kind === 'apple' ? 'apple' : 'leaf');
        }
        if (kind === 'note') {
          note.textContent = t('hero.treeNote');
          if (!reduced()) replayClass(note, 'is-falling', 1000);
          clearTimeout(noteTimer);
          noteTimer = setTimeout(function () { note.textContent = ''; }, 5000);
        }
      });
    });

    function dropFrom(tree, kind) {
      var sr = scene.getBoundingClientRect();
      var tr = tree.getBoundingClientRect();
      for (var i = 0; i < 3; i++) {
        var d = document.createElement('span');
        d.className = 'drop';
        d.innerHTML = kind === 'apple'
          ? '<svg viewBox="0 0 14 14"><circle cx="7" cy="8" r="5.5" fill="#E2574C"/><path d="M7 3c0-2 1-3 3-3" stroke="#5A3A2A" stroke-width="1.4" fill="none"/></svg>'
          : '<svg viewBox="0 0 14 14"><path d="M1 13C1 6 6 1 13 1c0 7-5 12-12 12z" fill="#6CC294"/></svg>';
        var x = tr.left - sr.left + tr.width * (0.25 + Math.random() * 0.5);
        var y = tr.top - sr.top + tr.height * (0.2 + Math.random() * 0.3);
        d.style.left = x + 'px';
        d.style.top = y + 'px';
        scene.appendChild(d);
        var dy = tr.bottom - sr.top - y + Math.random() * 10;
        var dx = (Math.random() * 2 - 1) * 18;
        var anim = d.animate([
          { transform: 'translate(0,0) rotate(0deg)', opacity: 0 },
          { opacity: 1, offset: 0.1 },
          { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (kind === 'apple' ? 90 : 220) + 'deg)', opacity: 1, offset: 0.75 },
          { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (kind === 'apple' ? 90 : 220) + 'deg)', opacity: 0 }
        ], { duration: 1150, delay: i * 90, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'backwards' });
        anim.onfinish = d.remove.bind(d);
      }
    }
  }

  /* =========================================================
     Scenery: garden dividers, edge trees, flowers & butterflies
     ========================================================= */
  var FLOWER_COLORS = ['#F4B7A0', '#F6D28B', '#D9A7C7', '#B9D7F0', '#F6C9D8'];

  function dividerSVG(seed) {
    var rnd = seeded(seed);
    var greens = ['#86D0A5', '#6CC294', '#A8D5BA', '#5DB886'];
    var pick = function (arr) { return arr[Math.floor(rnd() * arr.length)]; };
    var parts = ['<path d="M0 62 C 160 52 320 60 500 58 S 840 52 1000 60 V70 H0z" fill="#BFE0CB"/>'];
    var n = 14 + Math.floor(rnd() * 5);
    for (var i = 0; i < n; i++) {
      var x = (i + 0.15 + rnd() * 0.7) * (1000 / n);
      var r = rnd();
      if (r < 0.24) {           // round fairy-tale tree
        var h = 18 + rnd() * 18;
        var cr = 10 + rnd() * 8;
        parts.push('<path d="M' + x.toFixed(1) + ' 62V' + (62 - h).toFixed(1) + '" stroke="#A97C5B" stroke-width="4" stroke-linecap="round"/>');
        parts.push('<circle cx="' + x.toFixed(1) + '" cy="' + (62 - h - cr * 0.6).toFixed(1) + '" r="' + cr.toFixed(1) + '" fill="' + pick(greens) + '"/>');
        if (rnd() < 0.5) parts.push('<circle cx="' + (x - cr * 0.6).toFixed(1) + '" cy="' + (62 - h).toFixed(1) + '" r="' + (cr * 0.6).toFixed(1) + '" fill="' + pick(greens) + '"/>');
      } else if (r < 0.58) {    // bush
        var br = 7 + rnd() * 6;
        parts.push('<circle cx="' + x.toFixed(1) + '" cy="' + (60 - br * 0.5).toFixed(1) + '" r="' + br.toFixed(1) + '" fill="' + pick(greens) + '"/>');
        parts.push('<circle cx="' + (x + br * 0.9).toFixed(1) + '" cy="' + (61 - br * 0.3).toFixed(1) + '" r="' + (br * 0.7).toFixed(1) + '" fill="' + pick(greens) + '"/>');
      } else {                  // flower
        var fh = 8 + rnd() * 14;
        parts.push('<path d="M' + x.toFixed(1) + ' 62V' + (62 - fh).toFixed(1) + '" stroke="#4CAF7A" stroke-width="2"/>');
        parts.push('<circle cx="' + x.toFixed(1) + '" cy="' + (62 - fh).toFixed(1) + '" r="' + (3 + rnd() * 2).toFixed(1) + '" fill="' + pick(FLOWER_COLORS) + '"/>');
      }
    }
    return '<svg viewBox="0 0 1000 70" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">' + parts.join('') + '</svg>';
  }

  var perched = [];

  function spawnButterfly(fromEl) {
    var from = fromEl.getBoundingClientRect();
    var sx = from.left + from.width / 2;
    var sy = from.top + 6;
    var titles = $$('.section-title, .hero-title').filter(function (h) {
      var r = h.getBoundingClientRect();
      return r.bottom > 70 && r.top < window.innerHeight - 20;
    });
    var target = titles.length ? titles[Math.floor(Math.random() * titles.length)] : null;
    var ex, ey;
    if (target) {
      var range = document.createRange();
      range.selectNodeContents(target);
      var rects = range.getClientRects();
      var last = rects[rects.length - 1] || target.getBoundingClientRect();
      ex = Math.min(last.right + 18, window.innerWidth - 20);
      ey = last.top + 4;
    } else {
      ex = sx + (Math.random() * 2 - 1) * 200;
      ey = -40;
    }

    var bf = document.createElement('span');
    bf.className = 'butterfly is-flying';
    bf.setAttribute('aria-hidden', 'true');
    bf.innerHTML = ART.butterfly;

    function perch() {
      if (!target) { bf.remove(); return; }
      var head = target.parentNode;
      var hr = head.getBoundingClientRect();
      bf.classList.remove('is-flying');
      bf.classList.add('is-perched');
      bf.style.transform = '';
      bf.style.left = (ex - hr.left) + 'px';
      bf.style.top = (ey - hr.top) + 'px';
      head.appendChild(bf);
      perched.push(bf);
      if (perched.length > 3) perched.shift().remove();
    }

    if (reduced()) { perch(); return; }
    document.body.appendChild(bf);
    var mx = (sx + ex) / 2 + (Math.random() * 2 - 1) * 120;
    var my = Math.min(sy, ey) - 80;
    var anim = bf.animate([
      { transform: 'translate(' + sx + 'px,' + sy + 'px) rotate(0deg)' },
      { transform: 'translate(' + mx + 'px,' + my + 'px) rotate(-14deg)', offset: 0.5 },
      { transform: 'translate(' + ex + 'px,' + ey + 'px) rotate(6deg)' }
    ], { duration: 1200, easing: 'ease-in-out', fill: 'forwards' });
    anim.onfinish = function () { anim.cancel(); perch(); };
  }

  /** Scenery shared by all sections — garden dividers, interactive flowers + butterflies, parallax edge trees. */
  function initScenery() {
    // Dividers: a row of trees, bushes and flowers (each one different)
    $$('.garden-divider').forEach(function (div) {
      div.innerHTML = dividerSVG(parseInt(div.getAttribute('data-seed'), 10) || 1);
      var at = div.getAttribute('data-flower');
      if (at) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bloom-flower';
        btn.setAttribute('data-i18n-attr', 'aria-label:a11y.flower');
        I18n.ready.then(function () { btn.setAttribute('aria-label', t('a11y.flower')); });
        btn.style.left = at + '%';
        btn.style.bottom = '6px';
        div.appendChild(btn);
      }
    });

    // Interactive flowers (hero + dividers): bloom and release a butterfly
    $$('.bloom-flower').forEach(function (btn, i) {
      btn.innerHTML = ART.flower(FLOWER_COLORS[i % FLOWER_COLORS.length]);
      btn.addEventListener('click', function () {
        btn.classList.add('is-bloomed');
        spawnButterfly(btn);
      });
    });
    I18n.onChange(function () { perched.forEach(function (b) { b.remove(); }); perched = []; });
    window.addEventListener('resize', function () { perched.forEach(function (b) { b.remove(); }); perched = []; });

    // Edge trees with gentle parallax (wide screens)
    var edges = $$('.edge-deco');
    edges.forEach(function (box) {
      var rnd = seeded(parseInt(box.getAttribute('data-edge'), 10) || 1);
      box.innerHTML = '<div class="edge-tree left">' + ART.edgeTree(rnd) + '</div><div class="edge-tree right">' + ART.edgeTree(rnd) + '</div>';
    });
    var wide = window.matchMedia('(min-width: 1320px)');
    scrollTasks.push(function () {
      if (!wide.matches || reduced()) return;
      edges.forEach(function (box) {
        var r = box.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        var off = (r.top + r.height / 2 - window.innerHeight / 2);
        box.children[0].style.transform = 'translateY(' + (off * -0.12).toFixed(1) + 'px)';
        box.children[1].style.transform = 'translateY(' + (off * -0.07).toFixed(1) + 'px)';
      });
    });
  }

  /* =========================================================
     About: education timeline draws itself on scroll
     ========================================================= */
  /** #about — the education timeline line grows with scroll and lights each item it reaches. */
  function initAbout() {
    var tl = $('#timeline');
    var fill = $('.timeline-fill', tl);
    var items = $$('.timeline-item', tl);
    scrollTasks.push(function () {
      var p = 1;
      if (!reduced()) {
        var r = tl.getBoundingClientRect();
        p = clamp((window.innerHeight * 0.75 - r.top) / r.height, 0, 1);
      }
      fill.style.transform = 'scaleY(' + p.toFixed(3) + ')';
      items.forEach(function (item) {
        item.classList.toggle('is-active', p >= (item.offsetTop + 18) / tl.offsetHeight - 0.02);
      });
    });
  }

  /* =========================================================
     Subjects: flip cards, seeds that sprout, mini visualisations
     ========================================================= */
  var CODE = {
    py: 'for step in range(1, 4):\n    print("step", step)\n\nprint("done!")',
    cpp: '#include <iostream>\n\nint main() {\n  for (int s = 1; s <= 3; s++)\n    std::cout << "step " << s << "\\n";\n  std::cout << "done!";\n}'
  };

  var VIZ = {
    pp: function (card) {
      var out = $('code', card);
      var buttons = $$('[data-code]', card);
      var lang = 'py';
      var token = 0;
      async function type() {
        var my = ++token;
        var src = CODE[lang];
        if (reduced()) { out.textContent = src; return; }
        for (var i = 1; i <= src.length; i++) {
          if (my !== token) return;
          out.textContent = src.slice(0, i);
          await wait(src[i - 1] === '\n' ? 140 : 26);
        }
      }
      buttons.forEach(function (b) {
        b.addEventListener('click', function () {
          lang = b.getAttribute('data-code');
          buttons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          type();
        });
      });
      out.textContent = CODE.py;
      return { show: type, hide: function () { token++; } };
    },

    dm: function (card) {
      var svg = $('.viz-clusters', card);
      var btn = $('[data-action="cluster"]', card);
      var centers = [[52, 40, '#3E9C6A'], [165, 40, '#D9774A'], [110, 92, '#5B7FBF']];
      var rnd = seeded(11);
      for (var i = 0; i < 27; i++) {
        var c = centers[i % 3];
        var ang = rnd() * Math.PI * 2;
        var rad = 3 + rnd() * 15;
        var dot = svgEl('circle', { r: '4', 'class': 'dm-dot' });
        dot.style.setProperty('--sx', (12 + rnd() * 196).toFixed(1));
        dot.style.setProperty('--sy', (10 + rnd() * 100).toFixed(1));
        dot.style.setProperty('--cx', (c[0] + Math.cos(ang) * rad * 1.4).toFixed(1));
        dot.style.setProperty('--cy', (c[1] + Math.sin(ang) * rad).toFixed(1));
        dot.style.setProperty('--c', c[2]);
        dot.style.transitionDelay = (i * 14) + 'ms';
        svg.appendChild(dot);
      }
      centers.forEach(function (c) {
        var g = svgEl('g', { 'class': 'dm-centroid', transform: 'translate(' + c[0] + ' ' + c[1] + ')' });
        g.appendChild(svgEl('path', { d: 'M-6 0H6M0-6V6', stroke: c[2], 'stroke-width': '3', 'stroke-linecap': 'round' }));
        svg.appendChild(g);
      });
      var on = false;
      function set(value) {
        on = value;
        svg.classList.toggle('is-clustered', on);
        btn.setAttribute('aria-pressed', String(on));
        btn.textContent = t(on ? 'subjects.dm.scatter' : 'subjects.dm.cluster');
      }
      btn.addEventListener('click', function () { set(!on); });
      svg.addEventListener('pointerenter', function () { set(true); });
      onLang(function () { set(on); });
      var timer;
      return {
        show: function () { clearTimeout(timer); timer = setTimeout(function () { set(true); }, reduced() ? 0 : 600); },
        hide: function () { clearTimeout(timer); set(false); }
      };
    },

    stats: function (card) {
      var svg = $('.viz-bell', card);
      var btn = $('[data-action="replay"]', card);
      var base = 108, height = 86, mid = 110, sd = 36;
      var pdf = function (x) { var z = (x - mid) / sd; return Math.exp(-z * z / 2); };
      var n = 11, x0 = 11, bw = 198 / n;
      for (var i = 0; i < n; i++) {
        var x = x0 + i * bw;
        var h = height * 0.92 * pdf(x + bw / 2);
        var bar = svgEl('rect', { x: (x + 2).toFixed(1), y: (base - h).toFixed(1), width: (bw - 4).toFixed(1), height: h.toFixed(1), rx: '2', 'class': 'bell-bar' });
        bar.style.transitionDelay = (i * 45) + 'ms';
        svg.appendChild(bar);
      }
      var d = '';
      for (var px = 6; px <= 214; px += 4) d += (d ? ' L' : 'M') + px + ' ' + (base - height * pdf(px)).toFixed(1);
      svg.appendChild(svgEl('path', { d: 'M4 ' + base + 'H216', 'class': 'bell-axis' }));
      svg.appendChild(svgEl('path', { d: d, 'class': 'bell-curve', pathLength: '1' }));
      function play() {
        svg.classList.add('no-anim');
        svg.classList.remove('is-drawn');
        void svg.getBoundingClientRect();
        svg.classList.remove('no-anim');
        requestAnimationFrame(function () { svg.classList.add('is-drawn'); });
      }
      btn.addEventListener('click', play);
      return { show: play };
    },

    db: function (card) {
      var svg = $('.viz-er', card);
      var links = $$('.er-link', svg);
      $$('.er-table', svg).forEach(function (table) {
        var name = table.getAttribute('data-table');
        table.addEventListener('pointerenter', function () {
          table.classList.add('is-hot');
          links.forEach(function (l) { l.classList.toggle('is-hot', l.getAttribute('data-a') === name || l.getAttribute('data-b') === name); });
        });
        table.addEventListener('pointerleave', function () { $$('.is-hot', svg).forEach(function (el) { el.classList.remove('is-hot'); }); });
      });
      return null;
    },

    la: function (card) {
      var grid = $('.la-grid', card);
      var readout = $('.matrix-readout', card);
      var buttons = $$('[data-transform]', card);
      for (var v = -40; v <= 40; v += 10) {
        var strong = v === 0 ? ' la-axis' : '';
        grid.appendChild(svgEl('path', { d: 'M' + v + ' -40V40', 'class': 'la-line' + strong }));
        grid.appendChild(svgEl('path', { d: 'M-40 ' + v + 'H40', 'class': 'la-line' + strong }));
      }
      grid.appendChild(svgEl('path', { d: 'M0 0H30', 'class': 'la-vec la-i' }));
      grid.appendChild(svgEl('path', { d: 'M30 -5L38 0L30 5z', 'class': 'la-head la-i' }));
      grid.appendChild(svgEl('path', { d: 'M0 0V-30', 'class': 'la-vec la-j' }));
      grid.appendChild(svgEl('path', { d: 'M-5 -30L0 -38L5 -30z', 'class': 'la-head la-j' }));
      // CSS matrix(a,b,c,d) in screen space (y down) and the same matrix in math notation
      var M = {
        reset: { css: 'matrix(1,0,0,1,0,0)', text: '[ 1  0 ; 0  1 ]' },
        rotate: { css: 'matrix(0.866,-0.5,0.5,0.866,0,0)', text: '[ 0.87  −0.50 ; 0.50  0.87 ]' },
        shear: { css: 'matrix(1,0,-0.6,1,0,0)', text: '[ 1  0.6 ; 0  1 ]' }
      };
      buttons.forEach(function (b) {
        b.addEventListener('click', function () {
          var kind = b.getAttribute('data-transform');
          grid.style.transform = M[kind].css;
          readout.textContent = M[kind].text;
          buttons.forEach(function (x) { if (x.hasAttribute('aria-pressed')) x.setAttribute('aria-pressed', String(x === b && kind !== 'reset')); });
        });
      });
      return null;
    }
  };

  /** #subjects — flip cards (Enter/Space, Esc), seeds that sprout, one mini visualisation per subject (see VIZ). */
  function initSubjects() {
    $$('.subject-card').forEach(function (card) {
      var kind = card.getAttribute('data-subject');
      var front = $('.subject-front', card);
      var back = $('.subject-back', card);
      var flipBtn = $('.subject-flip', card);
      $('.seed', card).innerHTML = ART.seed;
      $('.sprout', card).innerHTML = '<svg viewBox="0 0 54 60"><ellipse cx="27" cy="57" rx="18" ry="3.5" fill="#A97C5B"/>' + ART.sprouts[kind] + '</svg>';
      var viz = VIZ[kind] ? VIZ[kind](card) : null;

      function set(open) {
        card.classList.toggle('is-flipped', open);
        flipBtn.setAttribute('aria-expanded', String(open));
        back.inert = !open;
        front.inert = open;
        if (open) { back.focus({ preventScroll: true }); if (viz && viz.show) viz.show(); }
        else { flipBtn.focus({ preventScroll: true }); if (viz && viz.hide) viz.hide(); }
      }
      flipBtn.addEventListener('click', function () { set(true); });
      $('.subject-back-btn', card).addEventListener('click', function () { set(false); });
      card.addEventListener('keydown', function (e) { if (e.key === 'Escape' && card.classList.contains('is-flipped')) set(false); });
    });
  }

  /* =========================================================
     Projects: tilt, card animations, case-study modal
     ========================================================= */
  var PROJECTS = {
    taxi: { url: 'https://github.com/sabinaibragimova23/mini-taxi-almaty', tags: ['databases', 'team'] },
    smoke: { url: 'https://github.com/sabinaibragimova23/smoking-status-prediction', tags: ['ml', 'lead'] }
  };

  function taxiAnimation(card) {
    var route = $('.taxi-route', card);
    var car = $('.taxi', card);
    var len = route.getTotalLength();
    var raf = 0;
    function place(p) {
      var at = p * len;
      var a = route.getPointAtLength(Math.max(0, at - 1));
      var b = route.getPointAtLength(Math.min(len, at + 1));
      var pt = route.getPointAtLength(at);
      var angle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI * 0.4;
      car.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') rotate(' + angle.toFixed(1) + ')');
    }
    place(0);
    return {
      play: function () {
        cancelAnimationFrame(raf);
        if (reduced()) { place(1); return; }
        var start = performance.now();
        var step = function (now) {
          var k = clamp((now - start) / 1200, 0, 1);
          place(ease(k));
          if (k < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      reset: function () { cancelAnimationFrame(raf); place(reduced() ? 1 : 0); }
    };
  }

  function ringAnimation(card) {
    var svg = $('.viz-ring', card);
    var timer;
    return {
      play: function () {
        clearTimeout(timer);
        svg.classList.remove('is-predicting', 'is-done');
        void svg.getBoundingClientRect();
        svg.classList.add('is-predicting');
        timer = setTimeout(function () { svg.classList.add('is-done'); }, reduced() ? 0 : 1200);
      },
      reset: function () {} // the finished ring stays visible; it replays on the next hover
    };
  }

  /** #projects — card tilt, taxi / prediction-ring animations, and the case-study <dialog>. */
  function initProjects() {
    $$('.project-card').forEach(function (card) {
      var anim = card.getAttribute('data-project') === 'taxi' ? taxiAnimation(card) : ringAnimation(card);
      whenVisible(card, anim.play, 0.5);
      card.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') anim.play(); });
      card.addEventListener('focusin', anim.play);
      card.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse' || reduced()) return;
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'perspective(900px) rotateX(' + (-y * 6).toFixed(2) + 'deg) rotateY(' + (x * 8).toFixed(2) + 'deg) translateY(-4px)';
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; anim.reset(); });
    });

    var modal = $('#project-modal');
    var openId = null;
    var opener = null;
    function fill() {
      var p = PROJECTS[openId];
      var base = 'projects.' + openId + '.';
      $('#modal-title').textContent = t(base + 'title');
      $('.m-idea', modal).textContent = t(base + 'idea');
      $('.m-role', modal).textContent = t(base + 'role');
      $('.m-learned', modal).textContent = t(base + 'learnedText');
      var did = $('.m-did', modal);
      did.textContent = '';
      (t(base + 'did') || []).forEach(function (s) { var li = document.createElement('li'); li.textContent = s; did.appendChild(li); });
      var tags = $('.modal-tags', modal);
      tags.textContent = '';
      p.tags.forEach(function (tag) { var li = document.createElement('li'); li.textContent = t('projects.tags.' + tag); tags.appendChild(li); });
      $('.modal-github', modal).href = p.url;
    }
    $$('.project-open').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openId = btn.getAttribute('data-project');
        opener = btn;
        fill();
        if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
        $('.modal-close', modal).focus();
      });
    });
    $('.modal-close', modal).addEventListener('click', function () { modal.close(); });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); });
    modal.addEventListener('close', function () { openId = null; if (opener) opener.focus(); });
    I18n.onChange(function () { if (openId) fill(); });
  }

  /* =========================================================
     Skill garden: plants, labels, bubbles, watering
     ========================================================= */
  var SKILLS = [
    { id: 'python', kind: 'grown', bloom: '#F4B7A0', top: 26 },
    { id: 'sql', kind: 'grown', bloom: '#F6D28B', top: 34 },
    { id: 'c', kind: 'sprout' },
    { id: 'cpp', kind: 'grown', bloom: '#D9A7C7', top: 30 },
    { id: 'java', kind: 'grown', bloom: '#F6C9D8', top: 40 },
    { id: 'agile', kind: 'sprout' },
    { id: 'html', kind: 'grown', bloom: '#F6D28B', top: 32 },
    { id: 'css', kind: 'grown', bloom: '#B9D7F0', top: 28 },
    { id: 'cyber', kind: 'sprout' },
    { id: 'figma', kind: 'grown', bloom: '#D9A7C7', top: 36 }
  ];

  function leaf(x, y, dir, size, color, cls) {
    var s = size;
    var tip = x + dir * s;
    return '<path' + (cls ? ' class="' + cls + '"' : '') + ' d="M' + x + ' ' + y + 'C' + (x + dir * s * 0.4) + ' ' + (y + 2) + ' ' + tip + ' ' + (y - s * 0.3) + ' ' + tip + ' ' + (y - s * 0.75) +
      'C' + (x + dir * s * 0.45) + ' ' + (y - s * 0.75) + ' ' + (x + dir * 3) + ' ' + (y - s * 0.4) + ' ' + x + ' ' + y + 'z" fill="' + color + '"/>';
  }

  function plantSVG(skill) {
    if (skill.kind === 'grown') {
      var top = skill.top;
      var petals = '';
      for (var i = 0; i < 6; i++) {
        var a = i * Math.PI / 3;
        petals += '<circle cx="' + (40 + Math.cos(a) * 8).toFixed(1) + '" cy="' + (top + Math.sin(a) * 8).toFixed(1) + '" r="6.5"/>';
      }
      return '<svg class="plant-svg" viewBox="0 0 80 150" aria-hidden="true" focusable="false"><g class="grow">' +
        '<path d="M40 150V' + (top + 6) + '" stroke="#2F6B4F" stroke-width="4" stroke-linecap="round"/>' +
        leaf(40, 128, -1, 24, '#4CAF7A') + leaf(40, 112, 1, 26, '#6CC294') + leaf(40, 92, -1, 22, '#6CC294') + leaf(40, 76, 1, 20, '#4CAF7A') +
        '<g class="petals" fill="' + skill.bloom + '">' + petals + '</g><circle cx="40" cy="' + top + '" r="5.2" fill="#E8A33D"/>' +
        '</g></svg>';
    }
    return '<svg class="plant-svg" viewBox="0 0 80 150" aria-hidden="true" focusable="false">' +
      '<g class="can"><path d="M6 78h20l-2 16H8z" fill="#8FB7C9"/><path d="M26 82l10-6" stroke="#8FB7C9" stroke-width="3" stroke-linecap="round"/><path d="M10 78c0-6 12-6 12 0" stroke="#6E98AB" stroke-width="2" fill="none"/></g>' +
      '<g class="drops" fill="#7FC4E8"><circle class="water-drop" cx="38" cy="86" r="2"/><circle class="water-drop" cx="41" cy="90" r="2"/><circle class="water-drop" cx="35" cy="92" r="1.8"/></g>' +
      '<g class="grow"><path d="M40 150V112" stroke="#2F6B4F" stroke-width="3.6" stroke-linecap="round"/>' +
      leaf(40, 118, -1, 16, '#6CC294') + leaf(40, 116, 1, 17, '#A8D5BA') +
      leaf(40, 134, 1, 13, '#86D0A5', 'leaf-extra l1') + leaf(40, 128, -1, 13, '#86D0A5', 'leaf-extra l2') + leaf(40, 112, 1, 12, '#6CC294', 'leaf-extra l3') +
      '</g></svg>';
  }

  /** #skills — builds the plant buttons, their stakes and "Where I used it" bubbles; sprouts can be watered; filters dim plants. */
  function initSkills() {
    var garden = $('#garden');
    var bed = $('#garden-bed');
    var bubble = $('#plant-bubble');
    var openBtn = null;

    SKILLS.forEach(function (s, i) {
      var li = document.createElement('li');
      li.setAttribute('data-kind', s.kind);
      li.innerHTML = '<button type="button" class="plant" data-skill="' + s.id + '" data-kind="' + s.kind + '" aria-expanded="false" aria-controls="plant-bubble">' +
        plantSVG(s) + '<span class="stake" aria-hidden="true"></span></button>';
      li.querySelector('.plant').style.setProperty('--i', i);
      bed.appendChild(li);
    });
    var plants = $$('.plant', bed);

    function labels() {
      plants.forEach(function (p) {
        var name = t('skills.names.' + p.getAttribute('data-skill'));
        var grown = p.getAttribute('data-kind') === 'grown';
        var level = t(grown ? 'skills.levelConfident' : 'skills.levelLearning');
        p.setAttribute('aria-label', t(grown ? 'skills.plantLabel' : 'skills.sproutLabel', { name: name, level: level }));
        $('.stake', p).textContent = name;
      });
      if (openBtn) fillBubble(openBtn);
    }
    onLang(labels);
    whenVisible(garden, function () { garden.classList.add('is-grown'); }, 0.25);

    function fillBubble(p) {
      var id = p.getAttribute('data-skill');
      var grown = p.getAttribute('data-kind') === 'grown';
      bubble.innerHTML = '';
      var head = document.createElement('div');
      head.className = 'bubble-head';
      var name = document.createElement('span');
      name.className = 'bubble-name';
      name.textContent = t('skills.names.' + id);
      var level = document.createElement('span');
      level.className = 'level ' + (grown ? 'level-grown' : 'level-sprout');
      level.textContent = t(grown ? 'skills.levelConfident' : 'skills.levelLearning');
      head.appendChild(name);
      head.appendChild(level);
      var label = document.createElement('p');
      label.className = 'bubble-label';
      label.textContent = t('skills.usedTitle');
      var text = document.createElement('p');
      text.className = 'bubble-text';
      text.textContent = t('skills.used.' + id);
      bubble.appendChild(head);
      bubble.appendChild(label);
      bubble.appendChild(text);
      if (!grown) {
        var g = document.createElement('p');
        g.className = 'bubble-grow';
        g.textContent = '🌱 ' + t('skills.stillGrowing');
        bubble.appendChild(g);
      }
    }

    function position(p) {
      var gr = garden.getBoundingClientRect();
      var pr = p.getBoundingClientRect();
      var w = bubble.offsetWidth;
      var h = bubble.offsetHeight;
      var center = pr.left - gr.left + pr.width / 2;
      var left = clamp(center - w / 2, 8, gr.width - w - 8);
      var svgTop = $('.plant-svg', p).getBoundingClientRect().top - gr.top;
      bubble.style.left = left + 'px';
      bubble.style.top = (svgTop - h + 6) + 'px';
      bubble.style.setProperty('--arrow-x', clamp(center - left, 20, w - 20) + 'px');
    }

    function close() {
      if (!openBtn) return;
      openBtn.classList.remove('is-open');
      openBtn.setAttribute('aria-expanded', 'false');
      openBtn = null;
      bubble.hidden = true;
    }

    function open(p) {
      close();
      openBtn = p;
      p.classList.add('is-open');
      p.setAttribute('aria-expanded', 'true');
      fillBubble(p);
      bubble.hidden = false;
      position(p);
    }

    plants.forEach(function (p) {
      p.addEventListener('click', function () {
        if (p.getAttribute('data-kind') === 'sprout') {
          var n = Math.min(3, (parseInt(p.getAttribute('data-water'), 10) || 0) + 1);
          if (!reduced()) replayClass(p, 'is-watering', 1300);
          setTimeout(function () { p.setAttribute('data-water', n); }, reduced() ? 0 : 500);
          open(p);
          return;
        }
        if (openBtn === p) close(); else open(p);
      });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openBtn) { var b = openBtn; close(); b.focus(); } });
    document.addEventListener('click', function (e) { if (openBtn && !e.target.closest('.plant') && !e.target.closest('#plant-bubble')) close(); });
    window.addEventListener('resize', function () { if (openBtn) position(openBtn); });

    var filters = $$('[data-filter]');
    filters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        close();
        filters.forEach(function (x) { x.setAttribute('aria-pressed', String(x === btn)); });
        $$('li', bed).forEach(function (li) {
          var match = f === 'all' || li.getAttribute('data-kind') === f;
          li.classList.toggle('is-dimmed', !match);
          $('.plant', li).tabIndex = match ? 0 : -1;
          if (match) li.removeAttribute('aria-hidden'); else li.setAttribute('aria-hidden', 'true');
        });
      });
    });
  }

  /* =========================================================
     Achievements: ornaments on a branch
     ========================================================= */
  /** #achievements — ornaments swing and open their description; the terminal types its result. */
  function initAchievements() {
    var tree = $('#ach-tree');
    var buttons = $$('.ornament', tree);
    whenVisible(tree, function () { tree.classList.add('is-lit'); }, 0.4);

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var panel = document.getElementById(btn.getAttribute('aria-controls'));
        var wasOpen = btn.getAttribute('aria-expanded') === 'true';
        buttons.forEach(function (b) {
          b.setAttribute('aria-expanded', 'false');
          document.getElementById(b.getAttribute('aria-controls')).hidden = true;
        });
        if (!reduced()) replayClass(btn.parentNode, 'is-swinging', 1100);
        if (!wasOpen) {
          btn.setAttribute('aria-expanded', 'true');
          panel.hidden = false;
        }
      });
    });

    var run = $('.term-run');
    var out = $('.term-output');
    var status = $('.term-status');
    var typed = false;
    var token = 0;
    run.addEventListener('click', async function () {
      var my = ++token;
      var text = t('achievements.hackerResult');
      typed = true;
      status.textContent = '';
      if (reduced()) { out.textContent = text; status.textContent = text; return; }
      for (var i = 1; i <= text.length; i++) {
        if (my !== token) return;
        out.textContent = text.slice(0, i);
        await wait(45);
      }
      status.textContent = text;
    });
    I18n.onChange(function () { if (!typed) return; token++; out.textContent = t('achievements.hackerResult'); });
  }

  /* =========================================================
     Activities: photo slider, garland + confetti, staircase
     ========================================================= */
  var ORNAMENTS = [
    '<svg viewBox="0 0 20 20"><path d="M10 1l9 9-9 9-9-9z" fill="COLOR"/><circle cx="10" cy="10" r="2.6" fill="#FBFAF5"/></svg>',
    '<svg viewBox="0 0 24 20"><path d="M12 18V10C12 5 8 3 5 4.5S2 10 5.5 10 8 7 7 6M12 10c0-5 4-7 7-5.5S22 10 18.5 10 16 7 17 6" fill="none" stroke="COLOR" stroke-width="2.6" stroke-linecap="round"/></svg>',
    '<svg viewBox="0 0 20 20"><path d="M10 10C6 6 6 2 10 1c4 1 4 5 0 9zm0 0c4-4 8-4 9 0-1 4-5 4-9 0zm0 0c4 4 4 8 0 9-4-1-4-5 0-9zm0 0c-4 4-8 4-9 0 1-4 5-4 9 0z" fill="COLOR"/></svg>',
    '<svg viewBox="0 0 20 20"><path d="M2 18C2 9 9 2 18 2c0 9-7 16-16 16z" fill="COLOR"/><path d="M4 16 14 6" stroke="#fff" stroke-opacity=".6" stroke-width="1.4"/></svg>'
  ];
  var CONFETTI_COLORS = ['#4CAF7A', '#E8956B', '#B98A3E', '#7B2D32', '#5B7FBF', '#6CC294'];

  /** #activities — Student Government photo slider, garland + confetti, curator → coordinator staircase. */
  function initActivities() {
    // --- Photo slider with illustrated fallback ---
    var slider = $('.slider');
    var track = $('.slides', slider);
    var slides = $$('.slide', slider);
    var dotsBox = $('.slide-dots', slider);
    var status = $('.slide-status', slider);
    var index = 0;
    $$('img', slider).forEach(function (img) { guardImage(img, 'campus', 'activities.sgFallback'); });
    slides.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.addEventListener('click', function () { go(i); });
      dotsBox.appendChild(b);
    });
    var dots = $$('button', dotsBox);
    function go(i, announce) {
      index = (i + slides.length) % slides.length;
      track.style.transform = 'translateX(' + (-index * 100) + '%)';
      slides.forEach(function (s, k) {
        if (k === index) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
        s.setAttribute('aria-label', t('a11y.slide', { n: k + 1, total: slides.length }));
      });
      dots.forEach(function (d, k) {
        d.setAttribute('aria-current', String(k === index));
        d.setAttribute('aria-label', t('a11y.slide', { n: k + 1, total: slides.length }));
      });
      if (announce !== false) status.textContent = t('a11y.slide', { n: index + 1, total: slides.length });
    }
    $('.slide-prev', slider).addEventListener('click', function () { go(index - 1); });
    $('.slide-next', slider).addEventListener('click', function () { go(index + 1); });
    var startX = null;
    slider.addEventListener('pointerdown', function (e) { if (!e.target.closest('button')) startX = e.clientX; });
    slider.addEventListener('pointerup', function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
    });
    onLang(function () { go(index, false); });

    // --- Garland (built once) ---
    var garland = $('.garland');
    garland.setAttribute('preserveAspectRatio', 'xMidYMin meet');
    var gp = '<path d="M4 6 Q 300 52 596 6" fill="none" stroke="#8A6A58" stroke-width="2"/>';
    var bulbColors = ['#F2C14E', '#E8956B', '#6CC294', '#5B7FBF', '#D9A7C7'];
    for (var i = 1; i < 12; i++) {
      var k = i / 12;
      var x = (1 - k) * (1 - k) * 4 + 2 * (1 - k) * k * 300 + k * k * 596;
      var y = (1 - k) * (1 - k) * 6 + 2 * (1 - k) * k * 52 + k * k * 6;
      if (i % 2) {
        gp += '<circle class="bulb-glow" cx="' + x.toFixed(1) + '" cy="' + (y + 9).toFixed(1) + '" r="11" fill="#FFE08A"/>';
        gp += '<rect x="' + (x - 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="4" height="4" fill="#8A6A58"/>';
        gp += '<circle cx="' + x.toFixed(1) + '" cy="' + (y + 9).toFixed(1) + '" r="5.5" fill="' + bulbColors[i % bulbColors.length] + '"/>';
      } else {
        gp += '<path d="M' + (x - 8).toFixed(1) + ' ' + y.toFixed(1) + 'h16l-8 14z" fill="' + bulbColors[(i + 2) % bulbColors.length] + '"/>';
      }
    }
    garland.innerHTML = gp;

    // --- Celebrate: garland lights up + leaf / Nauryz-ornament confetti ---
    var card = $('#studgov');
    var layer = $('.confetti-layer', card);
    var btn = $('.confetti-btn', card);
    btn.addEventListener('click', function () {
      replayClass(garland, 'is-lit');
      if (reduced()) return; // reduced motion: the garland lights up, no confetti pieces are created
      var lr = layer.getBoundingClientRect();
      var br = btn.getBoundingClientRect();
      var ox = br.left - lr.left + br.width / 2;
      var oy = br.top - lr.top + br.height / 2;
      for (var i = 0; i < 14; i++) {
        var piece = document.createElement('span');
        piece.className = 'confetti-piece';
        piece.innerHTML = ORNAMENTS[i % ORNAMENTS.length].replace(/COLOR/g, CONFETTI_COLORS[i % CONFETTI_COLORS.length]);
        piece.style.left = ox + 'px';
        piece.style.top = oy + 'px';
        layer.appendChild(piece);
        var angle = (-165 + Math.random() * 150) * Math.PI / 180;
        var dist = 70 + Math.random() * 110;
        var dx = Math.cos(angle) * dist;
        var dy = Math.sin(angle) * dist;
        var spin = (Math.random() * 2 - 1) * 260;
        var anim = piece.animate([
            { transform: 'translate(0,0) rotate(0deg) scale(.4)', opacity: 1 },
            { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + spin + 'deg) scale(1)', opacity: 1, offset: 0.65 },
            { transform: 'translate(' + dx + 'px,' + (dy + 40) + 'px) rotate(' + spin * 1.3 + 'deg) scale(.9)', opacity: 0 }
          ], { duration: 1000 + Math.random() * 200, easing: 'cubic-bezier(.2,.7,.3,1)' });
        anim.onfinish = piece.remove.bind(piece);
      }
    });

    // --- Staircase: the marker climbs each responsibility step ---
    var stairs = $('.stairs');
    var steps = $$('.step', stairs);
    var climber = $('.climber', stairs);
    steps.forEach(function (s, i) { s.style.setProperty('--n', i); });
    var climbToken = 0;
    var reachedIdx = -1;
    function posOf(i) {
      var s = steps[i];
      return { x: s.offsetLeft - 30, y: s.offsetTop + s.offsetHeight / 2 - 12 };
    }
    function place(p) { climber.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px) rotate(-45deg)'; }
    async function climb() {
      var my = ++climbToken;
      climber.getAnimations().forEach(function (a) { a.cancel(); });
      steps.forEach(function (s) { s.classList.remove('is-reached'); });
      climber.style.opacity = '1';
      if (reduced()) {
        steps.forEach(function (s) { s.classList.add('is-reached'); });
        reachedIdx = steps.length - 1;
        place(posOf(reachedIdx));
        return;
      }
      var first = posOf(0);
      var prev = { x: first.x - 20, y: first.y + 34 };
      place(prev);
      for (var i = 0; i < steps.length; i++) {
        if (my !== climbToken) return;
        var next = posOf(i);
        var hop = climber.animate([
          { transform: 'translate(' + prev.x + 'px,' + prev.y + 'px) rotate(-45deg)' },
          { transform: 'translate(' + ((prev.x + next.x) / 2) + 'px,' + (Math.min(prev.y, next.y) - 14) + 'px) rotate(-45deg)', offset: 0.5 },
          { transform: 'translate(' + next.x + 'px,' + next.y + 'px) rotate(-45deg)' }
        ], { duration: 340, easing: 'ease-in-out', fill: 'forwards' });
        await hop.finished.catch(function () {});
        if (my !== climbToken) return;
        place(next);
        hop.cancel();
        steps[i].classList.add('is-reached');
        reachedIdx = i;
        prev = next;
        await wait(70);
      }
    }
    whenVisible(stairs, climb, 0.5);
    $('.stair-btn').addEventListener('click', climb);
    window.addEventListener('resize', function () { if (reachedIdx >= 0) place(posOf(reachedIdx)); });
    I18n.onChange(function () { requestAnimationFrame(function () { if (reachedIdx >= 0) place(posOf(reachedIdx)); }); });
  }

  /* =========================================================
     Bookshelf: 8 books, page-turn viewer, sleepy cat
     ========================================================= */
  var BOOK_LABELS = { b1: 'favourite', b2: 'finished', b4: 'reread' };

  /** #books — spine titles fit to size, page-turn viewer, sleepy cat that suggests a book. */
  function initBooks() {
    var viewer = $('#book-viewer');
    var book = $('.open-book', viewer);
    var books = $$('.book');
    var coverBack = $('.cover-back', viewer);
    var current = null;
    var busy = false;

    function fill(id) {
      var base = 'books.' + id + '.';
      var btn = books.filter(function (b) { return b.getAttribute('data-book') === id; })[0];
      viewer.style.setProperty('--book-c', btn.style.getPropertyValue('--c'));
      var label = $('.book-label', viewer);
      label.hidden = !BOOK_LABELS[id];
      label.textContent = BOOK_LABELS[id] ? t('books.labels.' + BOOK_LABELS[id]) : '';
      $('.book-title', viewer).textContent = t(base + 'title');
      $('.book-author', viewer).textContent = t(base + 'author');
      $('.book-note', viewer).textContent = t(base + 'note');
      $('.cover-title', viewer).textContent = t(base + 'title');
      coverBack.innerHTML = '<svg viewBox="0 0 200 260" preserveAspectRatio="xMidYMid slice" role="img">' + ART.books[id] + '</svg>';
      coverBack.firstChild.setAttribute('aria-label', t(base + 'artLabel'));
    }
    function markShelf(id) {
      books.forEach(function (b) { b.setAttribute('aria-expanded', String(b.getAttribute('data-book') === id)); });
    }
    function shut() { book.classList.remove('is-open'); return wait(reduced() ? 0 : 800); }
    async function open(id) {
      if (busy) return;
      busy = true;
      if (current === id) { await close(); busy = false; return; }
      if (current) await shut();
      current = id;
      markShelf(id);
      fill(id);
      viewer.hidden = false;
      void book.offsetWidth;
      viewer.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
      await wait(60);
      book.classList.add('is-open');
      $('.book-title', viewer).focus({ preventScroll: true });
      await wait(reduced() ? 0 : 850);
      busy = false;
    }
    async function close() {
      var returnTo = books.filter(function (b) { return b.getAttribute('data-book') === current; })[0];
      await shut();
      viewer.hidden = true;
      current = null;
      markShelf(null);
      if (returnTo) returnTo.focus();
    }
    // Shrink each spine's font (14px → 9px) until the full title fits in up to two lines.
    function fitSpines() {
      $$('.spine-title').forEach(function (el) {
        var size = 14;
        el.style.fontSize = size + 'px';
        while ((el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) && size > 9) {
          size -= 0.5;
          el.style.fontSize = size + 'px';
        }
      });
    }
    onLang(function () { requestAnimationFrame(fitSpines); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSpines);

    books.forEach(function (b) { b.addEventListener('click', function () { open(b.getAttribute('data-book')); }); });
    $('.book-close', viewer).addEventListener('click', function () { if (!busy) close(); });
    viewer.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !busy) close(); });
    I18n.onChange(function () { if (current) fill(current); });

    // Sleepy cat: stretches, speaks, and suggests a random book
    var cat = $('.shelf-cat');
    var bubble = $('.cat-bubble');
    var scroller = $('.shelf-scroll');
    var catTimer;
    cat.addEventListener('click', function () {
      clearTimeout(catTimer);
      books.forEach(function (b) { b.classList.remove('is-suggested'); });
      cat.classList.add('is-awake');
      if (!reduced()) replayClass(cat, 'is-stretching', 1000);
      bubble.textContent = t('books.catSays');
      var choices = books.filter(function (b) { return b.getAttribute('data-book') !== current; });
      var pick = choices[Math.floor(Math.random() * choices.length)];
      pick.classList.add('is-suggested');
      var target = pick.offsetLeft - scroller.clientWidth / 2 + pick.offsetWidth / 2;
      scroller.scrollTo({ left: Math.max(0, target), behavior: reduced() ? 'auto' : 'smooth' });
      catTimer = setTimeout(function () {
        pick.classList.remove('is-suggested');
        cat.classList.remove('is-awake');
        bubble.textContent = '';
      }, 3500);
    });
  }

  /* =========================================================
     Baking corner: oven with a random bake, mouse, recipe cards, gallery
     ========================================================= */
  var BAKE_IDS = ['cinnamon', 'napoleon', 'cookies', 'cupcakes', 'charlotte', 'brownies'];

  /** #baking — oven with a random bake and a crumb-stealing mouse, recipe flip cards, photo gallery fallbacks. */
  function initBaking() {
    $$('.bake-card').forEach(function (card) {
      $('.bake-art', card).innerHTML = '<svg viewBox="0 0 120 80">' + ART.bakes[card.getAttribute('data-bake')] + '</svg>';
      card.addEventListener('click', function () {
        card.setAttribute('aria-pressed', String(card.getAttribute('aria-pressed') !== 'true'));
      });
    });

    var oven = $('#oven');
    var btn = $('.bake-btn');
    var result = $('.bake-result');
    var trayBake = $('.tray-bake', oven);
    var state = 'idle';
    var last = null;

    function render() {
      btn.textContent = t(state === 'baking' ? 'baking.baking' : state === 'done' ? 'baking.bakeAgain' : 'baking.bakeButton');
      result.textContent = '';
      if (state === 'done' && last) {
        var strong = document.createElement('strong');
        strong.textContent = t('baking.todays', { name: t('baking.items.' + last + '.name') });
        result.appendChild(strong);
        result.appendChild(document.createTextNode(t('baking.items.' + last + '.why')));
      }
    }
    onLang(render);

    btn.addEventListener('click', async function () {
      if (state === 'baking') return;
      var choices = BAKE_IDS.filter(function (id) { return id !== last; });
      last = choices[Math.floor(Math.random() * choices.length)];
      oven.classList.remove('is-heating', 'is-done', 'is-mouse', 'crumb-taken');
      if (reduced()) {
        trayBake.innerHTML = ART.bakes[last];
        state = 'done';
        oven.classList.add('is-done', 'crumb-taken');
        render();
        return;
      }
      state = 'baking';
      btn.setAttribute('aria-disabled', 'true');
      render();
      void oven.offsetWidth;
      oven.classList.add('is-heating');
      await wait(2400);
      trayBake.innerHTML = ART.bakes[last];
      oven.classList.remove('is-heating');
      oven.classList.add('is-done');
      state = 'done';
      btn.removeAttribute('aria-disabled');
      render();
      // A tiny mouse peeks out and grabs a crumb
      await wait(900);
      oven.classList.add('is-mouse');
      await wait(550);
      oven.classList.add('crumb-taken');
      await wait(700);
      oven.classList.remove('is-mouse');
    });

    // Gallery: photos if present, illustrated "coming soon" cards otherwise
    var imgs = $$('.gallery img');
    imgs.forEach(function (img) { guardImage(img, 'bake', 'baking.photoSoon', 'baking.photoSoon'); });
    onLang(function () { imgs.forEach(function (img) { img.alt = t('baking.photo' + img.getAttribute('data-n') + 'Alt'); }); });
  }

  /* =========================================================
     Roadmap: garden trail, walking girl, wooden signs
     ========================================================= */
  /** #plans — draws the trail through the signs; the walker follows scroll, pauses at each sign and opens it. */
  function initPlans() {
    var trail = $('#trail');
    var svg = $('.trail-svg', trail);
    var base = $('.trail-base', svg);
    var walked = $('.trail-walked', svg);
    var walker = $('.walker', trail);
    var signs = $$('.sign', trail);
    var total = 0;
    var stops = [];
    var lastLen = -1;
    var lastX = null;
    var walkTimer;

    function build() {
      var box = trail.getBoundingClientRect();
      var W = trail.clientWidth;
      var H = trail.clientHeight;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.setAttribute('width', W);
      svg.setAttribute('height', H);
      var pts = signs.map(function (li) {
        var r = $('.sign-node', li).getBoundingClientRect();
        return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2];
      });
      var d = 'M' + pts[0][0] + ' 0 L' + pts[0][0] + ' ' + pts[0][1];
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i];
        var dy = (b[1] - a[1]) / 2;
        var swing = Math.abs(a[0] - b[0]) < 4 ? (i % 2 ? 46 : 30) : 0;
        d += ' C' + (a[0] + swing) + ' ' + (a[1] + dy) + ' ' + (b[0] + swing) + ' ' + (b[1] - dy) + ' ' + b[0] + ' ' + b[1];
      }
      base.setAttribute('d', d);
      walked.setAttribute('d', d);
      total = base.getTotalLength();
      // Path length at each sign: nearest sampled point
      stops = pts.map(function (p) {
        var best = 0, bestD = Infinity;
        for (var s = 0; s <= 400; s++) {
          var l = total * s / 400;
          var q = base.getPointAtLength(l);
          var dd = (q.x - p[0]) * (q.x - p[0]) + (q.y - p[1]) * (q.y - p[1]);
          if (dd < bestD) { bestD = dd; best = l; }
        }
        return best;
      });
      lastLen = -1;
      update();
    }

    function lengthFor(p) {
      var n = stops.length;
      var u = clamp(p / 0.85, 0, 1) * (n - 1);
      if (u >= n - 1) return stops[n - 1];
      var k = Math.floor(u);
      var f = u - k;
      var dwell = 0.35; // the walker pauses at each sign
      var g = clamp((f - dwell / 2) / (1 - dwell), 0, 1);
      return stops[k] + (stops[k + 1] - stops[k]) * ease(g);
    }

    function update() {
      if (!total) return;
      var len;
      if (reduced()) len = stops[stops.length - 1];
      else {
        var r = trail.getBoundingClientRect();
        len = lengthFor(clamp((window.innerHeight * 0.62 - r.top) / r.height, 0, 1));
      }
      if (Math.abs(len - lastLen) < 0.2) return;
      var pt = base.getPointAtLength(len);
      walker.style.transform = 'translate(' + pt.x.toFixed(1) + 'px,' + pt.y.toFixed(1) + 'px)';
      if (lastX !== null && Math.abs(pt.x - lastX) > 0.3) walker.classList.toggle('face-left', pt.x < lastX);
      if (lastLen >= 0 && !reduced()) {
        walker.classList.add('is-walking');
        clearTimeout(walkTimer);
        walkTimer = setTimeout(function () { walker.classList.remove('is-walking'); }, 180);
      }
      lastX = pt.x;
      lastLen = len;
      walked.style.strokeDasharray = len.toFixed(1) + ' ' + total.toFixed(1);
      signs.forEach(function (s, i) { s.classList.toggle('is-open', len >= stops[i] - 4); });
    }

    var resizeTimer;
    window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(build, 150); });
    onLang(function () { requestAnimationFrame(build); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
    scrollTasks.push(update);
  }

  /* =========================================================
     Contact: copy email, mailbox flag + flying letter
     ========================================================= */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }
  /** #contact — copy email: mailbox flag goes up, a letter flies out, toast confirms. */
  function initContact() {
    var mailbox = $('.mailbox');
    $$('.copy-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        copyText(btn.getAttribute('data-copy')).then(function (ok) {
          if (ok) replayClass(mailbox, 'is-sent');
          toast(t(ok ? 'contact.copied' : 'contact.copyFail'));
        });
      });
    });
  }

  /* =========================================================
     Boot
     ========================================================= */
  [
    // Page-wide behaviour first (dividers must exist before their flowers are wired)
    initHeader, initReveals, initTheme, initMotion, initScenery,
    // Then each section, in page order
    initHero, initAbout, initSubjects, initProjects, initSkills, initAchievements,
    initActivities, initBooks, initBaking, initPlans, initContact
  ].forEach(function (init) {
    try { init(); } catch (err) { console.error('[init]', init.name, err); } // one broken section never stops the rest
  });
  I18n.ready.then(runScrollTasks);
  motionQuery.addEventListener('change', runScrollTasks);
})();
