/* global fabric */
import './pathobjects.js';
import { scientific } from './diagrams.js';
import { teach } from './teaching.js';
import { welcome, navigation } from './navigation.js';
import { initCode } from './spec.js';
import { accessibility, report } from './access.js';
import { csv } from './csv.js';
import { preflight, styles } from './print.js';
import { panels, replacePlot, readPlot } from './assembly.js';
import { quickCommands } from './quick.js';
import { offline } from './offline.js';
import { change, field, number } from './workspace.js';
import { Editor, newUid, SAVE_PROPS } from './editor.js';
import { Library, svgToObject, rememberColors } from './library.js';
import { h, $, $$, toast, hint, dialog } from './dom.js';
import { initIconsPanel, initShapesPanel, initLinesPanel, initTextPanel, initUploadsPanel, initCreditsPanel, DEFAULT_STYLE } from './panels.js';
import { initProps, initLayers, ARTBOARD_PRESETS } from './props.js';
import { exportBounds, toPNG, toSVG, toPDF, download, projectBlob, pickFile, idbGet, idbSet, idbKeys, idbDel } from './export.js';
import { POLYMER_KINDS, buildPointControls } from './pathobjects.js';
import { initTemplatesPanel } from './templates.js';
import { initPhyloPicPanel } from './phylopic.js';

SAVE_PROPS.push('reveal', 'explanation', 'lettering', 'panelId', 'edits', 'of', 'os', 'ofg');

// Fabric 5.3 sets textBaseline = 'alphabetical', which newer browsers reject; map it to 'alphabetic'.
(() => {
  const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'textBaseline');
  if (!d || !d.set) return;
  Object.defineProperty(CanvasRenderingContext2D.prototype, 'textBaseline', {
    get: d.get,
    set(v) { d.set.call(this, v === 'alphabetical' ? 'alphabetic' : v); },
    configurable: true,
  });
})();

const app = window.app = {};
app.toast = toast;
const editor = app.editor = new Editor($('#c'), $('#stage'));
const lib = app.lib = new Library('library/');
const c = editor.canvas;

// ---------------------------------------------------------------- inserting things
function defaultIconSize() {
  return Math.round(Math.max(60, Math.min(200, Math.min(editor.artboard.width, editor.artboard.height) / 5)));
}

app.insertIcon = async (ic, at = null) => {
  try {
    hint('Loading ' + ic.name + '…');
    const obj = await lib.toObject(ic, { size: defaultIconSize() });
    hint();
    editor.add(obj, { center: !at, at });
    app.noteRecent?.(ic.file);
    return obj;
  } catch (e) {
    hint();
    toast('Could not load that icon: ' + e.message);
  }
};

app.addShape = (obj, name, at = null) => {
  obj.name = name;
  return editor.add(obj, { center: !at, at });
};

app.addText = (text, style = {}, at = null) => {
  const t = new fabric.Textbox(text, { fontFamily: 'Helvetica, Arial, sans-serif', fontSize: 16, fill: '#1e2b3a', width: Math.max(60, text.length * (style.fontSize || 16) * 0.6), splitByGrapheme: false, ...style });
  if (style.backgroundColor) t.set({ padding: 4 });
  editor.add(t, { center: !at, at });
  return t;
};

app.insertSymbol = (s) => {
  const a = c.getActiveObject();
  if (a && a.isEditing) { a.insertChars(s, null, a.selectionStart); a.selectionStart = a.selectionEnd = a.selectionStart + s.length; c.requestRenderAll(); editor._changed('text'); }
  else if (a && (a.type === 'textbox' || a.type === 'i-text')) { a.set('text', a.text + s); c.requestRenderAll(); editor._changed('text'); }
  else app.addText(s, { fontSize: 28 });
};

app.addConnector = (absPts, opts = {}) => {
  const cn = new fabric.Connector({ absPts, stroke: '#33475b', strokeWidth: 3, ...opts });
  cn.name = opts.name || 'Arrow';
  return editor.add(cn, { select: opts.select !== false });
};

app.addPolymer = (absPts, opts = {}) => {
  const K = POLYMER_KINDS[opts.kind || 'bilayer'];
  const p = new fabric.Polymer({ absPts, size: K.size, ...opts });
  p.name = K.label;
  return editor.add(p, { select: opts.select !== false });
};

app.addPolymerShape = (kind, shape, center = null, r = null) => {
  const ctr = center || editor.viewCenter();
  const R = r || Math.min(editor.artboard.width, editor.artboard.height) * 0.3;
  let pts = [], closed = false;
  if (shape === 'circle' || shape === 'small' || shape === 'oval') {
    const rr = shape === 'small' ? R * 0.35 : R;
    const n = 10;
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; pts.push({ x: ctr.x + Math.cos(a) * rr * (shape === 'oval' ? 1.45 : 1), y: ctr.y + Math.sin(a) * rr }); }
    closed = true;
  } else if (shape === 'line') pts = [{ x: ctr.x - R * 1.3, y: ctr.y }, { x: ctr.x + R * 1.3, y: ctr.y }];
  else if (shape === 'arc') pts = [{ x: ctr.x - R * 1.3, y: ctr.y + R * 0.3 }, { x: ctr.x, y: ctr.y - R * 0.25 }, { x: ctr.x + R * 1.3, y: ctr.y + R * 0.3 }];
  else if (shape === 'wave') for (let i = 0; i <= 6; i++) pts.push({ x: ctr.x - R * 1.2 + i * R * 0.4, y: ctr.y + (i % 2 ? -1 : 1) * R * 0.12 });
  const size = shape === 'small' ? POLYMER_KINDS[kind].size * 0.7 : undefined;
  return app.addPolymer(pts, { kind, closed, ...(size ? { size } : {}) });
};

app.addPanelLabels = () => {
  const { width, height } = editor.artboard;
  const objs = ['A', 'B', 'C', 'D'].map((L, i) => {
    const t = new fabric.Textbox(L, { fontFamily: 'Helvetica, Arial, sans-serif', fontWeight: 'bold', fontSize: Math.max(22, width / 40), fill: '#1e2b3a', width: 40, left: (i % 2) * width / 2 + 20, top: Math.floor(i / 2) * height / 2 + 16 });
    t.name = 'Panel ' + L;
    return t;
  });
  objs.forEach((o) => editor.add(o, { select: false }));
  c.setActiveObject(new fabric.ActiveSelection(objs, { canvas: c }));
  c.requestRenderAll();
};

app.addScaleBar = () => {
  const p = editor.viewCenter();
  const bar = new fabric.Rect({ left: 0, top: 22, width: 120, height: 6, fill: '#1e2b3a' });
  const label = new fabric.Textbox('10 µm', { left: 0, top: 0, width: 120, fontSize: 15, textAlign: 'center', fontFamily: 'Helvetica, Arial, sans-serif', fill: '#1e2b3a' });
  const g = new fabric.Group([label, bar]);
  g.name = 'Scale bar';
  editor.add(g, { at: p });
  toast('Scale bar added. Ungroup it to edit the label.');
};

app.addLegend = () => {
  const items = [['#e0726b', 'Upregulated'], ['#4f86c6', 'Downregulated'], ['#b8c2cc', 'Unchanged']];
  const objs = [new fabric.Rect({ left: 0, top: 0, width: 190, height: 30 + items.length * 28, rx: 8, ry: 8, fill: '#ffffff', stroke: '#cfd6e1', strokeWidth: 1.5 })];
  items.forEach(([col, txt], i) => {
    objs.push(new fabric.Rect({ left: 14, top: 16 + i * 28, width: 18, height: 18, rx: 4, ry: 4, fill: col }));
    objs.push(new fabric.Textbox(txt, { left: 42, top: 16 + i * 28, width: 130, fontSize: 15, fontFamily: 'Helvetica, Arial, sans-serif', fill: '#1e2b3a' }));
  });
  const g = new fabric.Group(objs);
  g.name = 'Legend';
  editor.add(g, { center: true });
  toast('Legend added. Ungroup it (Ctrl+Shift+G) to edit entries.');
};

app.addTimeline = () => {
  const p = editor.viewCenter();
  const w = Math.min(editor.artboard.width * 0.7, 800);
  const x0 = p.x - w / 2;
  const labels = ['Day 0', 'Day 7', 'Day 14', 'Day 21', 'Day 28'];
  app.addConnector([{ x: x0, y: p.y }, { x: x0 + w + 30, y: p.y }], { strokeWidth: 4, headEnd: 'arrow', select: false, name: 'Timeline axis' });
  labels.forEach((L, i) => {
    const x = x0 + (i * w) / (labels.length - 1);
    editor.add(new fabric.Circle({ radius: 9, fill: '#4f86c6', stroke: '#ffffff', strokeWidth: 3, left: x - 10.5, top: p.y - 10.5, name: L + ' marker' }), { select: false });
    editor.add(new fabric.Textbox(L, { left: x - 40, top: p.y + 18, width: 80, fontSize: 15, textAlign: 'center', fontFamily: 'Helvetica, Arial, sans-serif', fill: '#1e2b3a' }), { select: false });
  });
};

app.addPlate = (rows, cols) => {
  const r = rows === 8 ? 9 : 16, gap = r * 2.6;
  const objs = [new fabric.Rect({ left: 0, top: 0, width: cols * gap + gap, height: rows * gap + gap, rx: 12, ry: 12, fill: '#eef4fa', stroke: '#6d9fc4', strokeWidth: 3 })];
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) objs.push(new fabric.Circle({ left: gap * 0.7 + j * gap, top: gap * 0.7 + i * gap, radius: r, fill: '#ffffff', stroke: '#9bbcd6', strokeWidth: 1.5 }));
  const g = new fabric.Group(objs);
  g.name = `${rows * cols}-well plate`;
  editor.add(g, { center: true });
  toast('Ungroup the plate to color individual wells.');
};

// ---------------------------------------------------------------- tools
let tool = 'select', toolOpts = {};
app.setTool = (name, opts = {}) => {
  tool = name;
  toolOpts = opts;
  editor.mode = name;
  $$('.tool').forEach((b) => b.classList.toggle('active', b.dataset.tool === name || (name === 'brush' && false)));
  c.isDrawingMode = name === 'pen';
  if (name === 'pen') {
    c.freeDrawingBrush = new fabric.PencilBrush(c);
    c.freeDrawingBrush.color = '#33475b';
    c.freeDrawingBrush.width = 3;
    c.freeDrawingBrush.decimate = 2;
  }
  c.selection = name === 'select';
  c.defaultCursor = name === 'select' ? 'default' : name === 'pan' ? 'grab' : 'crosshair';
  c.forEachObject((o) => { if (!o.locked) o.evented = name === 'select'; });
  if (name !== 'select') c.discardActiveObject();
  c.requestRenderAll();
  const msg = {
    arrow: 'Drag to draw an arrow. Start or end on an object to attach. Esc to finish.',
    brush: `Drag a path for the ${POLYMER_KINDS[opts.kind]?.label.toLowerCase() || 'brush'}, or click for a straight piece. Esc to finish.`,
    rect: 'Drag to draw a rectangle', ellipse: 'Drag to draw an ellipse', text: 'Click to place text',
    pen: 'Draw freehand. Esc to finish.', pan: 'Drag to pan',
  }[name];
  hint(msg || '');
};

let drag = null;
editor._toolDown = (opt) => {
  const p = c.getPointer(opt.e);
  if (tool === 'text') {
    const t = app.addText('Text', { fontSize: Math.max(18, Math.round(editor.artboard.width / 60)), width: 260 }, null);
    t.set({ left: p.x, top: p.y });
    t.setCoords();
    app.setTool('select');
    c.setActiveObject(t);
    t.enterEditing();
    t.selectAll();
    return;
  }
  drag = { start: p, pts: [p], cur: p, target: tool === 'arrow' ? editor.findAttachTarget(p, null) : null };
};
editor._toolMove = (opt) => {
  if (!drag) return;
  const p = c.getPointer(opt.e);
  drag.cur = p;
  if (tool === 'brush') {
    const last = drag.pts[drag.pts.length - 1];
    if (Math.hypot(p.x - last.x, p.y - last.y) > 3 / c.getZoom()) drag.pts.push(p);
  }
  if (tool === 'arrow') c.__attachHover = editor.findAttachTarget(p, null);
  c.requestRenderAll();
};
editor._toolPreview = (ctx, z) => {
  if (!drag) return;
  ctx.save();
  ctx.strokeStyle = '#2f6fdf';
  ctx.lineWidth = 2 / z;
  ctx.setLineDash([5 / z, 4 / z]);
  const { start: s, cur: e } = drag;
  ctx.beginPath();
  if (tool === 'rect') ctx.rect(Math.min(s.x, e.x), Math.min(s.y, e.y), Math.abs(e.x - s.x), Math.abs(e.y - s.y));
  else if (tool === 'ellipse') ctx.ellipse((s.x + e.x) / 2, (s.y + e.y) / 2, Math.abs(e.x - s.x) / 2, Math.abs(e.y - s.y) / 2, 0, 0, Math.PI * 2);
  else if (tool === 'arrow') { ctx.moveTo(s.x, s.y); ctx.lineTo(e.x, e.y); }
  else if (tool === 'brush') drag.pts.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
  ctx.stroke();
  ctx.restore();
};
editor._toolUp = (opt) => {
  if (!drag) return;
  const { start: s } = drag;
  const e = c.getPointer(opt.e);
  const dist = Math.hypot(e.x - s.x, e.y - s.y);
  const small = dist < 6 / c.getZoom();
  if (tool === 'rect' || tool === 'ellipse') {
    const w = small ? 160 : Math.abs(e.x - s.x), hh = small ? 110 : Math.abs(e.y - s.y);
    const left = small ? s.x - w / 2 : Math.min(s.x, e.x), top = small ? s.y - hh / 2 : Math.min(s.y, e.y);
    const o = tool === 'rect' ? new fabric.Rect({ left, top, width: w, height: hh, rx: 6, ry: 6, ...DEFAULT_STYLE }) : new fabric.Ellipse({ left, top, rx: w / 2, ry: hh / 2, ...DEFAULT_STYLE });
    o.name = tool === 'rect' ? 'Rectangle' : 'Ellipse';
    drag = null;
    app.setTool('select');
    editor.add(o);
  } else if (tool === 'arrow') {
    const end = small ? { x: s.x + 160, y: s.y } : e;
    const absPts = toolOpts.curved || toolOpts.route === 'curved'
      ? [s, { x: (s.x + end.x) / 2 - (end.y - s.y) * 0.25, y: (s.y + end.y) / 2 + (end.x - s.x) * 0.25 }, end]
      : [s, end];
    const { curved, ...opts } = toolOpts;
    const cn = app.addConnector(absPts, { ...opts, select: false });
    const t0 = drag.target, t1 = small ? null : editor.findAttachTarget(e, cn);
    const { makeAttachment } = app._pathobjects;
    if (t0) cn.attachStart = makeAttachment(t0, s);
    if (t1 && t1 !== t0) cn.attachEnd = makeAttachment(t1, e);
    editor.updateAttachments();
    c.__attachHover = null;
    drag = null;
    c.requestRenderAll();
  } else if (tool === 'brush') {
    let pts = small ? [{ x: s.x - 150, y: s.y }, { x: s.x + 150, y: s.y }] : simplify(drag.pts, 8 / c.getZoom());
    if (pts.length < 2) pts = [s, e];
    const closed = !small && pts.length > 3 && Math.hypot(pts[0].x - pts[pts.length - 1].x, pts[0].y - pts[pts.length - 1].y) < 30 / c.getZoom();
    if (closed) pts.pop();
    app.addPolymer(pts, { kind: toolOpts.kind, closed, select: false });
    drag = null;
  }
  c.requestRenderAll();
};
c.on('path:created', (e) => {
  e.path.set({ fill: null, strokeLineCap: 'round', strokeLineJoin: 'round' });
  e.path.name = 'Drawing';
  e.path.uid = newUid();
});

// Ramer–Douglas–Peucker
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Array(pts.length).fill(false);
  keep[0] = keep[pts.length - 1] = true;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let md = 0, mi = -1;
    for (let i = a + 1; i < b; i++) {
      const A = pts[a], B = pts[b], P = pts[i];
      const l = Math.hypot(B.x - A.x, B.y - A.y) || 1;
      const d = Math.abs((B.x - A.x) * (A.y - P.y) - (A.x - P.x) * (B.y - A.y)) / l;
      if (d > md) { md = d; mi = i; }
    }
    if (md > tol) { keep[mi] = true; stack.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}

// Alt-click a point control removes it
c.on('mouse:down:before', (opt) => {
  const a = c.getActiveObject();
  if (!opt.e.altKey || !a || (a.type !== 'connector' && a.type !== 'polymer') || a.pts.length <= 2) return;
  const p = c.getPointer(opt.e, true);
  const key = a._findTargetCorner(c.getPointer(opt.e, true), true) || a.__corner;
  const m = /^p(\d+)$/.exec(key || '');
  if (!m) return;
  void p;
  const abs = a.getAbsPoints();
  abs.splice(+m[1], 1);
  a.setAbsPoints(abs);
  buildPointControls(a);
  c.requestRenderAll();
  editor._changed('modify');
});

// ---------------------------------------------------------------- credits
app.collectCredits = () => {
  const map = new Map();
  const visit = (o) => {
    if (o.meta && (o.meta.kind === 'icon' || o.meta.kind === 'phylopic' || (o.meta.kind === 'upload' && o.meta.credit))) {
      const key = o.meta.file || o.meta.url || o.meta.credit || o.meta.name;
      const e = map.get(key);
      if (e) e.count++;
      else {
        const cr = o.meta.kind === 'upload' ? { name: o.meta.name, source: o.meta.credit, license: '', attribution: true } : lib.credit(o.meta);
        if (cr) map.set(key, { ...cr, count: 1 });
      }
    }
    if (o._objects) o._objects.forEach(visit);
  };
  c.getObjects().forEach(visit);
  return [...map.values()].sort((a, b) => (b.attribution - a.attribution) || a.name.localeCompare(b.name));
};

app.creditText = () => {
  const cr = app.collectCredits();
  const need = cr.filter((x) => x.attribution);
  if (!cr.length) return '';
  const lines = need.map((x) => x.source && x.license ? `${x.name}${x.author ? ' by ' + x.author : ''} (${x.source}, ${x.license}${x.licenseUrl ? ' ' + x.licenseUrl : ''})` : `${x.name}: ${x.source}`);
  const free = cr.filter((x) => !x.attribution);
  let t = need.length ? 'Icons: ' + lines.join('; ') + '.' : '';
  if (free.length) t += (t ? ` Other icons (${free.length})` : 'Icons') + ` from ${[...new Set(free.map((x) => x.source))].join(', ')} (CC0 / public domain, no attribution required).`;
  return t + ' Figure made with BioSketcher.';
};

app.addCreditLine = () => {
  const t = app.creditText();
  if (!t) return;
  const { width, height } = editor.artboard;
  const tb = new fabric.Textbox(t, { left: 16, top: height - 40, width: width - 32, fontSize: Math.max(9, width / 150), fill: '#6b7785', fontFamily: 'Helvetica, Arial, sans-serif' });
  tb.name = 'Credits';
  editor.add(tb);
  tb.set('top', height - tb.height - 12);
  tb.setCoords();
  c.requestRenderAll();
};

app.replaceObject = (old, obj, fit = true) => {
  if (!c.contains(old)) throw new Error('The original object is no longer available.');
  change(app, () => {
    c.discardActiveObject();
    const center = old.getCenterPoint(), index = c.getObjects().indexOf(old);
    const scale = fit ? Math.min(old.getScaledWidth() / obj.getScaledWidth(), old.getScaledHeight() / obj.getScaledHeight()) : 1;
    obj.set({ uid: old.uid, edits: old.edits, panelId: old.panelId, angle: old.angle, opacity: old.opacity,
      scaleX: fit ? obj.scaleX * scale : old.scaleX, scaleY: fit ? obj.scaleY * scale : old.scaleY });
    c.remove(old);
    editor.add(obj, { at: center });
    obj.moveTo(index);
  });
};

// ---------------------------------------------------------------- uploads
app.addFile = async (file, at = null) => {
  const name = file.name || 'Pasted image';
  if (/^image\//.test(file.type) || /\.(svg|png|jpe?g)$/i.test(name)) {
    try {
      const obj = await readPlot(file, /svg/i.test(file.type + name) ? defaultIconSize() * 1.4 : Math.min(editor.artboard.width, editor.artboard.height) / 2);
      return editor.add(obj, { center: !at, at });
    } catch (e) { toast(e.message); return; }
  }
  if (/json/.test(file.type) || /\.json$/i.test(name)) {
    try { return await app.openProjectData(JSON.parse(await file.text()), name.replace(/\.json$/i, '')); }
    catch (e) { toast('Cannot open file. ' + e.message); return; }
  }
  toast('Unsupported file: ' + name);
};

app.addSVGText = async (text, name = 'SVG', at = null) => {
  try {
    const obj = await svgToObject(text, defaultIconSize() * 1.4);
    obj.meta = { kind: 'upload', name, source: 'upload', license: 'user' };
    obj.name = name;
    editor.add(obj, { center: !at, at });
    return obj;
  } catch (e) {
    toast('Could not read that SVG');
  }
};

// drag & drop on stage
const stage = $('#stage');
let dragDepth = 0;
stage.addEventListener('dragenter', (e) => { if (e.dataTransfer.types.includes('Files')) { dragDepth++; $('#dropOverlay').classList.add('show'); } });
stage.addEventListener('dragleave', () => { if (--dragDepth <= 0) { dragDepth = 0; $('#dropOverlay').classList.remove('show'); } });
stage.addEventListener('dragover', (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
stage.addEventListener('drop', async (e) => {
  e.preventDefault();
  dragDepth = 0;
  $('#dropOverlay').classList.remove('show');
  const at = editor.screenToScene(e.clientX, e.clientY);
  const iconFile = e.dataTransfer.getData('application/x-biosketcher-icon');
  const shape = e.dataTransfer.getData('application/x-biosketcher-shape');
  const tpl = e.dataTransfer.getData('application/x-biosketcher-phylopic');
  if (iconFile) { const ic = lib.byFile.get(iconFile); if (ic) app.insertIcon(ic, at); return; }
  if (shape && app.shapeMakers[shape]) { app.addShape(app.shapeMakers[shape](), shape, at); return; }
  if (tpl) { app.insertPhyloPic?.(JSON.parse(tpl), at); return; }
  for (const f of e.dataTransfer.files) await app.addFile(f, at);
});

// paste from the system clipboard (images / SVG text); falls back to internal clipboard
window.addEventListener('paste', async (e) => {
  if (editor._isTyping(e)) return;
  const items = [...(e.clipboardData?.items || [])];
  const img = items.find((i) => i.type.startsWith('image/'));
  if (img) { e.preventDefault(); await app.addFile(img.getAsFile()); return; }
  const text = e.clipboardData?.getData('text/plain') || '';
  if (/^\s*(<\?xml[^>]*>\s*)?<svg[\s>]/i.test(text)) { e.preventDefault(); await app.addSVGText(text, 'Pasted SVG'); return; }
  if (editor.clipboard) { e.preventDefault(); await editor.paste(); return; }
  if (text.trim() && text.length < 2000) { e.preventDefault(); app.addText(text.trim()); }
});
window.addEventListener('copy', (e) => { if (!editor._isTyping(e) && editor.selected().length) { e.preventDefault(); editor.copy(); } });
window.addEventListener('cut', async (e) => { if (!editor._isTyping(e) && editor.selected().length) { e.preventDefault(); await editor.copy(); editor.deleteSelected(); } });

// ---------------------------------------------------------------- projects & autosave
const titleIn = $('#docTitle');
app.title = () => titleIn.value.trim() || 'Untitled figure';
editor.getTitle = app.title;
editor.addEventListener('title', e => { titleIn.value = e.detail; });
const fileName = (ext) => app.title().replace(/[^\w\- ]+/g, '').replace(/\s+/g, '_') + '.' + ext;

app.openProjectData = async (data, title) => {
  if (data && !data.canvas && Array.isArray(data.objects) && data.objects.some(o => !o?.type)) {
    try { await app.buildFigure(data); } catch (e) { toast(e.message); }
    return;
  }
  if (!data || !(data.canvas || data.objects)) { toast('Invalid BioSketcher project'); return; }
  try {
    await editor.loadJSON({ ...data, title: data.title || title || 'Untitled figure' });
  } catch (e) { toast(e.message, 5000); return; }
  editor.zoomToFit();
  app.renderProps?.();
  toast('Opened ' + titleIn.value);
};

let saveTimer;
editor.addEventListener('changed', () => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => idbSet('autosave', { title: app.title(), data: editor.toJSON(), time: Date.now() }).catch(() => {}), 1200);
  if (!$('#panel-credits').classList.contains('hidden')) app.renderCredits?.();
});
titleIn.addEventListener('change', () => editor._changed('title'));

async function saveToBrowser() {
  const name = app.title();
  await idbSet('project:' + name, { title: name, data: editor.toJSON(), time: Date.now() });
  toast('Saved "' + name + '" in this browser');
}

async function projectsDialog() {
  const keys = (await idbKeys()).filter((k) => String(k).startsWith('project:'));
  const items = await Promise.all(keys.map(async (k) => ({ k, v: await idbGet(k) })));
  items.sort((a, b) => b.v.time - a.v.time);
  dialog((body, close) => {
    body.append(h('h2', {}, 'Projects saved in this browser'));
    body.append(h('p', { class: 'note', style: { color: '#53647a' } }, 'These live in your browser storage only. Use File → Save project to keep a portable .json copy.'));
    const save = h('button', { class: 'btn', type: 'button' }, `Save current as "${app.title()}"`);
    save.addEventListener('click', async () => { await saveToBrowser(); close(); });
    body.append(save);
    const tbl = h('table', { style: { marginTop: '12px' } });
    if (!items.length) tbl.append(h('tr', {}, h('td', {}, 'No saved projects yet.')));
    for (const { k, v } of items) {
      const open = h('button', { class: 'btn small', type: 'button' }, 'Open');
      open.addEventListener('click', async () => { close(); await app.openProjectData({ ...v.data, title: v.title }); });
      const del = h('button', { class: 'btn small danger', type: 'button' }, 'Delete');
      del.addEventListener('click', async () => { if (confirm('Delete "' + v.title + '"?')) { await idbDel(k); close(); projectsDialog(); } });
      tbl.append(h('tr', {}, h('td', {}, v.title), h('td', {}, new Date(v.time).toLocaleString()), h('td', { style: { textAlign: 'right' } }, open, ' ', del)));
    }
    body.append(tbl);
    body.append(h('div', { class: 'actions' }, h('button', { class: 'btn' }, 'Close')));
  });
}

function newDialog() {
  dialog((body, close) => {
    body.append(h('h2', {}, 'New figure'));
    body.append(h('p', { style: { color: '#53647a', marginTop: 0 } }, 'Your current figure stays in autosave until you change the new one. Save it first if you want to keep it.'));
    const grid = h('div', { class: 'preset-grid' });
    let pick = ARTBOARD_PRESETS[0];
    for (const p of ARTBOARD_PRESETS) {
      const b = h('button', { type: 'button', class: p === pick ? 'on' : '' }, p[0], h('br'), h('small', { style: { color: '#53647a' } }, `${p[1]}×${p[2]}`));
      b.addEventListener('click', () => { pick = p; $$('button', grid).forEach((x) => x.classList.remove('on')); b.classList.add('on'); });
      grid.append(b);
    }
    body.append(grid);
    const go = h('button', { class: 'primary', type: 'button' }, 'Create');
    go.addEventListener('click', async () => {
      close();
      await editor.loadJSON({ title: 'Untitled figure', artboard: { width: pick[1], height: pick[2], mm: pick[3], background: '#ffffff' }, canvas: { objects: [] } });
      titleIn.value = 'Untitled figure';
      editor.zoomToFit();
      app.renderProps();
    });
    body.append(h('div', { class: 'actions' }, h('button', { class: 'btn' }, 'Cancel'), go));
  });
}

function exportDialog() {
  dialog((body, close) => {
    body.append(h('h2', {}, 'Export'));
    const selected = h('input', { type: 'checkbox', disabled: !editor.selected().length });
    const mm = number(editor.artboard.mm || '', 1, 3000, 'any');
    mm.required = false;
    mm.placeholder = 'Use canvas size';
    const bounds = () => exportBounds(editor, fmt !== 'json' && selected.checked);
    const scaleFor = A => mm.value ? +mm.value * dpi / (25.4 * A.width) : dpi / 96;
    let fmt = 'png', dpi = 300, transparent = editor.artboard.background === 'transparent';
    const fmts = h('div', { class: 'preset-grid' });
    const info = h('div', { class: 'note', style: { color: '#53647a', margin: '6px 0' } });
    const dpiRow = h('div', { class: 'row' });
    const update = () => {
      const A = bounds();
      const scale = scaleFor(A);
      selected.disabled = fmt === 'json' || !editor.selected().length;
      mm.disabled = fmt === 'json';
      dpiRow.style.display = fmt === 'png' || fmt === 'jpeg' ? '' : 'none';
      info.textContent = {
        png: `${Math.round(A.width * scale)} × ${Math.round(A.height * scale)} px PNG. Best for slides and documents.`,
        jpeg: `${Math.round(A.width * scale)} × ${Math.round(A.height * scale)} px JPG with a white background.`,
        svg: 'Vector SVG. Edit further in Inkscape, Illustrator or Affinity; ideal for journals.',
        pdf: 'Vector PDF, sized to the canvas. Text stays as text.',
        json: 'BioSketcher project file. Open it again later to keep editing.',
      }[fmt];
    };
    for (const [k, l] of [['png', 'PNG'], ['jpeg', 'JPG'], ['svg', 'SVG'], ['pdf', 'PDF'], ['json', 'Project (.json)']]) {
      const b = h('button', { type: 'button', class: k === fmt ? 'on' : '' }, l);
      b.addEventListener('click', () => { fmt = k; $$('button', fmts).forEach((x) => x.classList.remove('on')); b.classList.add('on'); update(); });
      fmts.append(b);
    }
    selected.onchange = mm.oninput = update;
    body.append(fmts, h('label', {}, selected, ' Selection only'), field('Print width (mm, optional)', mm));
    const ds = h('select', { id: 'export-resolution' });
    for (const d of [72, 96, 150, 300, 600]) ds.append(h('option', { value: d, selected: d === dpi }, `${d} dpi`));
    ds.addEventListener('change', () => { dpi = +ds.value; update(); });
    dpiRow.append(h('label', { for: 'export-resolution' }, 'Resolution'), ds);
    body.append(dpiRow);
    const tb = h('input', { type: 'checkbox', checked: transparent });
    tb.addEventListener('change', () => (transparent = tb.checked));
    body.append(h('div', { class: 'row' }, h('label', {}, 'Background'), h('label', { style: { width: 'auto', display: 'flex', gap: '6px', alignItems: 'center' } }, tb, 'Transparent (PNG / SVG)')));
    const error = h('div', { class: 'error', role: 'alert' });
    body.append(info, h('button', { type: 'button', class: 'btn', onclick: () => { close(); preflight(app, +mm.value); } }, 'Check full figure…'), error);
    body.append(h('button', { type: 'button', class: 'btn', onclick: () => { close(); teach(app); } }, 'PowerPoint, HTML or animated SVG…'));
    const cr = app.collectCredits().filter((x) => x.attribution);
    if (cr.length) body.append(h('div', { class: 'lic-box' }, `This figure uses ${cr.length} item${cr.length > 1 ? 's' : ''} that need credit. Copy the attribution text from the Credits tab into your figure legend.`));
    update();
    const go = h('button', { class: 'primary', type: 'button' }, 'Download');
    go.addEventListener('click', async () => {
      if (!body.reportValidity()) return;
      const options = { selection: selected.checked, mm: +mm.value };
      go.disabled = true;
      go.textContent = 'Working…';
      try {
        if (fmt === 'png' || fmt === 'jpeg') download(fileName(fmt === 'png' ? 'png' : 'jpg'), toPNG(editor, { ...options, scale: scaleFor(bounds()), transparent, format: fmt }));
        else if (fmt === 'svg') download(fileName('svg'), new Blob([toSVG(editor, { ...options, transparent })], { type: 'image/svg+xml' }));
        else if (fmt === 'pdf') download(fileName('pdf'), await toPDF(editor, options));
        else download(fileName('json'), projectBlob(editor, app.title()));
        close();
      } catch (e) {
        error.textContent = 'Export failed. ' + e.message;
        go.disabled = false;
        go.textContent = 'Download';
      }
    });
    body.append(h('div', { class: 'actions' }, h('button', { class: 'btn' }, 'Cancel'), go));
  });
}

function shortcutsDialog() {
  const rows = [['F6 / Shift F6', 'Cycle editor areas'], ['Page Up / Down', 'Select layers on focused canvas'], ['Enter / F2', 'Edit selected text / rename focused layer'], ['Ctrl/⌘ + K', 'Find a command'], ['V / H', 'Select / pan tool'], ['A', 'Arrow tool'], ['T', 'Text tool'], ['R / E', 'Rectangle / ellipse'], ['P', 'Freehand pen'], ['Space + drag', 'Pan'], ['Ctrl/⌘ + scroll', 'Zoom'], ['Shift + 1', 'Zoom to fit'], ['Ctrl/⌘ + 0', 'Actual size'], ['Ctrl/⌘ + Z / Shift+Z', 'Undo / redo'], ['Ctrl/⌘ + C / X / V', 'Copy / cut / paste'], ['Ctrl/⌘ + D', 'Duplicate'], ['Ctrl/⌘ + G / Shift+G', 'Group / ungroup'], ['Ctrl/⌘ + A', 'Select all'], ['Delete', 'Delete selection'], ['Arrow keys', 'Nudge (Shift = 10 px)'], ['] / [', 'Forward / backward'], ['Ctrl/⌘ + ] / [', 'Front / back'], ['Ctrl/⌘ + S', 'Save project file'], ['Ctrl/⌘ + E', 'Export'], ['Shift while rotating', 'Snap to 15°'], ['Shift while dragging a point', 'Snap to 45°'], ['Double-click arrow / brush', 'Add a point'], ['Alt + click point', 'Remove a point'], ['Esc', 'Deselect / back to select tool']];
  dialog((body) => {
    body.append(h('h2', {}, 'Keyboard shortcuts'));
    const t = h('table');
    rows.forEach(([k, v]) => t.append(h('tr', {}, h('td', {}, h('b', {}, k)), h('td', {}, v))));
    body.append(t, h('div', { class: 'actions' }, h('button', { class: 'btn' }, 'Close')));
  });
}

function aboutDialog() {
  dialog((body) => {
    body.append(h('h2', {}, 'About BioSketcher'));
    body.append(h('p', {}, 'A free, open-source editor for scientific illustrations that runs entirely in your browser. Nothing is uploaded anywhere: projects stay on your computer.'));
    body.append(h('h3', { style: { fontSize: '13px' } }, 'Icon sources'));
    const t = h('table');
    const counts = {};
    lib.icons.forEach((i) => (counts[i.source] = (counts[i.source] || 0) + 1));
    for (const [k, s] of Object.entries(lib.sources)) {
      if (!counts[k]) continue;
      const lic = [...new Set(lib.icons.filter((i) => i.source === k).map((i) => lib.licenses[i.license]?.name))].join(', ');
      t.append(h('tr', {}, h('td', {}, h('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.name)), h('td', {}, counts[k].toLocaleString()), h('td', {}, lic)));
    }
    body.append(t);
    body.append(h('p', { style: { color: '#53647a', fontSize: '12px' } }, 'Each icon keeps its own license, shown on hover and in the Credits tab. The editor code is MIT licensed and built on Fabric.js (MIT), jsPDF (MIT) and svg2pdf.js (MIT).'));
    body.append(h('div', { class: 'actions' }, h('button', { class: 'btn' }, 'Close')));
  });
}

// ---------------------------------------------------------------- commands
const cmds = {
  ...quickCommands(app),
  welcome,
  science: () => scientific(app),
  teach: () => teach(app),
  accessibility: () => accessibility(app),
  report: () => report(app),
  csv: () => csv(app),
  code: () => app.codeDialog(),
  preflight: () => preflight(app),
  styles: () => styles(app),
  panels: () => panels(app),
  replacePlot: () => replacePlot(app),
  offline: () => offline(app),
  new: newDialog,
  open: async () => { const f = await pickFile('.json,application/json'); if (f) await app.addFile(f); },
  save: () => { editor.flushHistory(); download(fileName('json'), projectBlob(editor, app.title())); saveToBrowser(); },
  projects: projectsDialog,
  import: async () => { const fs = await pickFile('image/*,.svg', true); for (const f of fs || []) await app.addFile(f); },
  export: exportDialog,
  undo: () => editor.undo(), redo: () => editor.redo(),
  cut: async () => { await editor.copy(); editor.deleteSelected(); },
  copy: () => editor.copy(), paste: () => editor.paste(), duplicate: () => editor.duplicate(), delete: () => editor.deleteSelected(),
  selectAll: () => { const objs = c.getObjects().filter((o) => o.selectable && o.visible); if (!objs.length) return; c.discardActiveObject(); c.setActiveObject(objs.length === 1 ? objs[0] : new fabric.ActiveSelection(objs, { canvas: c })); c.requestRenderAll(); },
  group: () => editor.group(), ungroup: () => editor.ungroup(),
  zoomFit: () => editor.zoomToFit(), zoom100: () => editor.setZoom(1),
  zoomIn: () => editor.setZoom(c.getZoom() * 1.25), zoomOut: () => editor.setZoom(c.getZoom() / 1.25),
  shortcuts: shortcutsDialog, about: aboutDialog,
};
app.cmd = (n) => cmds[n] && cmds[n]();
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-cmd]');
  if (b) { $$('.menu').forEach((m) => m.classList.remove('open')); app.cmd(b.dataset.cmd); }
});
$$('.menu > button').forEach((b) => b.addEventListener('click', (e) => {
  e.stopPropagation();
  const m = b.parentElement, open = m.classList.contains('open');
  $$('.menu').forEach((x) => x.classList.remove('open'));
  if (!open) m.classList.add('open');
}));
$$('.menu').forEach((m) => m.addEventListener('mouseenter', () => { if ($$('.menu.open').length && !m.classList.contains('open')) { $$('.menu').forEach((x) => x.classList.remove('open')); m.classList.add('open'); } }));
document.addEventListener('click', (e) => { if (!e.target.closest('.menu')) $$('.menu').forEach((m) => m.classList.remove('open')); });
$$('.tool').forEach((b) => b.addEventListener('click', () => app.setTool(b.dataset.tool, b.dataset.tool === 'arrow' ? { route: 'straight', headEnd: 'arrow' } : {})));
$('#optGrid').addEventListener('change', (e) => { editor.grid.show = e.target.checked; c.requestRenderAll(); });
$('#optSnap').addEventListener('change', (e) => { editor.grid.snap = e.target.checked; });
$('#optGuides').addEventListener('change', (e) => { editor.smartGuides = e.target.checked; });
editor.addEventListener('zoom', () => ($('#zoomLabel').textContent = Math.round(c.getZoom() * 100) + '%'));

// tabs
$$('.tab').forEach((t) => t.addEventListener('click', () => {
  $$('.tab').forEach((x) => x.classList.toggle('active', x === t));
  $$('.sidebar.left .panel').forEach((p) => p.classList.toggle('hidden', p.id !== 'panel-' + t.dataset.tab));
  if (t.dataset.tab === 'credits') app.renderCredits?.();
}));

// keyboard
window.addEventListener('keydown', (e) => {
  if (editor._isTyping(e)) {
    if (e.key === 'Escape') { const a = c.getActiveObject(); if (a?.isEditing) { a.exitEditing(); c.requestRenderAll(); } }
    return;
  }
  if ($('#dialog').open) return;
  const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  const run = (fn) => { e.preventDefault(); fn(); };
  if (mod && k === 'k') return run(cmds.commands);
  if (mod && k === 'z') return run(() => (e.shiftKey ? editor.redo() : editor.undo()));
  if (mod && k === 'y') return run(() => editor.redo());
  if (mod && k === 'd') return run(() => editor.duplicate());
  if (mod && k === 'g') return run(() => (e.shiftKey ? editor.ungroup() : editor.group()));
  if (mod && k === 'a') return run(cmds.selectAll);
  if (mod && k === 's') return run(cmds.save);
  if (mod && k === 'e') return run(exportDialog);
  if (mod && k === '0') return run(() => editor.setZoom(1));
  if (mod && (k === '=' || k === '+')) return run(cmds.zoomIn);
  if (mod && k === '-') return run(cmds.zoomOut);
  if (mod && k === ']') return run(() => editor.order('front'));
  if (mod && k === '[') return run(() => editor.order('back'));
  if (mod) return;
  if (e.key === 'Delete' || e.key === 'Backspace') return run(() => editor.deleteSelected());
  if (e.key === 'Escape') return run(() => { drag = null; if (tool !== 'select') app.setTool('select'); else { c.discardActiveObject(); c.requestRenderAll(); } });
  if (e.key === '!' || (e.shiftKey && e.code === 'Digit1')) return run(() => editor.zoomToFit());
  const step = e.shiftKey ? 10 : 1;
  if (e.key === 'ArrowLeft') return run(() => editor.nudge(-step, 0));
  if (e.key === 'ArrowRight') return run(() => editor.nudge(step, 0));
  if (e.key === 'ArrowUp') return run(() => editor.nudge(0, -step));
  if (e.key === 'ArrowDown') return run(() => editor.nudge(0, step));
  if (e.key === ']') return run(() => editor.order('forward'));
  if (e.key === '[') return run(() => editor.order('backward'));
  const tools = { v: 'select', h: 'pan', a: 'arrow', t: 'text', r: 'rect', e: 'ellipse', p: 'pen' };
  if (tools[k]) return run(() => app.setTool(tools[k], k === 'a' ? { route: 'straight', headEnd: 'arrow' } : {}));
  if (k === '/') return run(() => { $('[data-tab=icons]').click(); $('#iconSearch').focus(); });
});

// right-click context menu
c.on('mouse:down', (opt) => {
  $('.ctxmenu')?.remove();
  if (opt.button !== 3) return;
  const t = opt.target;
  if (t && !editor.selected().includes(t)) c.setActiveObject(t);
  const sel = editor.selected();
  const items = sel.length ? [
    ['Copy', cmds.copy], ['Paste', cmds.paste], ['Duplicate', cmds.duplicate], ['-'],
    ['Bring to front', () => editor.order('front')], ['Send to back', () => editor.order('back')], ['-'],
    sel.length > 1 ? ['Group', cmds.group] : sel[0].type === 'group' ? ['Ungroup', cmds.ungroup] : null,
    ['Lock', () => { sel.forEach((o) => editor.setLocked(o, true)); app.renderLayers(); }], ['-'], ['Delete', cmds.delete],
  ] : [['Paste', cmds.paste], ['Select all', cmds.selectAll], ['Zoom to fit', cmds.zoomFit]];
  const m = h('div', { class: 'ctxmenu', style: { left: opt.e.clientX + 'px', top: opt.e.clientY + 'px' } });
  for (const it of items.filter(Boolean)) {
    if (it[0] === '-') { m.append(h('hr')); continue; }
    const b = h('button', {}, it[0]);
    b.addEventListener('click', () => { m.remove(); it[1](); });
    m.append(b);
  }
  document.body.append(m);
  setTimeout(() => document.addEventListener('mousedown', function off(ev) { if (!m.contains(ev.target)) { m.remove(); document.removeEventListener('mousedown', off); } }), 0);
});

// ---------------------------------------------------------------- boot
(async () => {
  app._pathobjects = await import('./pathobjects.js');
  initProps(app);
  initLayers(app);
  initShapesPanel(app);
  initLinesPanel(app);
  initTextPanel(app);
  initUploadsPanel(app);
  initCreditsPanel(app);
  initPhyloPicPanel(app);
  try {
    await lib.ready;
  } catch (e) {
    toast('Could not load the icon library. Serve this folder over http (see README).', 8000);
    console.error(e);
    return;
  }
  initIconsPanel(app);
  navigation(app);
  initCode(app);
  initTemplatesPanel(app);
  const params = new URLSearchParams(location.search);
  const saved = await idbGet('autosave').catch(() => null);
  if (saved && saved.data && saved.data.canvas && saved.data.canvas.objects?.length) {
    titleIn.value = saved.title || 'Untitled figure';
    try { await editor.loadJSON(saved.data); }
    catch (e) { editor.snapshot(); toast('Autosave unavailable. ' + e.message, 5000); }
    editor.zoomToFit();
  } else {
    editor.snapshot();
  }
  // A gallery link should leave the previous autosave within undo reach.
  if (params.get('template')) await app.loadTemplate(params.get('template'));
  app.renderProps();
  app.renderLayers();
  $('#zoomLabel').textContent = Math.round(c.getZoom() * 100) + '%';
  window.__ready = true;
})();
