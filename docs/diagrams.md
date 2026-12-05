# Design diagrams (Mermaid source)

Editable sources of the diagrams in 01_Report.pdf, section 3. GitHub renders Mermaid blocks directly.

## Sitemap

```mermaid
flowchart LR
    U["sabina-portfolio.lovestoblog.com"] --> I["index.html (one page)"]
    U --> E["404.html (any unknown path)"]
    I --> H["#home: name, role line, intro, fun facts, ticker"]
    I --> A["#about: family note, education timeline"]
    I --> S["#subjects: 5 flip cards"]
    I --> P["#projects: 2 case-study modals"]
    I --> K["#skills: skill garden with filters"]
    I --> C["#achievements: 3 ornaments"]
    I --> X["#activities: Student Government, curator to coordinator"]
    I --> B["#books: bookshelf with 8 books"]
    I --> Q["#baking: oven, 6 recipe cards, photos"]
    I --> L["#plans: roadmap trail"]
    I --> T["#contact: email, GitHub, privacy note"]
    E --> I
```

## Sequence diagram: switching language

```mermaid
sequenceDiagram
    actor V as Visitor
    participant B as Browser (index.html)
    participant I as i18n.js
    participant S as Server (/i18n/*.json)
    participant L as localStorage
    V->>B: Opens the site (optionally ?lang=ug)
    B->>I: init()
    I->>L: read sabina-lang
    I->>S: GET /i18n/en.json (fallback dictionary)
    I->>S: GET /i18n/{lang}.json
    alt file loads
        S-->>I: JSON dictionary
    else file fails
        I-->>I: use English dictionary
    end
    I->>B: fill all data-i18n texts and attributes, set html lang, title and meta
    V->>B: Presses UG
    B->>I: setLang("ug")
    I->>S: GET /i18n/ug.json (once, then cached)
    I->>B: replace all texts, keep scroll position
    I->>L: save sabina-lang = ug
    I-->>B: notify listeners (alt texts, typing line, labels)
```

## Component diagram

```mermaid
flowchart TB
    subgraph Browser
        direction TB
        HTML["index.html: structure + data-i18n keys"]
        CSS["css/style.css: design tokens, layout, animations"]
        MAIN["js/main.js: 16 init functions, one per area"]
        I18N["js/i18n.js: load, apply, switch, fallback"]
        LS[("localStorage: sabina-lang, sabina-theme, sabina-motion")]
        HTML --> CSS
        HTML --> MAIN
        HTML --> I18N
        MAIN --> I18N
        I18N --> LS
        MAIN --> LS
    end
    subgraph Host["InfinityFree (Apache, htdocs)"]
        direction LR
        JSON["i18n/en, ru, kk, ug .json"]
        ASSETS["assets/img, assets/fonts"]
        HT[".htaccess: HTTPS redirect, headers, cache, 404"]
        NF["404.html"]
    end
    I18N -->|"fetch"| JSON
    CSS -->|"fonts"| ASSETS
    HTML -->|"photos"| ASSETS
    HT -.->|"unknown path"| NF
```
