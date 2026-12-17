# BioSketcher

![BioSketcher editing a receptor signaling figure](docs/screenshot.png)

BioSketcher is a free, open-source editor for scientific illustrations. It runs entirely in the browser as static HTML and JavaScript, so you can host it on GitHub Pages with no server and no build step. Nothing a user draws ever leaves their computer.

It covers the parts of another popular biological rendering tool that people use day to day:

- A searchable library of 5,157 openly licensed icons. Click or drag any icon onto the canvas.
- Search that knows biology. "mice" finds mouse icons, "erythrocyte" and "red blood cell" find the same icons, "tumour" matches "tumor", "glia" finds astrocytes and microglia, and typos such as "mitocondria" are corrected. Icons can also be filtered by 16 topics, such as Immune system, Lab equipment or DNA, RNA & genes.
- One-click recoloring. Change each color in an icon, colorize the whole icon to one hue, tint it, or make it grayscale or monochrome.
- Arrows and connectors: straight, curved and elbow routes, activation, inhibition, binding and catalysis heads, and solid, dashed or dotted lines. An arrow that starts or ends on an object sticks to it and follows when the object moves.
- Brushes that draw along any path you sketch: lipid bilayers and monolayers, simple membranes, DNA double helix, RNA, actin, microtubules, peptide chains, collagen and wavy lines. They can be closed into cell outlines and reshaped point by point.
- Shapes, text with superscript and subscript, panel labels, scale bars, legends, timelines and well plates.
- Ten starter templates: RNA-seq, single-cell RNA-seq, CRISPR knockout, receptor signaling, viral life cycle, T cell activation, mouse study timeline, drug screen, cell anatomy and a three-panel layout.
- Layers (rename, hide, lock, drag to reorder), grouping, alignment and distribution, smart guides, grid snapping, undo and redo, copy and paste, and keyboard shortcuts.
- Export to PNG (up to 600 dpi, optionally transparent), JPG, vector SVG and vector PDF. Projects save as `.json` and autosave in the browser.
- Automatic credits. Every icon carries its author and license, and the Credits tab writes the attribution text for your figure legend.
- Drag-and-drop or paste your own SVG, PNG and JPG files. SVGs become editable, recolorable vectors. Raster images can have a white background knocked out, which works well on old Biodiversity Heritage Library plates.
- Live PhyloPic search for organism silhouettes, which runs in the browser against the public PhyloPic API.

## Icon library

| Source | Icons | License |
|---|---:|---|
| BioSketcher originals (drawn for this project) | 257 | CC0 |
| [Bioicons](https://bioicons.com), including Servier Medical Art and DBCLS TogoTV art | 2,526 | CC0, CC BY 3.0/4.0, CC BY-SA, MIT, BSD (varies per icon) |
| [Health Icons](https://healthicons.org), filled and outline | 1,378 | CC0 |
| [Game-icons.net](https://game-icons.net), science-related silhouettes | 380 | CC BY 3.0 |
| [Fluent Emoji](https://github.com/microsoft/fluentui-emoji), flat style, science subset | 243 | MIT |
| [OpenMoji](https://openmoji.org), science subset | 229 | CC BY-SA 4.0 |
| [Medical Icons](https://github.com/samcome/webfont-medical-icons) | 144 | MIT |

Each icon's license appears on hover, in the properties panel and in the Credits tab. In the Icons tab, "Sources & licenses" filters to CC0-only icons or excludes ShareAlike.

The 257 originals cover cells, immune cells, organelles, microbes and viruses, molecules, lab equipment, model organisms, anatomy, and data/computing. They are CC0, so you can use them anywhere without attribution. The scripts that generate them are in `tools/originals-src/`.

Several libraries could not be bundled, either because their sites offer no bulk download or because their terms do not allow redistribution: NIH BioArt, SciDraw, Open Science Art, the full Servier Medical Art kit, the Biodiversity Heritage Library and the Noun Project. The Uploads tab links to them; download what you need and drop it on the canvas.

## Host it on GitHub Pages

1. Create a new GitHub repository and push this folder to it:

   ```bash
   git init && git add . && git commit -m "BioSketcher"
   git branch -M main
   git remote add origin https://github.com/<you>/biosketcher.git
   git push -u origin main
   ```

2. In the repository, open Settings, then Pages. Under "Build and deployment", choose "Deploy from a branch", pick `main` and `/ (root)`, and save.
   GitHub Pages works on public repositories with any account. Pages on a private repository needs a paid plan (GitHub Pro, Team or Enterprise), and the site itself is still public.
3. The site appears at `https://<you>.github.io/biosketcher/` after a minute or two.

The repository is about 225 MB, mostly the icon SVGs. That is within GitHub's limits (no single file is near 100 MB, and Pages sites can be up to 1 GB). The `.nojekyll` file tells Pages to serve the files as they are.

## Run it locally

The app loads `library/index.json` with `fetch`, so it needs to be served over http rather than opened as a file:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Tests

```bash
node tests/search.mjs   # search checks against the real index, Node only
node tests/e2e.js       # drives the editor in headless Chromium; needs Playwright
```

`AGENTS.md` has notes for anyone, human or coding agent, changing the code.

## Rebuild or extend the icon library

`tools/build-library.mjs` optimizes every SVG with SVGO, inlines CSS so icons can be recolored, prefixes ids so icons can share a canvas, and writes `library/index.json`. To rebuild from upstream:

```bash
git clone --depth 1 https://github.com/duerrsimon/bioicons.git /tmp/bioicons
git clone --depth 1 https://github.com/resolvetosavelives/healthicons.git /tmp/healthicons
mkdir -p /tmp/iconify && cd /tmp/iconify && npm init -y >/dev/null && \
  npm i svgo @iconify/utils @iconify-json/fluent-emoji-flat @iconify-json/medical-icon @iconify-json/game-icons @iconify-json/openmoji
cd - && node tools/build-library.mjs --bioicons /tmp/bioicons --healthicons /tmp/healthicons --iconify /tmp/iconify
```

Existing output files are reused; pass `--force` to re-optimize everything. Malformed or empty upstream files are skipped.

Some icons use SVG features that Fabric.js draws wrongly (embedded HTML, masks, odd clip paths) or that are heavy enough to crash a browser tab. These are listed in `library/fallback.json` and placed as embedded images, which look right but can't be recolored. `tools/check-fidelity.js` produces that list: with a local server running on port 8765, it draws every icon both ways in headless Chromium and records where they differ (`FILTER=<regex>` limits a run to some files). It needs Playwright.

To add your own icons, put SVGs under `library/original/<Category>/`, list them in a `manifest-*.json` file next to the others, and rerun the script.

### Search metadata

Most upstream icons come with nothing but a file name, so the build adds search data itself (`tools/tag-library.mjs`, which `build-library.mjs` calls at the end):

- It fixes misspelled and run-together words in upstream names ("platetelet", "lightblue", "measuringcylinder"). The list is `NAME_FIXES` in that file. Display names change; file paths do not.
- It tags each icon with concepts from `tools/thesaurus.mjs`, a hand-written biology thesaurus of synonyms (erythrocyte, red blood cell, RBC) and parent terms (ant and bee are insects; mouse and rat are rodents). About 88% of icons match at least one concept.
- It gives each icon one or more topics, from its source category and its concepts.

After editing the thesaurus or the name fixes, run `node tools/tag-library.mjs` to update `library/index.json` without rebuilding the SVGs. Both the build and the browser reduce words with `js/textsearch.js` (plurals, irregular plurals such as mice and bacteria, British spellings), so they always agree.

## Social preview

`social.png` (1200x630) is the link preview image named in the Open Graph tags in `index.html`. It is rendered from `tools/social/card.html` with `node tools/social/render.js`. The tags use absolute URLs for `stephenturner.github.io/biosketcher`; change them if you host the site somewhere else. To use the same image as the repository's preview on GitHub, upload it under Settings, General, Social preview.

## Code layout

| File | What it does |
|---|---|
| `index.html`, `css/app.css` | Layout and styling |
| `js/app.js` | Startup, tools, commands, dialogs, keyboard shortcuts, drag and drop, autosave |
| `js/editor.js` | Canvas, artboard, zoom and pan, undo history, smart guides, alignment, arrow attachment |
| `js/pathobjects.js` | Custom Fabric.js objects: `Connector` (arrows) and `Polymer` (pattern brushes) |
| `js/library.js` | Icon index, search ranking, spelling correction, SVG loading and recoloring |
| `js/textsearch.js` | Word splitting and stemming shared by the browser and the library build |
| `js/panels.js` | Left-hand panels (icons, shapes, lines, text, uploads, credits) |
| `js/props.js` | Properties panel and layers list |
| `js/templates.js` | Starter templates |
| `js/phylopic.js` | PhyloPic search |
| `js/export.js` | PNG, JPG, SVG and PDF export, project files, browser storage |
| `tools/` | Library build, tagging, thesaurus, render check and social card (Node, not served to users) |
| `vendor/` | Fabric.js 5.3.0, jsPDF 4.2.1, svg2pdf.js 2.9.0 (all MIT) |

## License

The editor code is MIT licensed (see `LICENSE`). The original icons in `library/original/` are CC0. Third-party icons keep their own licenses, listed in `THIRD_PARTY.md` and stored per icon in `library/index.json`.
