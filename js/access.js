import { h, $ } from './dom.js';
import { sheet, field, button, choice, row, note, change, walk, input } from './workspace.js';
import { download } from './export.js';
import { contrast } from './print.js';

// Approximate full color vision deficiencies with linear RGB transforms.
const matrices = {
  Protanopia: [.152, 1.053, -.205, .115, .786, .099, -.004, -.048, 1.052],
  Deuteranopia: [.367, .861, -.228, .280, .673, .047, -.012, .043, .969],
  Tritanopia: [1.256, -.077, -.179, -.078, .931, .147, .005, .691, .304],
};

export function preview(mode) {
  const el = $('#c');
  $('#visionMatrix')?.remove();
  el.style.filter = mode === 'Grayscale' ? 'grayscale(1)' : '';
  if (Object.hasOwn(matrices, mode)) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.id = 'visionMatrix';
    svg.style.cssText = 'position:absolute;width:0;height:0';
    const filter = document.createElementNS(ns, 'filter');
    filter.id = 'visionFilter';
    const matrix = document.createElementNS(ns, 'feColorMatrix');
    const m = matrices[mode];
    matrix.setAttribute('values', [0, 3, 6].flatMap(i => [...m.slice(i, i + 3), 0, 0]).concat([0, 0, 0, 1, 0]).join(' '));
    filter.append(matrix);
    svg.append(filter);
    document.body.append(svg);
    el.style.filter = 'url(#visionFilter)';
  }
  const banner = $('#previewMode');
  banner.hidden = mode === 'Original';
  banner.textContent = mode + ' preview · Reset';
  banner.onclick = () => preview('Original');
  el.dataset.preview = mode;
}

export function accessibility(app) {
  const { editor } = app;
  sheet('Accessibility', ({ body, action, close }) => {
    const mode = choice(['Original', 'Grayscale', ...Object.keys(matrices)], $('#c').dataset.preview);
    const alt = h('textarea', { rows: 4, placeholder: 'Describe the figure and its main finding…' });
    alt.value = editor.artboard.alt || '';
    const fg = input('#183753', { type: 'color' }), bg = input('#ffffff', { type: 'color' });
    const result = note('');
    fg.oninput = bg.oninput = () => { result.textContent = 'Contrast ratio ' + contrast(fg.value, bg.value).toFixed(2) + ' to 1'; };
    fg.oninput();
    body.append(field('Figure description', alt), note('Saved with the project and embedded in full SVG exports.'),
      field('Canvas preview', mode), note('Simulations are approximate. Exports retain the original colors. Click the preview label to reset.'),
      row(field('Foreground', fg), field('Background', bg)), result, button('Check all labels', () => { save(); app.cmd('preflight'); }));
    function save() {
      if ((editor.artboard.alt || '') !== alt.value) change(app, () => editor.artboard.alt = alt.value);
      preview(mode.value);
      close();
    }
    action('Apply', save, true);
  });
}

// Record changes at undo boundaries. Compare serialized properties so selecting,
// zooming and undoing do not create entries or copy source image bytes into logs.
export function trackEdits(editor, objects, reset = false) {
  const next = new Map(), live = new Map();
  walk(editor.canvas.getObjects(), o => { if (o.uid) live.set(o.uid, o); });
  function record(o, parent = '') {
    const transform = JSON.stringify([parent, o.left, o.top, o.scaleX, o.scaleY, o.angle, o.flipX, o.flipY]);
    if (o.uid && (o.meta || o.type === 'image')) {
      const state = {
        transform,
        crop: JSON.stringify([o.cropX, o.cropY, o.width, o.height, o.clipPath]),
        filters: JSON.stringify(o.filters),
        source: o.meta?.file || o.meta?.url || o.meta?.name,
        appearance: JSON.stringify(o, (key, value) => ['src', 'meta', 'edits', 'left', 'top', 'scaleX', 'scaleY', 'angle', 'filters', 'clipPath', 'width', 'height', 'cropX', 'cropY'].includes(key) ? undefined : value),
      };
      next.set(o.uid, state);
      const before = editor._imageStates?.get(o.uid);
      if (!reset && before) {
        const modified = Object.keys(state).filter(key => before[key] !== state[key]);
        if (modified.length) {
          const entry = { time: new Date().toISOString(), modified };
          if (modified.includes('source')) entry.previousSource = before.source;
          o.edits = [...(o.edits || []), entry];
          live.get(o.uid).edits = o.edits;
        }
      }
    }
    o.objects?.forEach(child => record(child, transform));
  }
  objects.forEach(o => record(o));
  editor._imageStates = next;
}

export function report(app) {
  app.editor.flushHistory();
  const images = [];
  walk(app.editor.canvas.getObjects(), o => {
    if (o.meta || o.type === 'image') images.push({
      layer: o.name, ...o.meta, changes: o.edits || [], crop: o.type === 'image' ?
        [o.cropX, o.cropY, o.width, o.height] : undefined, mask: o.clipPath?.type, filters: o.filters?.map(f => f.type),
    });
  });
  const data = { title: app.title(), description: app.editor.artboard.alt || '', attribution: app.creditText(), credits: app.collectCredits(), images };
  sheet('Credits and image history', ({ body, action }) => {
    body.append(note('Includes hidden layers. Check permissions for uploads and verify credits before publication. History records changes saved in this project.'),
      h('p', {}, data.attribution || 'No library credits recorded.'));
    for (const item of images) {
      body.append(h('details', {}, h('summary', {}, item.name || item.layer || 'Image'),
        h('pre', { class: 'code' }, JSON.stringify(item, null, 2))));
    }
    action('Download report', () => download('figure-credits.json', new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })), true);
  });
}
