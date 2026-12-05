/**
 * main.js — navigation, scroll animations and the small interactions of every section.
 * Vanilla JS, no dependencies. Text always comes from I18n.t() (see js/i18n.js).
 * Every animation checks prefers-reduced-motion and shows its final state instead.
 */
(function () {
  'use strict';

  /* =========================================================
     Helpers
     ========================================================= */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduced = function () { return motionQuery.matches; };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var SVG_NS = 'http://www.w3.org/2000/svg';

  var I18n = window.I18n || { t: function () { return ''; }, onChange: function () {}, ready: Promise.resolve() };
  var t = function (key, vars) { return I18n.t(key, vars); };

  /** Run fn once the first language is loaded and after every language switch. */
  function onLang(fn) {
    I18n.ready.then(fn);
    I18n.onChange(fn);
  }

  /** Call cb once, the first time el scrolls into view. */
  function whenVisible(el, cb, threshold) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { cb(); return; }
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); cb(); }
    }, { threshold: threshold || 0.3 });
    io.observe(el);
  }

  /** One rAF-throttled scroll/resize loop shared by all scroll-driven effects. */
  var scrollTasks = [];
  var ticking = false;
  function runScrollTasks() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      scrollTasks.forEach(function (fn) { fn(); });
    });
  }
  window.addEventListener('scroll', runScrollTasks, { passive: true });
  window.addEventListener('resize', runScrollTasks);

  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    return el;
  }

  /* =========================================================
     Header, mobile menu, active section, reveals
     ========================================================= */
  function initHeader() {
    var header = $('.site-header');
    var toggle = $('.menu-toggle');
    var nav = $('#main-nav');

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', t(open ? 'a11y.menuClose' : 'a11y.menuOpen'));
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
    }
    var isOpen = function () { return toggle.getAttribute('aria-expanded') === 'true'; };

    toggle.addEventListener('click', function () { setOpen(!isOpen()); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) { setOpen(false); toggle.focus(); }
    });
    window.matchMedia('(min-width: 1180px)').addEventListener('change', function (e) { if (e.matches) setOpen(false); });
    onLang(function () { toggle.setAttribute('aria-label', t(isOpen() ? 'a11y.menuClose' : 'a11y.menuOpen')); });

    scrollTasks.push(function () { header.classList.toggle('is-scrolled', window.scrollY > 8); });

    // Highlight the nav link of the section in the middle of the screen
    var links = $$('.nav-list a');
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (a) { a.removeAttribute('aria-current'); });
          var link = byId[entry.target.id];
          if (link) link.setAttribute('aria-current', 'location');
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      $$('main section[id]').forEach(function (s) { io.observe(s); });
    }
  }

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

  /* =========================================================
     4.1 Hero: typing line + photo fallback
     ========================================================= */
  function initHero() {
    var out = $('.typing-text');
    var token = 0;

    async function run() {
      var my = ++token;
      var lines = t('hero.typing');
      if (!Array.isArray(lines) || !lines.length) return;
      if (reduced()) { out.textContent = lines[0]; return; }
      for (var i = 0; my === token; i = (i + 1) % lines.length) {
        var line = lines[i];
        for (var c = 1; c <= line.length; c++) {
          if (my !== token) return;
          out.textContent = line.slice(0, c);
          await wait(55);
        }
        await wait(1700);
        for (var d = line.length; d >= 0; d--) {
          if (my !== token) return;
          out.textContent = line.slice(0, d);
          await wait(25);
        }
        await wait(350);
      }
    }
    onLang(run);
    motionQuery.addEventListener('change', run);

    // Show the illustrated placeholder until assets/img/sabina.jpg exists
    var img = $('.hero-photo');
    var placeholder = $('.photo-placeholder');
    function fail() { img.hidden = true; placeholder.hidden = false; }
    if (img.complete && img.naturalWidth === 0) fail();
    else img.addEventListener('error', fail);
  }

  /* =========================================================
     4.2 Education timeline that draws itself on scroll
     ========================================================= */
  function initTimeline() {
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
        var at = (item.offsetTop + 18) / tl.offsetHeight;
        item.classList.toggle('is-active', p >= at - 0.02);
      });
    });
  }

  /* =========================================================
     4.3 Subject cards (flip) and their mini visualisations
     ========================================================= */
  var CODE = {
    py: 'for step in range(1, 4):\n    print("step", step)\n\nprint("done!")',
    cpp: '#include <iostream>\n\nint main() {\n  for (int s = 1; s <= 3; s++)\n    std::cout << "step " << s << "\\n";\n  std::cout << "done!";\n}'
  };

  var VIZ = {
    /* PP1/PP2: a tiny editor typing a snippet, with a Python / C++ toggle */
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

    /* Data Mining: scattered points that group into k-means style clusters */
    dm: function (card) {
      var svg = $('.viz-clusters', card);
      var btn = $('[data-action="cluster"]', card);
      var centers = [[52, 40, '#3E9C6A'], [165, 40, '#D9774A'], [110, 92, '#5B7FBF']];
      var seed = 11;
      var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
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

    /* Statistics: a bell curve draws itself while bars rise beneath it */
    stats: function (card) {
      var svg = $('.viz-bell', card);
      var btn = $('[data-action="replay"]', card);
      var base = 108, height = 86, mid = 110, sd = 36;
      var pdf = function (x) { var z = (x - mid) / sd; return Math.exp(-z * z / 2); };
      var n = 11, x0 = 11, w = 198, bw = w / n;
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

    /* Databases: hovering a table highlights its relationship lines */
    db: function (card) {
      var svg = $('.viz-er', card);
      var links = $$('.er-link', svg);
      $$('.er-table', svg).forEach(function (table) {
        var name = table.getAttribute('data-table');
        table.addEventListener('pointerenter', function () {
          table.classList.add('is-hot');
          links.forEach(function (l) {
            l.classList.toggle('is-hot', l.getAttribute('data-a') === name || l.getAttribute('data-b') === name);
          });
        });
        table.addEventListener('pointerleave', function () {
          $$('.is-hot', svg).forEach(function (el) { el.classList.remove('is-hot'); });
        });
      });
      return null;
    },

    /* Linear Algebra: a grid transformed by a 2×2 matrix */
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

      // CSS matrix(a,b,c,d) in screen space (y points down) and the same matrix written in math form
      var MATRICES = {
        reset: { css: 'matrix(1,0,0,1,0,0)', text: '[ 1  0 ; 0  1 ]' },
        rotate: { css: 'matrix(0.866,-0.5,0.5,0.866,0,0)', text: '[ 0.87  −0.50 ; 0.50  0.87 ]' },
        shear: { css: 'matrix(1,0,-0.6,1,0,0)', text: '[ 1  0.6 ; 0  1 ]' }
      };
      buttons.forEach(function (b) {
        b.addEventListener('click', function () {
          var kind = b.getAttribute('data-transform');
          grid.style.transform = MATRICES[kind].css;
          readout.textContent = MATRICES[kind].text;
          buttons.forEach(function (x) {
            if (x.hasAttribute('aria-pressed')) x.setAttribute('aria-pressed', String(x === b && kind !== 'reset'));
          });
        });
      });
      return null;
    }
  };

  function initSubjects() {
    $$('.subject-card').forEach(function (card) {
      var front = $('.subject-front', card);
      var back = $('.subject-back', card);
      var flipBtn = $('.subject-flip', card);
      var backBtn = $('.subject-back-btn', card);
      var factory = VIZ[card.getAttribute('data-subject')];
      var viz = factory ? factory(card) : null;

      function set(open) {
        card.classList.toggle('is-flipped', open);
        flipBtn.setAttribute('aria-expanded', String(open));
        back.inert = !open;
        front.inert = open;
        if (open) {
          back.focus({ preventScroll: true });
          if (viz && viz.show) viz.show();
        } else {
          flipBtn.focus({ preventScroll: true });
          if (viz && viz.hide) viz.hide();
        }
      }
      flipBtn.addEventListener('click', function () { set(true); });
      backBtn.addEventListener('click', function () { set(false); });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && card.classList.contains('is-flipped')) set(false);
      });
    });
  }

  /* =========================================================
     4.4 Projects: tilt, card animations, details modal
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
      var angle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI * 0.4; // gentle tilt keeps the cartoon upright
      car.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') rotate(' + angle.toFixed(1) + ')');
    }
    place(0);
    return {
      play: function () {
        cancelAnimationFrame(raf);
        if (reduced()) { place(1); return; }
        var start = performance.now();
        var step = function (now) {
          var k = clamp((now - start) / 1900, 0, 1);
          place(k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2); // ease-in-out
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
        timer = setTimeout(function () { svg.classList.add('is-done'); }, reduced() ? 0 : 1700);
      },
      reset: function () { /* keep the finished state; replayed on next hover */ }
    };
  }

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

    // Details modal
    var modal = $('#project-modal');
    var openId = null;
    var opener = null;

    function fill() {
      var p = PROJECTS[openId];
      $('#modal-title').textContent = t('projects.' + openId + '.title');
      $('.modal-role-text', modal).textContent = t('projects.' + openId + '.role');
      $('.modal-details', modal).textContent = t('projects.' + openId + '.details');
      var tags = $('.modal-tags', modal);
      tags.textContent = '';
      p.tags.forEach(function (tag) {
        var li = document.createElement('li');
        li.textContent = t('projects.tags.' + tag);
        tags.appendChild(li);
      });
      $('.modal-github', modal).href = p.url;
    }

    $$('.project-open').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openId = btn.getAttribute('data-project');
        opener = btn;
        fill();
        if (typeof modal.showModal === 'function') modal.showModal();
        else modal.setAttribute('open', '');
        $('.modal-close', modal).focus();
      });
    });
    $('.modal-close', modal).addEventListener('click', function () { modal.close(); });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); }); // backdrop
    modal.addEventListener('close', function () {
      openId = null;
      if (opener) opener.focus();
    });
    I18n.onChange(function () { if (openId) fill(); });
  }

  /* =========================================================
     4.5 Skill garden: grow on scroll, filters, tap tooltips
     ========================================================= */
  function initSkills() {
    var garden = $('#garden');
    var items = $$('.garden-bed li');
    var filters = $$('[data-filter]');

    function labels() {
      items.forEach(function (li) {
        var name = t('skills.names.' + li.getAttribute('data-skill'));
        var status = t(li.getAttribute('data-kind') === 'grown' ? 'skills.statusGrown' : 'skills.statusSprout');
        $('.plant', li).setAttribute('aria-label', name + ' — ' + status);
        $('.plant-tip', li).textContent = name;
      });
      $$('.skill-list').forEach(function (dd) {
        dd.textContent = items
          .filter(function (li) { return li.getAttribute('data-kind') === dd.getAttribute('data-kind'); })
          .map(function (li) { return t('skills.names.' + li.getAttribute('data-skill')); })
          .join(', ');
      });
    }
    onLang(labels);

    items.forEach(function (li, i) { li.style.setProperty('--i', i); });
    whenVisible(garden, function () { garden.classList.add('is-grown'); }, 0.3);

    filters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        filters.forEach(function (x) { x.setAttribute('aria-pressed', String(x === btn)); });
        items.forEach(function (li) {
          var match = f === 'all' || li.getAttribute('data-kind') === f;
          li.classList.toggle('is-dimmed', !match);
          $('.plant', li).tabIndex = match ? 0 : -1;
          if (match) li.removeAttribute('aria-hidden'); else li.setAttribute('aria-hidden', 'true');
        });
      });
    });

    // Touch: tap a plant to show its name
    items.forEach(function (li) {
      $('.plant', li).addEventListener('click', function () {
        var showing = li.classList.contains('show-tip');
        items.forEach(function (x) { x.classList.remove('show-tip'); });
        if (!showing) li.classList.add('show-tip');
      });
    });
  }

  /* =========================================================
     4.6 Achievements: unlock on scroll + terminal card
     ========================================================= */
  function initAchievements() {
    $$('.badge-card').forEach(function (card, i) {
      whenVisible(card, function () {
        setTimeout(function () { card.classList.add('is-unlocked'); }, reduced() ? 0 : i * 220);
      }, 0.45);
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
    I18n.onChange(function () {
      if (!typed) return;
      token++;
      out.textContent = t('achievements.hackerResult');
    });
  }

  /* =========================================================
     4.7 Student Government confetti + curator staircase
     ========================================================= */
  var ORNAMENTS = [
    // rhombus with a dot
    '<svg viewBox="0 0 20 20"><path d="M10 1l9 9-9 9-9-9z" fill="COLOR"/><circle cx="10" cy="10" r="2.6" fill="#FBFAF5"/></svg>',
    // ram-horn style curl (original, simplified)
    '<svg viewBox="0 0 24 20"><path d="M12 18V10C12 5 8 3 5 4.5S2 10 5.5 10 8 7 7 6M12 10c0-5 4-7 7-5.5S22 10 18.5 10 16 7 17 6" fill="none" stroke="COLOR" stroke-width="2.6" stroke-linecap="round"/></svg>',
    // four-petal rosette
    '<svg viewBox="0 0 20 20"><path d="M10 10C6 6 6 2 10 1c4 1 4 5 0 9zm0 0c4-4 8-4 9 0-1 4-5 4-9 0zm0 0c4 4 4 8 0 9-4-1-4-5 0-9zm0 0c-4 4-8 4-9 0 1-4 5-4 9 0z" fill="COLOR"/></svg>'
  ];
  var CONFETTI_COLORS = ['#4CAF7A', '#E8956B', '#B98A3E', '#7B2D32', '#5B7FBF', '#A8D5BA'];

  function initActivities() {
    var card = $('#studgov');
    var layer = $('.confetti-layer', card);
    var btn = $('.confetti-btn', card);

    btn.addEventListener('click', function () {
      var lr = layer.getBoundingClientRect();
      var br = btn.getBoundingClientRect();
      var ox = br.left - lr.left + br.width / 2;
      var oy = br.top - lr.top + br.height / 2;
      for (var i = 0; i < 24; i++) {
        var piece = document.createElement('span');
        piece.className = 'confetti-piece';
        piece.innerHTML = ORNAMENTS[i % ORNAMENTS.length].replace(/COLOR/g, CONFETTI_COLORS[i % CONFETTI_COLORS.length]);
        piece.style.left = ox + 'px';
        piece.style.top = oy + 'px';
        layer.appendChild(piece);
        var angle = (-160 + Math.random() * 140) * Math.PI / 180;
        var dist = 70 + Math.random() * 120;
        var dx = Math.cos(angle) * dist;
        var dy = Math.sin(angle) * dist;
        var spin = (Math.random() * 2 - 1) * 280;
        var anim;
        if (reduced()) {
          // No movement: ornaments simply appear around the button and fade out
          piece.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
          anim = piece.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 1400 });
        } else {
          anim = piece.animate([
            { transform: 'translate(0,0) rotate(0deg) scale(.4)', opacity: 1 },
            { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + spin + 'deg) scale(1)', opacity: 1, offset: 0.65 },
            { transform: 'translate(' + dx + 'px,' + (dy + 46) + 'px) rotate(' + spin * 1.3 + 'deg) scale(.9)', opacity: 0 }
          ], { duration: 1300 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)' });
        }
        anim.onfinish = piece.remove.bind(piece);
      }
    });

    // Staircase: the marker climbs from Curator to Coordinator
    var stairs = $('.stairs');
    var mover = $('.stair-mover', stairs);
    var END = 'translate(66.667%, -50%)';
    function climb() {
      mover.getAnimations().forEach(function (a) { a.cancel(); });
      stairs.classList.remove('at-top');
      if (reduced()) { mover.style.transform = END; stairs.classList.add('at-top'); return; }
      mover.style.transform = '';
      var anim = mover.animate([
        { transform: 'translate(0, 0)' },
        { transform: 'translate(0, -25%)', offset: 0.2 },
        { transform: 'translate(33.333%, -25%)', offset: 0.42 },
        { transform: 'translate(33.333%, -50%)', offset: 0.62 },
        { transform: END, offset: 0.85 },
        { transform: END }
      ], { duration: 2400, easing: 'ease-in-out', fill: 'forwards' });
      anim.onfinish = function () { stairs.classList.add('at-top'); };
    }
    whenVisible(stairs, climb, 0.6);
    $('.stair-btn').addEventListener('click', climb);
  }

  /* =========================================================
     4.8 Hobbies: bookshelf with a 3D page-turn + baking oven
     ========================================================= */
  function initBookshelf() {
    var viewer = $('#book-viewer');
    var book = $('.open-book', viewer);
    var books = $$('.book');
    var current = null;
    var busy = false;

    function fill(id) {
      viewer.setAttribute('data-book', id);
      $('.book-label', viewer).textContent = t('hobbies.' + id + '.label');
      $('.book-title', viewer).textContent = t('hobbies.' + id + '.title');
      $('.book-author', viewer).textContent = t('hobbies.' + id + '.author');
      $('.book-note', viewer).textContent = t('hobbies.' + id + '.note');
      $('.cover-title', viewer).textContent = t('hobbies.' + id + '.title');
      $$('.book-art', viewer).forEach(function (art) { art.hidden = art.getAttribute('data-art') !== id; });
    }

    function markShelf(id) {
      books.forEach(function (b) {
        var on = b.getAttribute('data-book') === id;
        b.setAttribute('aria-expanded', String(on));
        b.classList.toggle('is-out', on);
      });
    }

    function shut() {
      book.classList.remove('is-open');
      return wait(reduced() ? 0 : 750);
    }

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
      await wait(reduced() ? 0 : 800);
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

    books.forEach(function (b) { b.addEventListener('click', function () { open(b.getAttribute('data-book')); }); });
    $('.book-close', viewer).addEventListener('click', function () { if (!busy) close(); });
    viewer.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !busy) close(); });
    I18n.onChange(function () { if (current) fill(current); });
  }

  function initOven() {
    var oven = $('#oven');
    var btn = $('.bake-btn');
    var msg = $('.bake-message');
    var state = 'idle';

    function render() {
      btn.textContent = t(state === 'baking' ? 'hobbies.baking' : state === 'done' ? 'hobbies.bakeAgain' : 'hobbies.bakeButton');
      msg.textContent = state === 'done' ? t('hobbies.bakeMessage') : '';
    }
    onLang(render);

    btn.addEventListener('click', async function () {
      if (state === 'baking') return;
      oven.classList.remove('is-heating', 'is-done');
      if (reduced()) { state = 'done'; oven.classList.add('is-heating', 'is-done'); render(); return; }
      state = 'baking';
      btn.setAttribute('aria-disabled', 'true');
      render();
      void oven.offsetWidth;
      oven.classList.add('is-heating');
      await wait(2600);
      oven.classList.add('is-done');
      state = 'done';
      btn.removeAttribute('aria-disabled');
      render();
    });
  }

  /* =========================================================
     4.9 Roadmap: a winding path drawn through the milestones
     ========================================================= */
  function initRoadmap() {
    var map = $('#roadmap');
    var svg = $('.road-svg', map);
    var basePath = $('.road-base', svg);
    var drawPath = $('.road-draw', svg);
    var stones = $$('.milestone', map);
    var len = 0;
    var fractions = [];

    function build() {
      var box = map.getBoundingClientRect();
      var W = map.clientWidth;
      var H = map.clientHeight;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.setAttribute('width', W);
      svg.setAttribute('height', H);

      var pts = stones.map(function (li) {
        var r = $('.ms-node', li).getBoundingClientRect();
        return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2];
      });
      var d = 'M' + pts[0][0] + ' 0 L' + pts[0][0] + ' ' + pts[0][1];
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i];
        var dy = (b[1] - a[1]) / 2;
        // On narrow screens all nodes share one x, so add a gentle swing to keep the path winding
        var swing = Math.abs(a[0] - b[0]) < 4 ? (i % 2 ? 44 : 28) : 0;
        d += ' C' + (a[0] + swing) + ' ' + (a[1] + dy) + ' ' + (b[0] + swing) + ' ' + (b[1] - dy) + ' ' + b[0] + ' ' + b[1];
      }
      basePath.setAttribute('d', d);
      drawPath.setAttribute('d', d);
      len = drawPath.getTotalLength();
      drawPath.style.strokeDasharray = len;
      fractions = pts.map(function (p) { return p[1] / H; });
      update();
    }

    function update() {
      if (!len) return;
      var p = 1;
      if (!reduced()) {
        var r = map.getBoundingClientRect();
        p = clamp((window.innerHeight * 0.72 - r.top) / r.height, 0, 1);
      }
      drawPath.style.strokeDashoffset = (len * (1 - p)).toFixed(1);
      stones.forEach(function (s, i) { s.classList.toggle('is-lit', p >= fractions[i] - 0.01); });
    }

    var resizeTimer;
    window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(build, 150); });
    onLang(function () { requestAnimationFrame(build); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
    scrollTasks.push(update);
  }

  /* =========================================================
     4.10 Contact: copy email + toast
     ========================================================= */
  var toastTimer;
  function toast(message) {
    var el = $('.toast');
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-visible'); }, 2600);
  }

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

  function initContact() {
    $$('.copy-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        copyText(btn.getAttribute('data-copy')).then(function (ok) {
          toast(t(ok ? 'contact.copied' : 'contact.copyFail'));
        });
      });
    });
  }

  /* =========================================================
     Boot
     ========================================================= */
  [initHeader, initReveals, initHero, initTimeline, initSubjects, initProjects, initSkills,
    initAchievements, initActivities, initBookshelf, initOven, initRoadmap, initContact]
    .forEach(function (init) {
      try { init(); } catch (err) { console.error('[init]', init.name, err); }
    });
  I18n.ready.then(runScrollTasks);
  motionQuery.addEventListener('change', runScrollTasks);
})();
