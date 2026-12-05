# AGENTS.md — guidance for AI coding agents

This repository is Sabina's personal portfolio: a static, single-page site in four languages, hosted on InfinityFree (shared static hosting, uploaded via File Manager/FTP). Read this file before changing anything.

## Scope

- Allowed: editing content, translations, styles, interactions and accessibility of the existing one-page site; adding sections that follow the same patterns.
- Not allowed: frameworks (React, Vue, etc.), bundlers or any build step, server-side code (PHP, Node), databases, paid services, API keys, analytics, trackers, cookies, or third-party scripts. There are no external resources: fonts are self-hosted in `/assets/fonts` (keep `OFL.txt` with them).
- Content rule: use only facts Sabina has provided. Never invent achievements, grades, dates, companies, testimonials, percentages or numbers.
- Privacy rule: never publish a phone number, a home address, or names, photos or any details of family members.

## File structure

```
index.html        Structure only. Every visible string uses data-i18n / data-i18n-attr keys.
css/style.css     Styles. Design tokens are CSS custom properties in :root.
js/i18n.js        Language engine (window.I18n). Do not put interaction code here.
js/main.js        Navigation, scroll effects and section interactions (one init function per section).
i18n/en.json      Reference language. ru.json, kk.json, ug.json must have exactly the same keys.
assets/img/       Images. sabina.jpg is the hero photo.
```

## Conventions

- **All visible text lives in `/i18n/*.json`** — including nav labels, buttons, toasts, alt text, aria-labels, meta title/description and the privacy note. HTML elements carry only keys:
  - `data-i18n="section.key"` sets `textContent`.
  - `data-i18n-attr="aria-label:a11y.close; alt:hero.photoAlt"` sets attributes.
  - Text that changes with state (oven button, cluster button, modal contents, terminal output) is set in `main.js` via `I18n.t()` and refreshed with `I18n.onChange()`.
  - Allowed exceptions: language codes on the switcher (KZ/RU/EN/UG), code snippets and database identifiers in the Subjects visualisations, product names (Python, GitHub), the email address and URLs, and the four-language `<noscript>` notice.
- **Uyghur uses Cyrillic script.** Its HTML lang tag is `ug-Cyrl` (see `HTML_LANG` in `js/i18n.js`). Never write Uyghur in Arabic script here.
- **Vanilla JS only** (ES2017+, no modules required). Keep `'use strict'`. `js/main.js` has one documented `init<Section>()` per page area (contents list at the top of the file); a new section gets its own init function, added to the boot list in page order.
- **CSS tokens:** never write a literal colour, spacing length or radius below `:root` — add or reuse a custom property:
  - colours `--<name>`; translucent colours `rgba(var(--<name>-rgb), alpha)`;
  - spacing `--space-N` = N × 0.05rem (`--space-20` = 1rem), `--space-Npx` for pixel offsets tied to illustrations, `--flow-*` (em) for heading/paragraph flow, `--space-section` / `--space-divider` / `--space-fluid*` for fluid clamps;
  - radii `--radius-s/m/l`, `--radius-N`, `--radius-pill/round/leaf/pin/blob`.
  Only colours inside data-URI SVGs stay literal (url() cannot read variables). Inline SVG illustrations in HTML/JS keep their own fills (they are artwork); scene colours that change in the evening garden use `var()` there too. Animate only `transform` and `opacity` where possible. Body text needs ≥ 4.5:1 contrast: use `--text`, `--text-muted` or `--green-dark` for text; `--green` (#4CAF7A) is for decorative fills only, never for small text or as a background behind white text.
- **Reduced motion:** every animation must respect `prefers-reduced-motion: reduce` and show its final state. In JS check `reduced()`; in CSS the global reduced-motion block at the end of `style.css` must keep working.
- **Accessibility:** one `<h1>` (the hero name), logical heading levels, landmarks (header/nav/main/footer), visible `:focus-visible` styles, every interactive element is a real `<button>` or `<a>` and works with Tab / Enter / Space; Escape closes the menu, the modal, flipped cards and the open book.
- **External links:** always `target="_blank" rel="noopener noreferrer"` plus the visually hidden `a11y.newTab` text.
- **Illustrations:** original inline SVG or CSS only. No stock photos, real book covers, film stills, actor likenesses, logos of other organisations or quoted book passages.
- **Storage:** only the language (`sabina-lang`), the day/evening garden (`sabina-theme`) and the animation pause (`sabina-motion`) may be stored in `localStorage`, always wrapped in try/catch.
- **Garden theme:** decorations (dividers, edge trees, clouds, fireflies, butterflies) live at the edges or in the background, never behind body text. Keep at most ~15 animated decorative elements visible at once. Interaction animations use transform/opacity and last ≤ 1.2 s each.
- **Decorative interactive objects** (trees, flowers, sun, plants, ornaments, books, cat, oven) are real `<button>`s with a translated `aria-label` and work with mouse, touch and Enter/Space.
- **Images** that may be missing (Student Government photos, `baking-*.jpg`) must go through `guardImage()` in `main.js`, which shows an illustrated fallback instead of an empty block.

## Commands

No install or build is needed.

```bash
# Serve locally (fetch() does not work from file://)
python -m http.server 8000          # open http://localhost:8000 (try ?lang=ug)

# Validate that all JSON files parse and have identical keys
python -c "import json;k=lambda d,p='':set().union(*[k(v,p+a+'.') if isinstance(v,dict) else {p+a} for a,v in d.items()]);b=k(json.load(open('i18n/en.json',encoding='utf-8')));[print(l,'missing',b-k(json.load(open(f'i18n/{l}.json',encoding='utf-8'))),'extra',k(json.load(open(f'i18n/{l}.json',encoding='utf-8')))-b) for l in ['ru','kk','ug']]"

# Find keys used in HTML that are missing from en.json
python -c "import re,json;h=open('index.html',encoding='utf-8').read();e=json.load(open('i18n/en.json',encoding='utf-8'));g=lambda k:__import__('functools').reduce(lambda o,p:o.get(p) if isinstance(o,dict) else None,k.split('.'),e);ks=set(re.findall(r'data-i18n=\"([^\"]+)\"',h))|set(m for a in re.findall(r'data-i18n-attr=\"([^\"]+)\"',h) for m in re.findall(r':\s*([\w.]+)',a));print([k for k in ks if g(k) is None])"
```

Deploy: upload the folder contents into `htdocs/` on InfinityFree (see README.md).

## Acceptance criteria (check before finishing any change)

1. **Four languages complete:** `en`, `ru`, `kk`, `ug` have identical keys; switching updates all text, `<html lang>`, `<title>`, meta description, aria-labels and alt text; the reader stays on the same section; the choice is remembered; `?lang=` works; a missing language file falls back to English without errors.
2. **Responsive 360–1440 px:** no horizontal scrolling at 360, 768, 1024 and 1440 px wide; hamburger menu below 1180 px; all interactions work with touch.
3. **Keyboard accessible:** everything reachable with Tab, operable with Enter/Space, Escape closes overlays, focus is visible and returns to the triggering control.
4. **Reduced motion respected:** with `prefers-reduced-motion: reduce`, no movement-based animation runs and final states are shown.
5. **Content and privacy:** no phone number, no address, no family names or photos; no invented facts or numbers; no cookies or trackers.
6. **Works on InfinityFree over HTTPS:** only relative paths to local files, no server code, no build step, no console errors.
7. **Interactions:** every interactive decoration has a translated aria-label and works with keyboard and touch; no console errors.
8. **Fonts:** every Kazakh (ә ғ қ ң ө ұ ү һ і) and Uyghur Cyrillic (ә ғ җ қ ң ө ү һ) letter renders in the chosen fonts.
