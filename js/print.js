import { h } from './dom.js';
import { field, row, number, choice, note, sheet, button, select, change, input, walk } from './workspace.js';
import { FONTS } from './panels.js';

export const palettes = {
  'Okabe–Ito': ['#0072b2', '#e69f00', '#009e73', '#cc79a7', '#56b4e9', '#d55e00', '#f0e442', '#000000'],
  'High contrast': ['#004488', '#bb5566', '#ddaa33', '#000000', '#ffffff'],
  'Blue scale': ['#eff3ff', '#bdd7e7', '#6baed6', '#3182bd', '#08519c'],
};
const hex = color => {
  if (typeof color !== 'string' || !color || color === 'none') return;
  const c = new fabric.Color(color);
  if (c.getAlpha()) return '#' + c.toHex().toLowerCase();
};

export function contrast(a, b) {
  const luminance = color => {
    const [r, g, blue] = new fabric.Color(color).getSource().map(n => {
      const x = n / 255;
      return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
    });
    return .2126 * r + .7152 * g + .0722 * blue;
  };
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}

export function inspect(editor, { mm, pt, dpi, ratio }) {
  const { width, height, background } = editor.artboard;
  const ppi = width * 25.4 / mm;
  const issues = [], fonts = new Set(), sizes = new Set();
  const items = editor.canvas.getObjects().filter(o => o.visible && !o.hiddenLayer);
  if (!items.length) issues.push({ message: 'The figure is empty.' });
  for (const root of items) {
    const warn = message => issues.push({ root, message });
    // Fabric stores multi-selection children relative to their temporary group.
    const bounds = root.group ? root.getCoords(true, true).map(p => fabric.util.transformPoint(p, root.group.calcTransformMatrix())) : null;
    const box = bounds ? fabric.util.makeBoundingBoxFromPoints(bounds) : root.getBoundingRect(true, true);
    if (box.left < -.5 || box.top < -.5 || box.left + box.width > width + .5 || box.top + box.height > height + .5)
      warn('Extends beyond the canvas.');
    function check(o) {
      if (!o.visible || o.hiddenLayer) return;
      if (o._objects) return o._objects.forEach(check);
      const s = o.getObjectScaling();
      if (typeof o.text === 'string') {
        const size = o.fontSize * s.scaleY * 72 / ppi;
        fonts.add(o.fontFamily);
        sizes.add(size.toFixed(1));
        if (size < pt) warn('Small text · ' + size.toFixed(1) + ' pt');
        if (hex(o.fill)) {
          const value = contrast(o.fill, hex(o.backgroundColor) || hex(background) || '#ffffff');
          if (value < ratio) warn('Low contrast · ' + value.toFixed(2) + ' to 1');
        }
      }
      if (o.type === 'image' && !o.getSrc().startsWith('data:image/svg')) {
        const effective = ppi / Math.max(s.scaleX, s.scaleY);
        if (effective < dpi) warn('Low resolution · ' + Math.round(effective) + ' ppi');
      }
      if (o.stroke && o.strokeWidth && o.strokeWidth * (o.strokeUniform ? 1 : Math.min(s.scaleX, s.scaleY)) * 72 / ppi < .25)
        warn('Thin stroke · below 0.25 pt');
    }
    check(root);
  }
  if (fonts.size > 1) issues.push({ message: 'Mixed font families · ' + [...fonts].join(', ') });
  if (sizes.size > 3) issues.push({ message: sizes.size + ' different text sizes. Review consistency.' });
  return issues;
}

export function preflight(app, width) {
  const { editor } = app;
  sheet('Publication preflight', ({ body, close }) => {
    const mm = number(width || editor.artboard.mm || 183, 1, 3000, 'any');
    const presets = choice([['', 'Custom'], ['89', 'One column · 89 mm'], ['120', 'Wide · 120 mm'], ['183', 'Two columns · 183 mm']], String(mm.value));
    const pt = number(7, 1, 100, .5), dpi = number(300, 1, 2400), ratio = number(4.5, 1, 21, .1);
    const results = h('div');
    function run() {
      results.replaceChildren();
      if (!body.checkValidity()) return;
      const issues = inspect(editor, { mm: +mm.value, pt: +pt.value, dpi: +dpi.value, ratio: +ratio.value });
      results.append(h('strong', { role: 'status' }, issues.length ? issues.length + ' items to review' : 'No issues found with these settings.'));
      for (const { root, message } of issues.slice(0, 100)) {
        results.append(h('div', { class: 'record' }, h('span', {}, message, root && h('small', {}, root.name || root.text || root.type)),
          root && !root.locked && button('Select', () => { close(); select(editor, [root]); })));
      }
      if (issues.length > 100) results.append(note('Showing the first 100 items.'));
    }
    presets.onchange = () => { if (presets.value) mm.value = presets.value; run(); };
    mm.oninput = () => { presets.value = mm.value; };
    for (const control of [mm, pt, dpi, ratio]) control.addEventListener('input', run);
    body.append(row(field('Print preset', presets), field('Width (mm)', mm)), row(field('Min. type (pt)', pt), field('Min. image ppi', dpi), field('Min. contrast', ratio)),
      note('Advisory checks for visible layers. Contrast uses the text box or canvas background (white for transparent). Check overlapping artwork, effects and individual styled characters visually.'),
      row(button('Use width for export', () => { if (body.reportValidity()) { change(app, () => editor.artboard.mm = +mm.value); close(); app.cmd('export'); } })), results);
    run();
  });
}

// Visit paints, including gradient stops, brush strands and individual character overrides.
function paints(o, visit) {
  function paint(owner, key) {
    const color = owner[key];
    if (color?.colorStops) return color.colorStops.forEach(stop => paint(stop, 'color'));
    const value = hex(color);
    if (value) visit(value, replacement => {
      const alpha = new fabric.Color(color).getAlpha();
      const next = alpha === 1 ? replacement : new fabric.Color(replacement).setAlpha(alpha).toRgba();
      if (owner.set) owner.set(key, next);
      else owner[key] = next;
    });
  }
  if (o.type !== 'image') paint(o, 'fill');
  paint(o, 'stroke');
  paint(o, 'backgroundColor');
  o.colors?.forEach((_, i) => paint(o.colors, i));
  for (const line of Object.values(o.styles || {})) for (const char of Object.values(line)) {
    paint(char, 'fill');
    paint(char, 'stroke');
  }
}

export function restyle(objects, { from, to, family, font, size, line }) {
  walk(objects, o => {
    o.dirty = true;
    if (o._objects) return;
    if (from) paints(o, (value, set) => { if (value === from) set(to); });
    const scale = o.getObjectScaling();
    if (o.fontFamily && (!family || family === o.fontFamily)) {
      if (font) o.set('fontFamily', font);
      if (size) o.set('fontSize', size / scale.scaleY);
      if (font || size) o.initDimensions();
    }
    if (line && o.stroke) o.set('strokeWidth', line / (o.strokeUniform ? 1 : scale.scaleX));
    o.setCoords();
  });
}

export function styles(app) {
  const { editor } = app;
  sheet('Global styles', ({ body, action, close }) => {
    const scope = choice([['all', 'Entire figure'], ...(editor.selected().length ? [['selection', 'Selection']] : [])]);
    const from = choice([]), to = input('#0072b2', { type: 'color' });
    const palette = choice(Object.keys(palettes)), swatches = row();
    const family = choice([]), font = choice([['', 'Keep fonts'], ...FONTS]);
    const optional = () => { const n = number('', .01, 1000, 'any'); n.required = false; n.placeholder = 'Keep'; return n; };
    const size = optional(), line = optional();
    const targets = () => scope.value === 'all' ? editor.canvas.getObjects() : editor.selected();
    function refresh() {
      const colors = new Set(), fonts = new Set();
      walk(targets(), o => {
        if (!o._objects) paints(o, value => colors.add(value));
        if (o.fontFamily) fonts.add(o.fontFamily);
      });
      from.replaceChildren(new Option('Keep colors', ''), ...Array.from(colors, c => new Option(c, c)));
      family.replaceChildren(new Option('Any font', ''), ...Array.from(fonts, f => new Option(f, f)));
    }
    function samples() {
      swatches.replaceChildren(...palettes[palette.value].map(c => h('button', { type: 'button', 'aria-label': c, title: c, class: 'sample', style: { background: c }, onclick: () => { to.value = c; } })));
    }
    scope.onchange = refresh;
    palette.onchange = samples;
    refresh();
    samples();
    body.append(field('Apply to', scope), row(field('Find color', from), field('New color', to)), field('Palette', palette), swatches,
      row(field('Find font', family), field('New font', font)), row(field('Type size (canvas px)', size), field('Stroke width (canvas px)', line)),
      note('Changes include nested vector objects. The entire figure includes locked and hidden layers. Check text fit after changing sizes.'));
    action('Apply styles', () => {
      const objects = targets();
      change(app, () => {
        editor.canvas.discardActiveObject();
        restyle(objects, { from: from.value, to: to.value, family: family.value, font: font.value, size: +size.value, line: +line.value });
        if (scope.value === 'selection') select(editor, objects);
      });
      close();
    }, true);
  });
}
