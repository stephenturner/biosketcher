# Testing BioSketcher

The site runs directly from the repository root. Only maintainers need Node or browser automation. Use a current Node release with ES module support. Run from the repository root.

```sh
node tests/search.mjs
node tests/data.mjs
node tests/science.mjs
```

These tests use the checked-in icon index, all six CSV mappings, scientific examples and malformed inputs, coordinate conversions, project upgrades and CC0 metadata. To check example recipes against the downloadable JSON Schema, add `--schema` with Ajv 8 available.

## Browser suites

For an isolated test installation on macOS or Linux, put the optional packages outside the repository.

```sh
TOOLS=$(mktemp -d)
npm install --prefix "$TOOLS" playwright axe-core ajv@8
export NODE_PATH="$TOOLS/node_modules"
"$TOOLS/node_modules/.bin/playwright" install chromium webkit firefox
node tests/science.mjs --schema
node tests/e2e.js --audit --benchmark
BROWSER=webkit node tests/e2e.js
BROWSER=firefox node tests/e2e.js
```

Use `PLAYWRIGHT_CHANNEL=chrome node tests/e2e.js` to run installed Chrome. The suite starts its own loopback server under a project subpath and uses a fresh browser profile. It exercises drawing, history, panel layout, search, file exports, project migration, every template and diagram, recipe rebuilding, keyboard navigation and a narrow viewport. Chromium also simulates touch input. The presentation tests check PowerPoint slide contents and XML, exercise the quiz by keyboard, and check that the standalone player makes no HTTP requests. The offline test shuts down the server and reloads the page.

| Option | What to check |
|---|---|
| `--audit` | Runs axe-core on eight library tabs and seven dialogs using WCAG 2.0 and 2.1 A and AA tags. A reported violation fails the suite. |
| `--benchmark` | Renders 1,000 rectangles, serializes the project and SVG, then reloads. Reports milliseconds and checks object count and SVG output. Compare times on the same browser and hardware. |
| `--offline-library` | Downloads all indexed SVGs from the local server into a temporary browser cache and checks coverage offline. Allow extra disk space and time. |
| `--previews` | Overwrites gallery reference images with current renders. Use only for intentional changes, review the image diff and rerun without the flag. |

Normal runs compare the rendered figure against each reviewed PNG after reducing both to 110 pixels wide. The sum of absolute pixel differences divided by the reference image's distance from white must be below 0.20. This allows small differences in fonts and antialiasing. Review individual labels and scientific content separately.

On macOS, `node tests/native.js` launches installed Firefox headlessly in a temporary profile. `node tests/native.js --safari-tab` opens a background Safari tab with a local test page. Close the result tab when finished. Use `--safari` instead if Safari Remote Automation is already enabled. These smoke tests check a template, project round trip, PNG, SVG, PDF, all diagram examples, animated SVG and PowerPoint generation. WebKit automation and installed Safari have separate coverage.

## Manual release checks

- With only the keyboard, open Getting started, navigate to Templates, build a diagram, select and move a layer, enter text, rename a layer, undo and export. Check focus visibility, Escape behavior and focus return after each dialog.
- With a screen reader, confirm selection announcements, form errors, credits, quiz controls and reveal explanations. Check reduced motion, high zoom and long layer names.
- On a tablet, test opening and closing each drawer, tapping to insert, moving an object, two-finger pan and zoom, and returning to one-finger editing.
- Inspect exported slides in the intended presentation application. Check wrapping, arrow direction, picture scale, cumulative reveals and notes. Open the standalone HTML offline and try the quiz.

Automated scans and simulated gestures cover only part of accessibility and device behavior.
