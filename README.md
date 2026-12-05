# Sabina — personal portfolio website

A friendly, light and interactive one-page site that introduces Sabina, a 3rd-year Information Systems student at KBTU (Almaty), to recruiters, internship coordinators, admissions staff and classmates.

- **Four languages:** Kazakh (`kk`), Russian (`ru`), English (`en`) and Uyghur in Cyrillic script (`ug`, `lang="ug-Cyrl"`).
- **Plain HTML + CSS + vanilla JavaScript.** No build step, no frameworks, no server code, no trackers, no cookies.
- **Made for static hosting** such as InfinityFree: upload the files and it works.

## Sections

| # | Section | Interaction |
|---|---------|-------------|
| 4.1 | Hero | Typing line, photo in an organic blob with floating leaves |
| 4.2 | About & Education | Vertical timeline that draws itself on scroll |
| 4.3 | Subjects I enjoy | Flip cards with live mini-visualisations (code typer, k-means clusters, bell curve, ER diagram, matrix transform) |
| 4.4 | Projects | Tilt cards, taxi driving a route, prediction ring, details modal with GitHub link |
| 4.5 | Skill garden | Plants grow on scroll, filters (All / Confident / Learning), name on hover/tap |
| 4.6 | Achievements | Badges unlock with a shine; terminal card types `> access granted ✓` |
| 4.7 | Extracurricular & work | Ornament confetti on the Student Government card; marker climbs the Curator → Coordinator staircase |
| 4.8 | Hobbies | Bookshelf with a 3D page-turn; oven that bakes pastries |
| 4.9 | Roadmap | Winding path drawn through milestones that light up one by one |
| 4.10 | Contact | `mailto:` link, "Copy email" button with toast, GitHub link, privacy note |

## Folder structure

```
/index.html          Page structure only (text comes from /i18n via data-i18n keys)
/css/style.css       All styles; colours and sizes are CSS custom properties in :root
/js/i18n.js          Language loading, switching, fallback to English, ?lang= support
/js/main.js          Navigation, scroll animations and every section's interaction
/i18n/en.json        English text (the reference file)
/i18n/ru.json        Russian
/i18n/kk.json        Kazakh
/i18n/ug.json        Uyghur (Cyrillic)
/assets/img/         Photos (sabina.jpg is the hero photo)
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
4. Upload **the contents** of this project into `htdocs` (so that `htdocs/index.html`, `htdocs/css/`, `htdocs/js/`, `htdocs/i18n/`, `htdocs/assets/` exist). Keep the folder names exactly as they are; file names are case-sensitive on the server.
5. In the client area, enable the free **SSL certificate** for your domain and wait until it is active, then open the site with `https://`. (The "Copy email" button uses the Clipboard API, which needs HTTPS; a fallback is included.)
6. Open the site and test the language switcher. If text is missing, check that the `i18n` folder and its four `.json` files were uploaded.

Tip: when you update a file, InfinityFree or your browser may show the old version for a little while. Do a hard refresh (Ctrl + F5 / Cmd + Shift + R).

## Editing text and translations

All visible text lives in `/i18n/*.json`. Nothing needs to change in the HTML or JS to edit wording.

- Keys are nested objects; the HTML refers to them with dot paths, e.g. `data-i18n="hero.intro"`.
- Attributes are translated with `data-i18n-attr="aria-label:a11y.menuOpen; alt:hero.photoAlt"`.
- `{year}` inside a string is replaced with the current year (used in the footer).
- `hero.typing` is an array: add or remove lines freely.

**To change a sentence:** edit it in `en.json`, then edit the same key in `ru.json`, `kk.json` and `ug.json`.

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
- `assets/img/studgov-workshop.jpg`, `assets/img/studgov-museum.jpg` — Student Government photos.

The included photos were resized for the web and their EXIF metadata (including any location data) was removed. To replace a photo, keep the same file name, or update the `src`, `width` and `height` in `index.html`. Keep images under ~200 KB each (about 900–1200 px wide, JPEG quality ~80).

## Fonts and character coverage

Fonts load from Google Fonts (the only external resource):

- **Nunito** (body text) and **Lora** (headings). Both include the `cyrillic-ext` subset, so every Kazakh letter (ә ғ қ ң ө ұ ү һ і) and Uyghur Cyrillic letter (ә ғ җ қ ң ө ү һ) renders correctly. This was checked against the font files' character maps.
- Playfair Display and Fraunces were considered but **not used**: Playfair Display lacks ә, ғ, қ, ң, ө, ү, һ and җ, and Fraunces has no Cyrillic at all.

## Licences

- **Code and text:** © Sabina. All rights reserved unless you choose to add an open-source licence.
- **Fonts:** Nunito and Lora are licensed under the [SIL Open Font License 1.1](https://openfontlicense.org/), served by Google Fonts.
- **Icons and illustrations:** all icons, illustrations, the ornament pattern and the confetti shapes are original inline SVG/CSS made for this site. No icon libraries, stock images, book covers or film stills are used.
- **Photos:** Sabina's own photos. The Student Government photos show other students; only publish them with their agreement.

## Privacy

No cookies, analytics or trackers. The only data stored in the browser is the chosen language (`localStorage` key `sabina-lang`). No phone number or home address is published.
