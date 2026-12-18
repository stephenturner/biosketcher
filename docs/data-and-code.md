# Figures from data and code

## Import a CSV file

Open **Figure → Illustration from CSV**. Choose a layout, inspect the example and load a file or paste a table. **Load example** replaces the input. **View figure code** lets you review or download a JSON recipe before drawing. **Build figure** replaces the current canvas in one undo step. The generated objects are ordinary editable shapes, icons, connectors and text.

Use a header and 1 to 96 data rows. Column order and case do not matter. Extra columns are ignored. Use commas between fields, decimal points in numbers and double quotes around fields containing commas, quotes or line breaks. Double a quote to escape it. Empty records are ignored. Nonempty records must have the header's field count. Use finite numeric values with magnitude up to 10¹⁵.

| Layout | Required columns | Mapping |
|---|---|---|
| Well plate heatmap | `well,value` | Unique positions A1 through H12. Unreported wells stay white. Reported wells show the value and a linear blue scale. |
| Pathway values | `label,value` | Up to 40 nodes in row order. Arrows indicate that order. Colors use the observed minimum and maximum. |
| Timeline | `label,time` | Numeric times in a common unit. The earliest and latest events span the axis. Labels alternate above and below in input order. |
| Scaled icons | `label,icon,value` | Up to 40 positive values. Longest side scales as the square root of value. Use the same icon for area comparisons. |
| Cohort pictogram | `label,icon,value` | One icon per unit. Use nonnegative integer counts totaling at most 150. |
| Genomic intervals | `label,start,end` | One row per interval, on a common horizontal scale. Length is end minus start. End must exceed start. |

Uniform values map to the midpoint. Include units in labels. Closely spaced events, long labels and very small marks may need adjustment. A pathway imports an ordered series. Use explicit JSON connections for branching graphs.

Try this file with the timeline layout.

```csv
label,time
Baseline,0
"Review, week 2",14
Final visit,42
```

## Generate a reproducible figure

Use **Figure → Figure from code**. Paste JSON or load a file. The recipe contains data only. BioSketcher does not execute pasted code. Building validates the input and loads icons before replacing the current canvas. Undo recovers the previous figure. Save both files if you want to keep the recipe and manual edits.

- Use **Download recipe** to write a compact specification with icon queries resolved to file paths. This captures the source before manual changes. Reopening the code dialog shows the last built recipe.
- Use **File → Save project** to write a complete BioSketcher project including manual edits, the recipe, figure description and image history. Rebuilding from a recipe replaces manual changes.

```json
{
  "title": "Study overview",
  "width": 1200,
  "height": 500,
  "alt": "Observations are compared and summarized in a report.",
  "layout": "horizontal",
  "objects": [
    {"id": "sample", "icon": "original/Organisms/mouse.svg", "label": "Observe"},
    {"id": "plot", "icon": "original/Data_Computing/volcano-plot.svg", "label": "Compare"},
    {"id": "result", "text": "Report", "fontSize": 32, "fill": "#174265"}
  ],
  "connections": [
    "sample -> plot",
    {"from": "plot", "to": "result", "stroke": "#0072b2", "strokeWidth": 4}
  ]
}
```

## Working with AI tools

1. Choose **Copy prompt for AI** in **Figure → Figure from code**. The clipboard gets instructions and a blank space for your description. The editor sends no request to an AI provider. You can also save the [guide](ai-guide.md) and [JSON Schema](../figure.schema.json) locally.
2. Add your description in the tool you choose. Paste the returned JSON into the editor, without Markdown fences. **Validate** checks the structure and resolves icons and references without changing the canvas. Fix reported errors, then build and review the labels, evidence, relationships and credits.
3. To revise existing artwork, choose **From canvas**. This replaces the text in the dialog with a description of visible layers. Review the recipe before sharing it. It may contain project titles, annotations, labels and other private content.

Canvas conversion approximates basic geometry, text, icons and connections. It can lose precise typography, nonuniform scaling, edited colors and custom routing. Uploaded artwork and unsupported objects use local layer IDs. The recipe does not embed their bytes. Keep that exact project open when validating or rebuilding those references. Save a full project before rebuilding. For a portable standalone recipe, use only the built-in primitives and library files.

The downloadable schema uses JSON Schema Draft 2020-12. The editor also checks constraints that depend on the drawing, including distinct IDs, endpoints, resolvable artwork and canvas bounds for coordinates.

### Specification reference

| Field | Meaning |
|---|---|
| `objects` | Required array of 1 to 400 objects, back to front. |
| `width`, `height` | Integer canvas dimensions from 64 through 12000. Defaults are 1200 and 800. |
| `title`, `alt` | Project title and figure description. |
| `background` | Six-digit hex color or `transparent`. Defaults to white. |
| `layout` | `horizontal` (default) or `vertical`. Auto layout uses equal cells in array order. |
| `connections` | Up to 400 links drawn above nodes. |

Use short, unique object IDs with ASCII letters, digits, underscores, dots or hyphens. Each object needs `id` and exactly one of the following.

- `icon` specifies a library file path relative to `library/` or an icon search query. A query selects the first match. Review it and save the resolved recipe for repeatable results. Optional `size` sets the longest side. Optional `fill` tints vector icons. Use `silhouette` with a hex color instead for a single-color silhouette.
- `text` creates a centered text box. Optional `width` controls wrapping. Choose a text color with `fill`, set `bold` and `italic` as booleans, and use `align` with left, center, right or justify.
- `shape` accepts `rect` or `ellipse`. Both use `width` and `height` (defaults 150 and 90), `fill`, `stroke` and `strokeWidth`.
- `points` draws a polyline from 2 to 2,000 canvas positions such as `[[20,30],[80,30],[80,90]]`. Set `stroke` and `strokeWidth`. Omit x and y to preserve the coordinates.
- `layer` copies a layer by its local ID from the open project. Keep the ID exactly as generated by From canvas.

Set `angle` from -360 to 360 degrees, `opacity` from 0 to 1, `reveal` to a whole step from 0 to 99 and `explanation` to text for the [interactive player](presenting.md).

Use `x` and `y` to override center coordinates in canvas pixels from the top left. Optional `label` adds separate text below the node, or on its right for vertical layouts. `fontSize` sets the size of text and labels in pixels. Colors use `#rrggbb`. Use positive sizes, font sizes from 1 to 500, stroke widths up to 200 and strings up to 1,000 characters.

Connect two distinct node IDs with `"a -> b"` or an object with `from` and `to`. Optional link properties include `head` (arrow, open, bar, circle, square, diamond or none), `route` (straight, elbow or down for bottom-to-top flowchart connections), `stroke` and `strokeWidth`. Links follow their targets when moved. Labels can be moved independently. There is no automatic collision avoidance.

### Python example

This script uses the Python standard library. Run it on your own machine and load the result through **Figure → Figure from code**.

```python
import json
from pathlib import Path

labels = ["Baseline", "Follow-up", "Analysis"]
recipe = {
    "title": "Study stages",
    "objects": [{"id": f"s{i}", "text": value} for i, value in enumerate(labels)],
    "connections": [f"s{i} -> s{i+1}" for i in range(len(labels) - 1)],
}
Path("stages.spec.json").write_text(json.dumps(recipe, indent=2), encoding="utf-8")
```

In a browser automation script, wait for `window.__ready`, call `await window.app.buildFigure(recipe)`, then call `(await import('./js/export.js')).toSVG(app.editor)` inside the page. The build function returns the resolved recipe. Pin the BioSketcher revision, browser and fonts for consistent rendering. No Python, Node or automation package is required to use the editor.

## Contribute a gallery entry

1. Start with a resolved specification. For the bundled gallery use the project's CC0 original icons and your own CC0 text and layout. Keep credits intact.
2. Add a record to [gallery/index.json](../gallery/index.json) following the Field observations example. Give it a unique lowercase slug, name, description in `desc`, searchable tags, author, license and a `figure` specification.
3. Generate previews with `node tests/e2e.js --previews`. Inspect `gallery/<id>.png`, add the slug to the offline gallery list in `sw.js` and rerun the tests. Include the preview in the contribution. The preview is a static asset, with no build at deployment.
4. Check `./index.html?template=<id>` and submit the files for review. There is no upload endpoint. A local project stays local until you choose to share it.
