# Preparing figures in BioSketcher

## Keyboard and tablet controls

Open **Help → Getting started** or click **Get started** on an empty canvas. Try an example to inspect its input before building. Use **Help** for the complete shortcut list.

| Task | Control |
|---|---|
| Move between tools, library, canvas, properties and layers | F6 or Shift + F6 for reverse order |
| Move through a menu or the library tabs | Up, Down, Home or End. Escape closes a menu or drawer. |
| Insert a focused tile | Enter or Space |
| Cycle selectable layers while the canvas has focus | Page Up or Page Down |
| Nudge a selection | Arrow keys, with Shift for 10 pixels |
| Edit selected text or rename a focused layer | Enter on the canvas for text, F2 in Layers for the name |
| Find a command | Ctrl or Command + K |

On narrower screens, open the library and properties drawers from the toolbar. Tap a tile to insert it. Use one finger to select and move artwork, or two fingers to pan and pinch to zoom. Some operations, such as editing individual path handles, still need a pointer or touch.

## Assemble a figure

1. Set the canvas size with nothing selected. The journal presets use 89, 120 and 183 mm widths at 300 pixels per inch. Check the publication's requirements.
2. Open **Figure → Assemble panels**. Choose SVG, PNG or JPG and select several files. Files fill the grid left to right in file picker order. To use existing objects, select them first. To plan a layout, choose empty panels.
3. Set columns, gap, label style and label size. Each plot fits its cell without stretching. Gaps and type sizes are in canvas pixels. Labels occupy their own space above the plots.
4. To update data, select the old plot or a placeholder and choose **Figure → Replace plot**. The new plot keeps the center, stacking order, rotation, opacity and arrow attachments. It fits inside the previous dimensions. A different aspect ratio leaves space along one axis.
5. Use **Figure → Global styles** to make labels and strokes consistent. Check the figure at print size and export.

Each selected object or group becomes one panel. Group related plots and annotations before arranging. Arrange up to 26 panels at once. Existing layers outside the selection stay put. Panel letters remain separate editable text. Reassembling selected plots replaces their previous automatic labels. Undo restores the whole arrangement in one step.

SVG plots import as editable vector groups. Inspect any complex clipping, custom fonts and filters after import. Use a raster export of the original plot if the SVG parser loses detail.

## Check the output

In **Figure → Publication preflight**, choose the final print width and minimum type size, image resolution and text contrast. Click a warning's Select button to inspect its layer. Unlock locked layers in Layers first. The list displays up to 100 issues. **Use width for export** stores the width in the project and opens Export.

The checks use the following calculations.

- Pixels per printed inch equal canvas width in pixels times 25.4 divided by print width in mm.
- Text size in points equals the scaled text size in canvas pixels times 72 divided by pixels per printed inch. The default minimum is 7 pt.
- Effective image resolution divides pixels per printed inch by the larger image scale factor, including parent groups. The default minimum is 300 ppi. Increasing the export resolution cannot recover missing source detail.
- The checker also flags visible layers whose bounds extend beyond the canvas, strokes below 0.25 pt, multiple font families and more than three distinct text sizes.
- Text contrast compares relative luminance against the text background or canvas. The default minimum ratio is 4.5 to 1. A transparent canvas assumes white. Overlapping layers, alpha, gradients, effects, glyph overrides and text inside images require a visual check.

These are adjustable review aids. Fixed journal rules, content accuracy and license compliance require separate review.

In **Export**, choose **Selection only** for PNG, JPG, SVG or PDF cropped to the selected bounds. Include separate panel labels in the selection if needed. Shadows outside those bounds can be cut off. Hidden layers are excluded. Project JSON retains the whole figure.

Enter a print width to set physical width in SVG and PDF. For PNG and JPG, this calculates the pixel dimensions from the width and resolution. For example, 89 mm at 300 dpi gives about 1,051 pixels. Set the same physical width in the manuscript since image software may read different resolution metadata. With width blank, the editor uses its original sizing conventions (raster multiplier of dpi divided by 96, SVG pixels and PDF points). Large raster exports have a 100 megapixel and 32,767 pixel per side safety limit.

## Color and typography

- Open **Edit → Find a command** with Ctrl or Command + K. Search menus, tools and tabs. Use arrow keys and Enter to run a command, or Escape to close.
- Select a target, choose **Edit → Eyedropper** and click a visible canvas color. This changes solid fills, line colors or the first brush color. Vector groups use hue-based recoloring. Embedded images retain their pixels. Escape cancels.
- For the format painter, select one source and choose **Edit → Copy format**. Select targets and choose **Paste format**. Common properties include solid fill, stroke, width, opacity, type and arrow settings. Between vector groups, this copies opacity and maps colors in palette order. Use Global styles for colors within groups.
- Use **Figure → Global styles** to work on the whole canvas or the selection. Choose a current color and a new one, or pick a palette swatch. Replacement includes solid colors, gradient stops, character colors and brush colors. Original icon colors remain available via Reset colors. The canvas background has its own control.
- Choose a font family to match, or leave Any font. Set a new font, type size or stroke width. Blank sizes remain unchanged. Inspect nested groups and equations for fit after resizing. Entire figure includes locked and hidden layers.
- Use **Figure → Curved text** to lay out individual letters along a signed arc in degrees. Use 0 for a straight line and 360 for a circle. This works best for scripts with separate glyphs.
- Use **Figure → Equation** for Unicode symbols, superscripts such as `x^{2}`, subscripts such as `H_{2}O` and stacked fractions such as `\frac{a}{b}`. Use braces and up to six nested levels. This is a small formula syntax with no external typesetter.

Curved text and equations are vector groups. Select the group and reopen the same command to edit its source. Rebuilding uses the stored source and formatting, so manual edits to individual glyphs can be lost. Ungroup for independent fine adjustments.

## Crop an image

Select an imported bitmap and open **Figure → Crop and mask**. Left and Top are offsets in original image pixels. Width and Height must fit inside the original. Choose a rectangle, rounded rectangle or ellipse and check the live preview. The image center stays fixed. Use **Reset to original** and apply to undo a crop later. The original bytes remain in the project and may be embedded in vector exports. Never use cropping or masks to redact sensitive material.

## Accessibility, provenance and credits

Open **Figure → Accessibility**. Enter a description of the figure's main result and relevant visual relationships. The project and full SVG keep it. Supply the description separately when submitting other formats or a selection. Use the two color fields to compare a pair of colors.

Preview grayscale or approximate protanopia, deuteranopia and tritanopia. Click the preview label above the canvas to reset. The preview is a display filter and does not change exported colors. Use the Okabe–Ito, high contrast or blue scale palette in Global styles. Distinguish categories with labels, patterns or shapes as well as color.

Use the properties panel to enter credits for uploads. **Credits → Credits and image history** lists source metadata, available licenses, upload credits, image filters, crops and recorded changes. Download the JSON report for the figure record. It covers the full project including hidden layers. Changes are grouped at undo checkpoints, including transformations, appearance edits and source replacements. Undo rewinds that history. It does not reconstruct edits made in other software, identify all operations on ungrouped paths or provide a tamper-proof audit trail.

## Reuse, recovery and offline access

- Use **Figure → My collections** to save a selected icon, upload or group of objects under a collection and item name. Filter by either name. Insert creates independent, centered copies with new IDs. Arrow attachments between saved objects follow the copies.
- Use **File → Named versions** to store named snapshots across projects. Restore can be undone. Deleting a stored item is permanent. Use **File → Save project** for a portable backup including manual edits.
- Search **Templates** by names, descriptions, tags, credits and licenses. Filter by category or use a URL such as `./index.html?template=field-notes`. Standard templates replace the figure in one undo step. Interactive examples open an input form first.
- See **File → Offline access** for installation guidance. Open the site over HTTPS or localhost, wait until the editor is available offline, and install with the browser menu if supported. The service worker caches the editor, gallery and search index. Viewed icons cache as the worker handles requests. Missing thumbnails show Offline when disconnected. For all icons and templates choose **Download icons** while online. Allow about 250 MB plus cache overhead. Keep the tab open and retry failures. Clear cached icons to refresh stale artwork or reclaim space. PhyloPic search needs a connection.

Browser projects, versions, collections and caches belong to the current browser profile and site. They can disappear when site data is cleared or storage is reclaimed. Local storage is separate from files in a GitHub repository.

Project format version 2 preserves the title, artboard settings and drawing layers. The loader accepts older unversioned Fabric object lists and version 1 projects, assigns missing layer IDs and carries over older description and print-width fields. It rejects unsupported future versions and external image URLs. Keep the original file until you have checked the new copy. Undo retains up to 60 snapshots, trimming large histories to an estimated 96 MB while keeping at least two snapshots when available.
