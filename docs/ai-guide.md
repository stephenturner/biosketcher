# BioSketcher recipe guide for AI assistants

Return a single valid JSON object without comments, Markdown fences, HTML, links or executable code. Use only facts and numbers supplied by the user. Ask for missing scientific content before constructing the diagram.

The root needs an objects array (1 to 400 nodes). Optional fields are title, alt, width and height in whole pixels (64 to 12000), background, layout and connections. Default size is 1200 by 800. Use #rrggbb colors. Only background accepts transparent. Layout is horizontal by default or vertical. Use explicit x and y centers on the canvas for complex figures. Leave margins and space for labels. Place background shapes first.

Give every node a unique id with letters, digits, hyphens, dots or underscores. Choose exactly one content field.

- Use icon with an existing path relative to library/ or a short search phrase like mouse. Do not invent file names. Optional size sets the longest side in pixels. Optional fill tints the icon. Use silhouette with a hex color instead to draw an editable icon in one solid color.
- Use text with a string for standalone text. Optional fields include width, fill, fontSize, bold and italic (booleans), and align (left, center or right).
- Use shape equal to rect or ellipse, with width, height, fill, stroke and strokeWidth.
- Use points for a polyline. Give an array of two or more [x, y] pairs in canvas coordinates, with stroke and strokeWidth. Omit x and y on the object.
- Preserve a supplied layer string verbatim. It references artwork in the open project. Never invent layer values.

Optional node fields include label, angle in degrees, opacity from zero to one, reveal (integer step 0 to 99), and explanation (text shown on click). Keep strings under 1000 characters. Use the connections array for links between existing distinct IDs. Each link can be "a -> b" or an object with from, to, optional route (straight, elbow or down for top-to-bottom flowcharts), head (none, arrow, open, bar, circle, square or diamond), stroke and strokeWidth.

Example

```json
{
  "title": "Survey overview",
  "alt": "Two observations are compared.",
  "width": 900, "height": 420,
  "objects": [
    {"id": "a", "icon": "mouse", "label": "Observe"},
    {"id": "b", "text": "Compare", "bold": true, "reveal": 1}
  ],
  "connections": ["a -> b"]
}
```
