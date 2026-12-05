/**
 * i18n.js — language switching for Sabina's site.
 *
 * - All visible text lives in /i18n/{lang}.json (nested objects, dot-path keys).
 * - Markup uses:
 *     data-i18n="section.key"                  -> sets textContent
 *     data-i18n-attr="aria-label:a.b; alt:c.d" -> sets attributes
 *     data-i18n-list="section.arrayKey"        -> renders an array as <li> items
 * - Language priority: ?lang=… -> localStorage -> "en".
 * - If a language file fails to load, English is used instead.
 * - Switching keeps the reader on the same section (no jump to top).
 *
 * Public API (window.I18n):
 *   I18n.ready            Promise resolved after the first language is applied
 *   I18n.t(key, vars)     translated string (falls back to English, then "")
 *   I18n.lang             current language code
 *   I18n.setLang(code)    switch language
 *   I18n.onChange(fn)     run fn(lang) after every language change
 */
(function () {
  'use strict';

  var SUPPORTED = ['en', 'ru', 'kk', 'ug'];
  var HTML_LANG = { en: 'en', ru: 'ru', kk: 'kk', ug: 'ug-Cyrl' };
  var DEFAULT_LANG = 'en';
  var STORAGE_KEY = 'sabina-lang';

  var cache = {};        // lang -> parsed JSON
  var dict = {};         // current dictionary
  var fallback = {};     // English dictionary
  var current = DEFAULT_LANG;
  var listeners = [];

  /* ---------- helpers ---------- */

  function lookup(obj, path) {
    var parts = path.split('.');
    var node = obj;
    for (var i = 0; i < parts.length; i++) {
      if (node == null || typeof node !== 'object') return undefined;
      node = node[parts[i]];
    }
    return node;
  }

  function t(key, vars) {
    var value = lookup(dict, key);
    if (value === undefined) value = lookup(fallback, key);
    if (value === undefined) {
      if (window.console) console.warn('[i18n] missing key:', key);
      return '';
    }
    if (typeof value === 'string' && vars) {
      value = value.replace(/\{(\w+)\}/g, function (m, name) {
        return vars[name] !== undefined ? vars[name] : m;
      });
    }
    return value;
  }

  function storageGet() {
    try { return window.localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function storageSet(lang) {
    try { window.localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* private mode etc. */ }
  }

  function load(lang) {
    if (cache[lang]) return Promise.resolve(cache[lang]);
    return fetch('i18n/' + lang + '.json', { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (json) { cache[lang] = json; return json; });
  }

  /* ---------- applying a dictionary to the page ---------- */

  function apply() {
    var year = new Date().getFullYear();

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var value = t(el.getAttribute('data-i18n'), { year: year });
      if (typeof value === 'string') el.textContent = value;
    });

    // data-i18n-list="key" -> one <li> per array item (e.g. "What I learned" chips)
    document.querySelectorAll('[data-i18n-list]').forEach(function (el) {
      var items = t(el.getAttribute('data-i18n-list'));
      el.textContent = '';
      (Array.isArray(items) ? items : []).forEach(function (item) {
        var li = document.createElement('li');
        li.textContent = item;
        el.appendChild(li);
      });
    });

    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var idx = pair.indexOf(':');
        if (idx < 0) return;
        var attr = pair.slice(0, idx).trim();
        var key = pair.slice(idx + 1).trim();
        if (attr && key) el.setAttribute(attr, t(key));
      });
    });

    document.documentElement.lang = HTML_LANG[current];
    document.title = t('meta.title');
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', t('meta.description'));

    document.querySelectorAll('[data-lang]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang') === current));
    });
  }

  /* ---------- keep scroll position anchored to the current section ---------- */

  function findAnchor() {
    var headerH = (document.querySelector('.site-header') || {}).offsetHeight || 0;
    var sections = document.querySelectorAll('main section[id]');
    for (var i = 0; i < sections.length; i++) {
      var rect = sections[i].getBoundingClientRect();
      if (rect.bottom > headerH + 1) return { el: sections[i], top: rect.top };
    }
    return null;
  }

  function restoreAnchor(anchor) {
    if (!anchor || window.scrollY === 0) return;
    var delta = anchor.el.getBoundingClientRect().top - anchor.top;
    if (Math.abs(delta) > 0.5) window.scrollBy({ top: delta, left: 0, behavior: 'instant' });
  }

  /* ---------- public: switching ---------- */

  function setLang(lang, opts) {
    opts = opts || {};
    if (SUPPORTED.indexOf(lang) === -1) lang = DEFAULT_LANG;

    return load(lang)
      .catch(function (err) {
        if (window.console) console.warn('[i18n] could not load "' + lang + '", using English.', err);
        lang = DEFAULT_LANG;
        return load(DEFAULT_LANG);
      })
      .then(function (json) {
        var anchor = opts.initial ? null : findAnchor();
        current = lang;
        dict = json || {};
        apply();
        restoreAnchor(anchor);
        if (opts.persist !== false) storageSet(lang);
        updateUrlParam(lang);
        listeners.forEach(function (fn) { try { fn(lang); } catch (e) { console.error(e); } });
        return lang;
      })
      .catch(function (err) {
        // Even English failed (e.g. page opened via file://). Leave the page as it is.
        if (window.console) console.error('[i18n] no language file could be loaded.', err);
      });
  }

  /** Keep ?lang= in sync only if the visitor arrived with it (shareable links). */
  function updateUrlParam(lang) {
    try {
      var url = new URL(window.location.href);
      if (url.searchParams.has('lang') && url.searchParams.get('lang') !== lang) {
        url.searchParams.set('lang', lang);
        history.replaceState(null, '', url.toString());
      }
    } catch (e) { /* ignore */ }
  }

  function initialLang() {
    var fromUrl = null;
    try { fromUrl = new URL(window.location.href).searchParams.get('lang'); } catch (e) { /* ignore */ }
    if (fromUrl && SUPPORTED.indexOf(fromUrl) !== -1) return fromUrl;
    var stored = storageGet();
    if (stored && SUPPORTED.indexOf(stored) !== -1) return stored;
    return DEFAULT_LANG;
  }

  /* ---------- boot ---------- */

  var first = initialLang();
  var ready = load(DEFAULT_LANG)
    .then(function (en) { fallback = en; }, function () { fallback = {}; })
    .then(function () {
      // The first language is not saved: only an explicit click on the switcher is remembered.
      return setLang(first, { initial: true, persist: false });
    });

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-lang]');
    if (!btn || btn.tagName !== 'BUTTON') return;
    setLang(btn.getAttribute('data-lang'));
  });

  window.I18n = {
    ready: ready,
    t: t,
    setLang: setLang,
    onChange: function (fn) { listeners.push(fn); },
    get lang() { return current; }
  };
})();
