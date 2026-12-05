# Sabina — personal portfolio website

A friendly, light and interactive one-page site that introduces Sabina, a 3rd-year Information Systems student at KBTU (Almaty), to recruiters, internship coordinators, admissions staff and classmates.

- **Four languages:** Kazakh (`kk`), Russian (`ru`), English (`en`) and Uyghur in Cyrillic script (`ug`, `lang="ug-Cyrl"`).
- **Plain HTML + CSS + vanilla JavaScript.** No build step, no frameworks, no server code, no trackers, no cookies.
- **Made for static hosting** such as InfinityFree: upload the files and it works.

## Sections

The whole site is a soft storybook garden (original inline SVG only). Decorations stay at the edges and in the background, never behind body text.

| Section | What's there | Interactions |
|---|---|---|
| Hero | Storybook landscape behind the photo, fun-facts cards, "Currently" ticker | Typing line; trees shake and drop leaves/apples (one drops a hello note); flowers bloom and release a butterfly that lands on a heading; wooden signpost links; **easter egg:** press the sun 3× for the evening garden |
| About | Family paragraph, mother tongue, education timeline | Timeline draws itself on scroll |
| Subjects | 5 case-style cards: What it is · What I learned · Why I love it | Flip card; the seed sprouts into a subject plant; mini visualisations (code typer, k-means clusters, bell curve, ER diagram, matrix grid) |
| Projects | Mini Taxi Almaty, Smoking Status Prediction | Tilt, taxi / prediction ring, case-study modal (Idea → Role → What I did → What I learned → GitHub) |
| Skill garden | Raised garden bed: flowering plants = confident, sprouts = learning | Filters; click a plant → it grows, blooms and shows a "Where I used it" bubble; click a sprout → watering can, it grows a leaf, "Still growing!" |
| Achievements | Ornaments on a branch | Shine on scroll; click → swing + description; terminal types `> access granted ✓` |
| Extracurricular & work | Timeline: Student Government, Curator → Coordinator | Photo slider (with illustrated fallback); garland lights up + leaf/ornament confetti; marker climbs a staircase of responsibilities |
| Bookshelf | 8 classics, favourite genre | Books pull out on hover/focus; 3D page-turn with an original illustration and a note; sleepy cat suggests a random book |
| Baking corner | Oven, 6 recipe flip cards, photo gallery | Bake → glowing window, steam, a random bake on the tray, a mouse grabs a crumb; flip cards show "why I love baking it" |
| Roadmap | Garden trail with wooden signs | A girl walks the trail as you scroll and stops at each sign, which opens |
| Contact | Mailbox, email, GitHub, privacy note | Copy email → mailbox flag goes up, a letter flies out, "Email copied!" toast |

Also: green scroll-progress bar, sticky nav with animated underline, garden dividers between sections, parallax edge trees on wide screens, fireflies, and a footer with a fence and a house with a lit window.

## Folder structure

```
/index.html          Page structure only (text comes from /i18n via data-i18n keys)
/css/style.css       All styles; every colour, spacing value and radius is a custom property in :root
/js/i18n.js          Language loading, switching, fallback to English, ?lang= support
/js/main.js          One documented init function per section (see the contents list at the top)
/i18n/en.json        English text (the reference file)
/i18n/ru.json        Russian
/i18n/kk.json        Kazakh
/i18n/ug.json        Uyghur (Cyrillic)
/assets/img/         Photos (sabina.jpg is the hero photo)
/assets/fonts/       Self-hosted Nunito + Lora (woff2) and their licence, OFL.txt
/404.html            Styled "page not found" page (all four languages)
/.htaccess           HTTPS redirect, two security headers, UTF-8, caching, 404 page
/README.md
/AGENTS.md           Guidance for AI coding agents
```

## Run locally

The page loads its text with `fetch()`, which browsers block for `file://` pages. Use any small local web server from the project folder:

```bash
# Python 3
python -m http.server 8000
# then open http://localhost:8000
```

Other options: the VS Code "Live Server" extension, or `npx serve` if you already have Node installed (Node is **not** needed for the site itself).

Try a language directly: `http://localhost:8000/?lang=ug` (also `kk`, `ru`, `en`).

## Deploy to InfinityFree

1. Create a free hosting account and a website in the InfinityFree client area.
2. Open **Control Panel → Online File Manager** (or connect with an FTP client such as FileZilla using the FTP details from the client area).
3. Open the **`htdocs`** folder. Delete the default `index2.html` / placeholder files if present.
4. Upload **the contents** of this project into `htdocs` (so that `htdocs/index.html`, `htdocs/404.html`, `htdocs/.htaccess`, `htdocs/css/`, `htdocs/js/`, `htdocs/i18n/`, `htdocs/assets/` exist). `.htaccess` starts with a dot, so turn on "show hidden files" in your FTP client if you don't see it. Keep the folder names exactly as they are; file names are case-sensitive on the server.
5. In the client area, enable the free **SSL certificate** for your domain and wait until it is active, then open the site with `https://`. (The "Copy email" button uses the Clipboard API, which needs HTTPS; a fallback is included.)
6. Open the site and test the language switcher. If text is missing, check that the `i18n` folder and its four `.json` files were uploaded.

7. After the first deployment, check the server settings from `.htaccess`: opening `http://` should redirect to `https://` (301), a wrong address such as `/xyz` should show the garden 404 page, and the response headers (browser DevTools → Network → `index.html` → Headers) should include `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin`. If InfinityFree ignores a header, nothing breaks; the site simply works without it. HSTS and a Content-Security-Policy are intentionally **not** set yet, because header support on the free subdomain has to be verified first.

Tip: when you update a file, InfinityFree or your browser may show the old version for a little while. Do a hard refresh (Ctrl + F5 / Cmd + Shift + R).

## Editing text and translations

All visible text lives in `/i18n/*.json`. Nothing needs to change in the HTML or JS to edit wording.

- Keys are nested objects; the HTML refers to them with dot paths, e.g. `data-i18n="hero.intro"`.
- Attributes are translated with `data-i18n-attr="aria-label:a11y.menuOpen; alt:hero.photoAlt"`.
- `{year}` inside a string is replaced with the current year (used in the footer). Other placeholders such as `{name}`, `{n}` and `{total}` are filled in by `main.js`.
- Arrays render as lists: `data-i18n-list="subjects.pp.learned"` creates one `<li>` per item.
- `hero.typing` is an array: add or remove lines freely.

**To change a sentence:** edit it in `en.json`, then edit the same key in `ru.json`, `kk.json` and `ug.json`.

**Book titles:** Kazakh and Uyghur titles of the Western novels are literal translations; adjust them if you prefer the title of a specific published translation.

**To add a new string:** add the key to all four files, then use it in the HTML (`data-i18n="section.newKey"`) or in JS (`I18n.t('section.newKey')`). If a key is missing in a language, English is shown and a warning appears in the browser console.

**To add a fifth language:**
1. Copy `i18n/en.json` to `i18n/xx.json` and translate every value.
2. In `js/i18n.js`, add the code to `SUPPORTED` and its HTML lang tag to `HTML_LANG`.
3. Add a `<button type="button" data-lang="xx" lang="xx">XX</button>` to each of the three `.lang-switch` groups in `index.html` (header, mobile menu, footer).
4. Check that the fonts cover the new script (see below).

Quick check that all languages have the same keys (Python 3):

```bash
python -c "import json;k=lambda d,p='':set().union(*[k(v,p+a+'.') if isinstance(v,dict) else {p+a} for a,v in d.items()]);b=k(json.load(open('i18n/en.json',encoding='utf-8')));[print(l,'missing',b-k(json.load(open(f'i18n/{l}.json',encoding='utf-8')))) for l in ['ru','kk','ug']]"
```

## Photos

- `assets/img/sabina.jpg` — hero photo (portrait; it is cropped into the blob, focused near the top). If the file is missing, an illustrated placeholder is shown automatically.
- `assets/img/sabina-about.jpg` — photo in the About section.
- `assets/img/studgov-workshop.jpg`, `assets/img/studgov-museum.jpg` — Student Government photo slider. If a file is missing, an illustrated campus drawing is shown instead of an empty block.
- `assets/img/baking-1.jpg` (zebra cake), `baking-2.jpg` (apple charlotte), `baking-3.jpg` (Napoleon cake) — "From my kitchen" gallery, shown in portrait cards. If a file is missing, that slot shows an illustrated "Photo coming soon" card. Each photo has its own alt text (`baking.photo1Alt` … `photo3Alt`).

The included photos were resized for the web and their EXIF metadata (including any location data) was removed. To replace a photo, keep the same file name, or update the `src`, `width` and `height` in `index.html`. Keep images under ~200 KB each (about 900–1200 px wide, JPEG quality ~80).

## Fonts and character coverage

Fonts are self-hosted in `/assets/fonts`, so the site makes **no external requests**. Each font is split into three variable `.woff2` files (latin, cyrillic, cyrillic-ext) declared with `@font-face` and `unicode-range` at the top of `css/style.css`; the browser downloads only the parts a page needs.

- **Nunito** (body text) and **Lora** (headings). Both include the `cyrillic-ext` subset, so every Kazakh letter (ә ғ қ ң ө ұ ү һ і) and Uyghur Cyrillic letter (ә ғ җ қ ң ө ү һ) renders correctly. This was checked against the font files' character maps.
- Playfair Display and Fraunces were considered but **not used**: Playfair Display lacks ә, ғ, қ, ң, ө, ү, һ and җ, and Fraunces has no Cyrillic at all.

## Licences

- **Code and text:** © Sabina. All rights reserved unless you choose to add an open-source licence.
- **Fonts:** Nunito and Lora are licensed under the [SIL Open Font License 1.1](https://openfontlicense.org/). The copyright notices and full licence text are in `assets/fonts/OFL.txt`, which must stay next to the font files.
- **Icons and illustrations:** all icons, illustrations, the ornament pattern and the confetti shapes are original inline SVG/CSS made for this site. No icon libraries, stock images, book covers or film stills are used.
- **Photos:** Sabina's own photos (see Content & permissions).

## Content & permissions

- Both Student Government photos (`studgov-workshop.jpg`, `studgov-museum.jpg`) are the author's own.
- Everyone shown in them gave permission to publish (December 2026).
- Their names are intentionally not published on the site.

## Privacy

No cookies, analytics or trackers. The browser stores only three small preferences in `localStorage`: the chosen language (`sabina-lang`), the day/evening garden (`sabina-theme`) and the "Pause animations" setting (`sabina-motion`). No phone number or home address is published.
