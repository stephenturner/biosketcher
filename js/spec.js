import { h } from './dom.js';
import { field, sheet, note, input, replaceFigure, row } from './workspace.js';
import { download } from './export.js';
import { colorize, monochrome } from './library.js';
import { makeAttachment } from './pathobjects.js';

const demo = {
  title: 'Sample analysis', width: 1200, height: 500, layout: 'horizontal',
  objects: [
    { id: 'sample', icon: 'original/Organisms/mouse.svg', label: 'Sample' },
    { id: 'read', icon: 'original/Lab_Equipment/dna-sequencer.svg', label: 'Sequencing' },
    { id: 'plot', icon: 'original/Data_Computing/volcano-plot.svg', label: 'Analysis' },
  ],
  connections: ['sample -> read', 'read -> plot'],
};

function check(ok, message) {
  if (!ok) throw new Error(message);
}
function numeric(value, name, min = .000001, max = 12000) {
  check(Number.isFinite(value) && value >= min && value <= max, `Invalid ${name}. Expected a number between ${min} and ${max}.`);
  return value;
}
function paint(value) {
  check(typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value), 'Use six-digit hex colors.');
  return value;
}
function string(text, name) {
  check(typeof text === 'string' && text.trim() && text.length <= 1000, 'Invalid ' + name);
  return text;
}
function keys(value, allowed) {
  check(value && typeof value === 'object' && !Array.isArray(value), 'Expected a JSON object.');
  for (const key of Object.keys(value)) check(allowed.includes(key), 'Unknown property ' + key);
}

export async function compile(lib, source, editor) {
  const spec = structuredClone(source);
  keys(spec, ['title', 'width', 'height', 'background', 'alt', 'layout', 'objects', 'connections']);
  const { objects, layout = 'horizontal', connections = [] } = spec;
  const width = numeric(spec.width ?? 1200, 'width', 64);
  const height = numeric(spec.height ?? 800, 'height', 64);
  check(Number.isInteger(width) && Number.isInteger(height), 'Use integer canvas dimensions.');
  check(['horizontal', 'vertical'].includes(layout), 'Use horizontal or vertical layout.');
  check(Array.isArray(objects) && objects.length && objects.length <= 400, 'Use 1 to 400 objects.');
  check(Array.isArray(connections) && connections.length <= 400, 'Use up to 400 connections.');
  const background = spec.background === 'transparent' ? 'transparent' : paint(spec.background ?? '#ffffff');
  const title = string(spec.title ?? 'Generated figure', 'title');
  const alt = spec.alt ? string(spec.alt, 'alt text') : '';
  const nodes = new Map(), output = [];
  const references = new Map();
  if (objects.some(o => o?.layer) && editor) {
    for (const o of editor.toJSON().canvas.objects) references.set(o.uid, o);
  }
  const vertical = layout === 'vertical';
  const cell = (vertical ? height : width) / objects.length;
  const fontFamily = 'Helvetica, Arial, sans-serif';
  function place(o, x, y, id) {
    o.uid = 'spec:' + id;
    o.name = o.name || o.text || id;
    o.setPositionByOrigin(new fabric.Point(x, y), 'center', 'center');
    o.setCoords();
    output.push(o);
  }
  for (const [i, obj] of objects.entries()) {
    keys(obj, ['id', 'icon', 'text', 'shape', 'label', 'x', 'y', 'size', 'fontSize', 'width', 'height', 'fill', 'stroke', 'strokeWidth', 'points', 'layer', 'angle', 'opacity', 'bold', 'italic', 'align', 'reveal', 'explanation', 'silhouette']);
    const id = string(obj.id, 'object id');
    check(/^[\w.-]+$/.test(id) && !nodes.has(id), 'Invalid or duplicate id ' + id);
    check(['icon', 'text', 'shape', 'points', 'layer'].filter(k => Object.hasOwn(obj, k)).length === 1, 'Choose exactly one icon, text, shape, points or layer for ' + id);
    let x = numeric(obj.x ?? (vertical ? width / 2 : cell * (i + .5)), 'x', 0, width);
    let y = numeric(obj.y ?? (vertical ? cell * (i + .5) : height / 2), 'y', 0, height);
    const fontSize = numeric(obj.fontSize ?? 24, 'fontSize', 1, 500);
    const fill = obj.fill == null ? null : paint(obj.fill);
    let node;
    if (obj.layer != null) {
      const original = references.get(string(obj.layer, 'layer'));
      check(original, 'Layer ' + obj.layer + ' requires the original project to be open.');
      const [copy] = await new Promise(resolve => fabric.util.enlivenObjects([original], resolve));
      check(copy, 'Could not copy layer ' + obj.layer);
      node = copy;
      if (node.type === 'connector') node.attachStart = node.attachEnd = null;
    } else if (obj.points != null) {
      check(Array.isArray(obj.points) && obj.points.length >= 2 && obj.points.length <= 2000, 'Use 2 to 2000 points on ' + id);
      const pts = obj.points.map(pair => {
        check(Array.isArray(pair) && pair.length === 2, 'Expected an [x, y] pair for ' + id);
        return { x: numeric(pair[0], 'point x', 0, width), y: numeric(pair[1], 'point y', 0, height) };
      });
      node = new fabric.Polyline(pts, { stroke: paint(obj.stroke ?? '#183753'), fill: null, strokeLineJoin: 'round',
        strokeWidth: numeric(obj.strokeWidth ?? 3, 'strokeWidth', .1, 200) });
      x = obj.x ?? node.pathOffset.x;
      y = obj.y ?? node.pathOffset.y;
    } else if (obj.icon != null) {
      const name = string(obj.icon, 'icon');
      const icon = lib.byFile.get(name) || (!name.includes('/') && /[\p{L}\d]/u.test(name) && lib.search(name)[0]);
      check(icon, 'Unknown icon ' + name);
      obj.icon = icon.file;
      const size = numeric(obj.size ?? Math.min(180, .5 * cell, .44 * Math.min(width, height)), 'size');
      node = await lib.toObject(icon, { size });
      if (obj.silhouette) monochrome(node, paint(obj.silhouette));
      else if (fill) {
        check(node.type !== 'image', 'Cannot recolor embedded icon ' + name);
        colorize(node, fill);
      }
    } else if (obj.text != null) {
      check(['left', 'center', 'right', 'justify'].includes(obj.align ?? 'center'), 'Invalid alignment for ' + id);
      for (const prop of ['bold', 'italic']) if (Object.hasOwn(obj, prop)) check(typeof obj[prop] === 'boolean', prop + ' must be true or false.');
      node = new fabric.Textbox(string(obj.text, 'text'), { width: numeric(obj.width ?? Math.max(20, Math.min(cell * .8, 280)), 'width'),
        fontSize, textAlign: obj.align || 'center', fontWeight: obj.bold ? 'bold' : 'normal', fontStyle: obj.italic ? 'italic' : 'normal', fontFamily, fill: fill || '#183753', splitByGrapheme: false });
      if (!obj.width) {
        const measured = new fabric.Text(obj.text, { fontSize, fontFamily });
        node.set('width', measured.width + 2);
      }
    } else {
      check(['rect', 'ellipse'].includes(obj.shape), 'Unknown shape on ' + id);
      const w = numeric(obj.width ?? 150, 'width'), hgt = numeric(obj.height ?? 90, 'height');
      const style = { fill: fill || '#d9eeff', stroke: obj.stroke == null ? null : paint(obj.stroke), strokeWidth: numeric(obj.strokeWidth ?? 1, 'strokeWidth', 0, 200) };
      node = obj.shape === 'rect' ? new fabric.Rect({ ...style, width: w, height: hgt }) : new fabric.Ellipse({ ...style, rx: w / 2, ry: hgt / 2 });
    }
    if (Object.hasOwn(obj, 'silhouette')) check(obj.icon && !obj.fill && node.type !== 'image', 'Use silhouette only with an editable icon and no fill.');
    if (obj.angle != null) node.set('angle', numeric(obj.angle, 'angle', -360, 360));
    if (obj.opacity != null) node.set('opacity', numeric(obj.opacity, 'opacity', 0, 1));
    if (obj.reveal != null) {
      check(Number.isInteger(obj.reveal), 'Reveal steps must be integers.');
      node.reveal = numeric(obj.reveal, 'reveal', 0, 99);
    }
    if (obj.explanation != null) node.explanation = string(obj.explanation, 'explanation');
    nodes.set(id, node);
    place(node, x, y, id);
    if (obj.label != null) {
      const label = new fabric.Textbox(string(obj.label, 'label'), { fontFamily, textAlign: 'center', width: Math.max(100, Math.min(300, cell * .85)), fontSize, fill: '#183753' });
      place(label, vertical ? x + node.getScaledWidth() / 2 + label.width / 2 + 12 : x,
        vertical ? y : y + node.getScaledHeight() / 2 + label.height / 2 + 15, 'label:' + id);
    }
  }
  for (const [i, edge] of connections.entries()) {
    let link = edge;
    if (typeof edge === 'string') {
      const pair = edge.split(/\s*->\s*/);
      check(pair.length === 2, 'Use start -> end for connections.');
      link = { from: pair[0], to: pair[1] };
    }
    keys(link, ['from', 'to', 'head', 'stroke', 'strokeWidth', 'route']);
    const a = nodes.get(link.from), b = nodes.get(link.to);
    check(a && b && a !== b, 'Check endpoints of connection ' + (i + 1));
    const headEnd = link.head ?? 'arrow', route = link.route ?? 'straight';
    check(['none', 'arrow', 'open', 'bar', 'circle', 'square', 'diamond'].includes(headEnd), 'Unknown arrowhead.');
    check(['straight', 'elbow', 'down'].includes(route), 'Unknown arrow route.');
    const start = a.getCenterPoint(), end = b.getCenterPoint();
    let points = [start, end];
    if (route === 'down') {
      const y = (start.y + end.y) / 2;
      points = [start, { x: start.x, y }, { x: end.x, y }, end];
    }
    const arrow = new fabric.Connector({ absPts: points, headEnd, route: route === 'down' ? 'elbow' : route,
      stroke: paint(link.stroke ?? '#33475b'), strokeWidth: numeric(link.strokeWidth ?? 3, 'strokeWidth', .1, 200) });
    arrow.attachStart = makeAttachment(a, start);
    arrow.attachEnd = makeAttachment(b, end);
    if (route === 'down') {
      arrow.attachStart = { id: a.uid, u: 0, v: .5, float: false };
      arrow.attachEnd = { id: b.uid, u: 0, v: -.5, float: false };
    }
    arrow.uid = 'edge:' + i;
    arrow.name = link.from + ' → ' + link.to;
    output.push(arrow);
  }
  return { artboard: { width, height, background, alt, recipe: spec }, objects: output, title };
}

export function initCode(app) {
  app.buildFigure = async source => {
    const { artboard, objects, title } = await compile(app.lib, source, app.editor);
    // Only the rebuilt project uses the new IDs. Validation and downloads
    // must still resolve against the current, untouched canvas.
    for (const obj of artboard.recipe.objects) if (obj.layer) obj.layer = 'spec:' + obj.id;
    replaceFigure(app, artboard, objects, title);
    return artboard.recipe;
  };
  app.codeDialog = (spec = app.editor.artboard.recipe || demo) => {
    sheet('Figure from code', ({ body, action, close }) => {
      const status = h('p', { role: 'status' });
      const source = h('textarea', { class: 'code', rows: 16, spellcheck: 'false' });
      source.value = JSON.stringify(spec, null, 2);
      const file = input('', { type: 'file', accept: '.json,application/json' });
      file.onchange = async () => { if (file.files[0]) source.value = await file.files[0].text(); };
      const validate = async () => {
        status.textContent = '';
        const { artboard, objects } = await compile(app.lib, JSON.parse(source.value), app.editor);
        status.textContent = 'Valid figure · ' + objects.length + ' layers. ' + (artboard.recipe.objects.some(o => o.layer) ? 'Local layer references need this project.' : 'All nodes resolved.');
        return artboard.recipe;
      };
      source.oninput = () => { status.textContent = ''; };
      const guide = async () => {
        const response = await fetch('docs/ai-guide.md');
        if (!response.ok) throw new Error('Could not load the local guide.');
        return response.text();
      };
      body.append(note('Paste a JSON specification or load one from disk. Build replaces the canvas. Manual edits stay in your project file, separate from the original recipe.'),
        row(action('Copy prompt for AI', async () => {
          const prompt = 'Create a BioSketcher figure from the description below. Return only JSON.\n\n' + await guide() + '\n\nFigure description: ';
          try { await navigator.clipboard.writeText(prompt); status.textContent = 'Copied the guide and a blank prompt. Add your description in your AI tool.'; }
          catch { const box = h('textarea', { readonly: true, rows: 4, 'aria-label': 'Prompt to copy' }); box.value = prompt; status.replaceChildren(box); box.select(); }
        }), action('Download guide', async () => download('ai-guide.md', new Blob([await guide()], { type: 'text/markdown' }))),
        h('a', { href: 'figure.schema.json', download: 'figure.schema.json' }, 'JSON Schema')),
        field('Load JSON', file), field('Figure specification', source), status,
        row(action('From canvas', () => {
          const result = canvasRecipe(app);
          source.value = JSON.stringify(result, null, 2);
          status.textContent = 'Check appearance before replacing the figure. ' + result.objects.filter(o => o.layer).length + ' layers require this project.';
        }), action('Validate', validate),
        action('Download recipe', async () => {
          const recipe = await validate();
          download('figure.spec.json', new Blob([JSON.stringify(recipe, null, 2)], { type: 'application/json' }));
        })));
      action('Build figure', async () => { await app.buildFigure(JSON.parse(source.value)); close(); }, true);
    });
  };
}

// A recipe describes visible artwork. Keep complex or imported layers as local
// references, so exporting code never embeds an uploaded image or its bytes.
export function canvasRecipe(app) {
  const { editor } = app;
  const { width, height, background, alt } = editor.artboard;
  const objects = [], connections = [];
  const layers = editor.canvas.getObjects().filter(o => o.visible && !o.hiddenLayer);
  check(layers.length, 'Add visible objects first.');
  const ids = new Map(layers.map((o, i) => [o.uid, 'n' + i]));
  const hex = s => '#' + new fabric.Color(s).toHex().toLowerCase();
  const round = n => Math.round(n * 1000) / 1000;
  for (const o of layers) {
    const id = ids.get(o.uid);
    const m = o.calcTransformMatrix();
    const pos = fabric.util.qrDecompose(m);
    const obj = { id, x: round(pos.translateX), y: round(pos.translateY) };
    if (pos.angle) obj.angle = round(pos.angle);
    if (o.opacity !== 1) obj.opacity = o.opacity;
    if (o.reveal) obj.reveal = o.reveal;
    if (o.explanation) obj.explanation = o.explanation;
    const plain = !o.clipPath && !o.shadow && !o.skewX && !o.skewY && pos.scaleY > 0;
    if (o.type === 'connector' && o.route !== 'curved' && ids.has(o.attachStart?.id) && ids.has(o.attachEnd?.id) &&
        o.headStart === 'none' && (o.pts.length === 2 || (o.route === 'elbow' && o.pts.length === 4)) && !o.explanation && !o.reveal) {
      connections.push({ from: ids.get(o.attachStart.id), to: ids.get(o.attachEnd.id), head: o.headEnd,
        stroke: hex(o.stroke), strokeWidth: o.strokeWidth, route: o.pts.length === 4 ? 'down' : o.route });
      continue;
    }
    if (plain && o.meta?.kind === 'icon' && !o.edits?.some(e => e.modified.includes('appearance'))) {
      obj.icon = o.meta.file;
      const original = editor.artboard.recipe?.objects?.find(n => 'spec:' + n.id === o.uid && n.icon === obj.icon);
      if (original?.silhouette) obj.silhouette = original.silhouette;
      else if (original?.fill) obj.fill = original.fill;
      obj.size = round(Math.max(o.width * pos.scaleX, o.height * pos.scaleY));
    } else if (plain && o.text?.trim() && typeof o.fill === 'string' && !Object.keys(o.styles || {}).length && !o.backgroundColor) {
      Object.assign(obj, { text: o.text, fontSize: round(o.fontSize * pos.scaleY), width: round(o.width * pos.scaleX),
        fill: hex(o.fill), align: o.textAlign, bold: o.fontWeight === 'bold' || +o.fontWeight >= 600, italic: o.fontStyle === 'italic' });
    } else if (plain && ['rect', 'circle', 'ellipse'].includes(o.type) && !o.meta && typeof o.fill === 'string' && o.fill && o.fill !== 'transparent' && !o.strokeDashArray) {
      Object.assign(obj, { shape: o.type === 'rect' ? 'rect' : 'ellipse', width: round(o.width * pos.scaleX),
        height: round(o.height * pos.scaleY), fill: hex(o.fill) });
      if (o.stroke) Object.assign(obj, { stroke: hex(o.stroke), strokeWidth: round(o.strokeWidth * pos.scaleX) });
    } else if (o.type === 'polyline' && !o.fill && !o.meta) {
      obj.points = o.points.map(({ x, y }) => {
        const p = fabric.util.transformPoint({ x: x - o.pathOffset.x, y: y - o.pathOffset.y }, m);
        return [round(p.x), round(p.y)];
      });
      delete obj.angle;
      obj.stroke = hex(o.stroke);
      obj.strokeWidth = o.strokeWidth;
    } else obj.layer = o.uid;
    objects.push(obj);
  }
  return { title: app.title(), width, height, background, ...(alt && { alt }), objects, connections };
}
