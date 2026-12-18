/* global fabric */
import { h, $, ICONS } from './dom.js';
import { palette, setColor, resetColors, colorize, tint, monochrome, rememberColors, leaves } from './library.js';
import { POLYMER_KINDS, buildPointControls } from './pathobjects.js';
import { FONTS } from './panels.js';

const PRESET_COLORS = ['#1e2b3a', '#6b7785', '#ffffff', '#e0726b', '#f29b9b', '#f7b977', '#f2c14e', '#7cc27a', '#9fd3c7', '#4f86c6', '#8cc0e8', '#9b7fd1', '#c7b3e6', '#e9a6c8', '#b5563e'];

export const ARTBOARD_PRESETS = [
  ['Slide 16:9', 1920, 1080],
  ['Slide 4:3', 1600, 1200],
  ['Square', 1200, 1200],
  ['Journal 1-col (89 mm)', 1051, 788, 89],
  ['Journal 1.5-col (120 mm)', 1417, 1063, 120],
  ['Journal 2-col (183 mm)', 2161, 1300, 183],
  ['Graphical abstract', 1200, 1200],
  ['Letter portrait', 1275, 1650],
  ['A4 portrait', 1240, 1754],
  ['Poster 36×48 in (¼ scale)', 2700, 3600],
  ['Social post', 1600, 900],
  ['Banner 3:1', 1800, 600],
];

function colorInput(value, onInput, { allowNone = false } = {}) {
  const isNone = !value || value === 'transparent' || value === 'none';
  const wrap = h('span', { class: 'color' + (isNone ? ' none' : ''), title: allowNone ? 'Click to pick. Right-click for none.' : 'Click to pick' });
  let hex = '#000000';
  try { if (!isNone) hex = '#' + new fabric.Color(value).toHex().toLowerCase(); } catch (e) { /* gradient */ }
  wrap.style.background = isNone ? '' : hex;
  const inp = h('input', { type: 'color', value: hex, 'aria-label': 'Color ' + hex });
  inp.addEventListener('input', () => { wrap.classList.remove('none'); wrap.style.background = inp.value; onInput(inp.value, false); });
  inp.addEventListener('change', () => onInput(inp.value, true));
  if (allowNone) wrap.addEventListener('contextmenu', (e) => { e.preventDefault(); wrap.classList.add('none'); wrap.style.background = ''; onInput(null, true); });
  wrap.appendChild(inp);
  return wrap;
}

function presets(onPick) {
  const d = h('div', { class: 'presets' });
  for (const c of PRESET_COLORS) {
    const b = h('button', { style: { background: c }, title: c });
    b.addEventListener('click', () => onPick(c));
    d.appendChild(b);
  }
  return d;
}

function row(label, ...kids) {
  const r = h('div', { class: 'row' }, h('label', {}, label), ...kids);
  for (const input of r.querySelectorAll('input,select')) if (!input.closest('label')) input.setAttribute('aria-label', label);
  return r;
}

function num(value, onChange, { step = 1, min, max } = {}) {
  const i = h('input', { type: 'number', value: Math.round(value * 100) / 100, step, min, max });
  i.addEventListener('change', () => onChange(parseFloat(i.value)));
  return i;
}

function range(value, min, max, step, onInput, fmt = (v) => v) {
  const val = h('span', { class: 'val' }, fmt(value));
  const r = h('input', { type: 'range', min, max, step, value });
  r.addEventListener('input', () => { val.textContent = fmt(+r.value); onInput(+r.value, false); });
  r.addEventListener('change', () => onInput(+r.value, true));
  return [r, val];
}

function seg(options, value, onPick) {
  const s = h('div', { class: 'seg' });
  for (const [v, label] of options) {
    const b = h('button', { class: v === value ? 'on' : '', html: label, title: typeof label === 'string' && label.startsWith('<') ? v : '' });
    b.addEventListener('click', () => { [...s.children].forEach((c) => c.classList.remove('on')); b.classList.add('on'); onPick(v); });
    s.appendChild(b);
  }
  return s;
}

function select(options, value, onChange) {
  const s = h('select', {});
  for (const o of options) {
    const [v, l] = Array.isArray(o) ? o : [o, o];
    s.appendChild(h('option', { value: v, selected: v === value }, l));
  }
  s.addEventListener('change', () => onChange(s.value));
  return s;
}

function ib(icon, title, fn, on = false) {
  const b = h('button', { class: 'ib' + (on ? ' on' : ''), title, html: ICONS[icon] || icon });
  b.addEventListener('click', fn);
  return b;
}

export function initProps(app) {
  const { editor, lib } = app;
  const c = editor.canvas;
  const root = $('#props');
  const commit = () => { c.requestRenderAll(); editor._changed('props'); };
  const live = () => c.requestRenderAll();

  function render() {
    root.innerHTML = '';
    const objs = editor.selected();
    if (!objs.length) return renderArtboard();
    if (objs.length > 1) return renderMulti(objs);
    renderSingle(objs[0]);
  }

  // ----- nothing selected: artboard -----
  function renderArtboard() {
    const A = editor.artboard;
    root.append(h('h4', {}, 'Canvas'));
    root.append(row('Size', select([['', 'Choose preset…'], ...ARTBOARD_PRESETS.map((p) => [p.join('|'), `${p[0]}`])], '', (v) => {
      if (!v) return;
      const [, w, hh, mm] = v.split('|');
      A.mm = mm ? +mm : undefined;
      editor.setArtboard({ width: +w, height: +hh });
      editor.zoomToFit();
      render();
    })));
    root.append(h('div', { class: 'pair' },
      h('label', {}, 'W', num(A.width, (v) => { editor.setArtboard({ width: v }); editor.zoomToFit(); })),
      h('label', {}, 'H', num(A.height, (v) => { editor.setArtboard({ height: v }); editor.zoomToFit(); }))));
    root.append(h('div', { class: 'sub' }, `${(A.width / 300 * 25.4).toFixed(0)} × ${(A.height / 300 * 25.4).toFixed(0)} mm at 300 dpi`));
    const tr = A.background === 'transparent';
    root.append(row('Background', colorInput(tr ? '#ffffff' : A.background, (v) => editor.setArtboard({ background: v })),
      h('label', { style: { width: 'auto', display: 'flex', gap: '4px', alignItems: 'center', fontSize: '12px' } },
        (() => { const cb = h('input', { type: 'checkbox', checked: tr }); cb.addEventListener('change', () => { editor.setArtboard({ background: cb.checked ? 'transparent' : '#ffffff' }); render(); }); return cb; })(), 'Transparent')));
    root.append(h('h4', {}, 'Figure tools'), h('div', { class: 'btnrow' },
      h('button', { class: 'btn small', 'data-cmd': 'panels' }, 'Assemble panels'),
      h('button', { class: 'btn small', 'data-cmd': 'styles' }, 'Global styles'),
      h('button', { class: 'btn small', 'data-cmd': 'preflight' }, 'Preflight'),
      h('button', { class: 'btn small', 'data-cmd': 'commands' }, 'All commands')));
    root.append(h('button', { class: 'btn small', 'data-cmd': 'welcome' }, 'Getting started…'));
    root.append(h('div', { class: 'empty', html: `<ul>
      <li>Search the <b>Icons</b> tab and click or drag an icon onto the canvas.</li>
      <li>Select an icon to <b>recolor</b> it: change each color, or tint the whole icon.</li>
      <li>Use <b>Lines</b> for arrows that stick to objects, and brushes for membranes and DNA.</li>
      <li>Start from a <b>Template</b> if you prefer.</li>
      <li>Credits for every icon collect in the <b>Credits</b> tab.</li>
      <li>Hold <b>Space</b> and drag to pan, <b>Ctrl/⌘ + scroll</b> to zoom.</li></ul>` }));
  }

  // ----- multi-selection -----
  function renderMulti(objs) {
    root.append(h('div', { class: 'title' }, `${objs.length} objects`));
    root.append(h('div', { class: 'btnrow' }, h('button', { class: 'btn small', 'data-cmd': 'panels' }, 'Assemble panels'),
      h('button', { class: 'btn small', 'data-cmd': 'components' }, 'Save selection')));
    root.append(h('h4', {}, 'Align'));
    root.append(h('div', { class: 'btnrow' },
      ib('alignL', 'Align left', () => editor.align('left')), ib('alignC', 'Align centers', () => editor.align('hcenter')), ib('alignR', 'Align right', () => editor.align('right')),
      ib('alignT', 'Align top', () => editor.align('top')), ib('alignM', 'Align middles', () => editor.align('vcenter')), ib('alignB', 'Align bottom', () => editor.align('bottom')),
      ib('distH', 'Distribute horizontally', () => editor.align('distH')), ib('distV', 'Distribute vertically', () => editor.align('distV'))));
    root.append(h('h4', {}, 'Arrange'));
    root.append(h('div', { class: 'btnrow' },
      ib('group', 'Group (Ctrl+G)', () => editor.group()),
      ib('front', 'Bring to front', () => editor.order('front')), ib('forward', 'Bring forward', () => editor.order('forward')),
      ib('backward', 'Send backward', () => editor.order('backward')), ib('back', 'Send to back', () => editor.order('back')),
      ib('dup', 'Duplicate', () => editor.duplicate()), ib('trash', 'Delete', () => editor.deleteSelected())));
    const a = c.getActiveObject();
    root.append(h('h4', {}, 'Appearance'));
    root.append(row('Opacity', ...range(Math.round((objs[0].opacity ?? 1) * 100), 0, 100, 1, (v, fin) => { objs.forEach((o) => o.set('opacity', v / 100)); fin ? commit() : live(); }, (v) => v + '%')));
    root.append(row('Size', ...range(100, 10, 300, 1, (v, fin) => { const k = v / 100 / (a.__k || 1); a.__k = v / 100; a.scaleX *= k; a.scaleY *= k; a.setCoords(); fin ? commit() : live(); }, (v) => v + '%')));
    root.append(h('h4', {}, 'Color all'));
    root.append(presets((col) => { objs.forEach((o) => recolorAny(o, col)); commit(); }));
  }

  function recolorAny(o, col) {
    if (o._objects) { rememberColors(o); colorize(o, col); }
    else if (o.type === 'connector' || o.type === 'line') o.set('stroke', col);
    else if (o.type === 'textbox' || o.type === 'i-text' || o.type === 'text') o.set('fill', col);
    else if (o.type === 'polymer') o.set('colors', [col, (o.colors || [])[1] || col, (o.colors || [])[2] || col]);
    else o.set('fill', col);
  }

  // ----- single object -----
  function renderSingle(o) {
    const meta = o.meta || {};
    const nameIn = h('input', { type: 'text', 'aria-label': 'Layer name', value: o.name || defaultName(o), style: { fontWeight: 600, border: '1px solid transparent', padding: '3px 4px', width: '100%', borderRadius: '5px' } });
    nameIn.addEventListener('change', () => { o.name = nameIn.value; commit(); app.renderLayers(); });
    root.append(nameIn);
    root.append(h('div', { class: 'sub' }, typeLabel(o)));

    if (o.lettering) root.append(h('button', { class: 'btn', 'data-cmd': o.lettering.math ? 'equation' : 'curve' }, o.lettering.math ? 'Edit equation' : 'Edit curved text'));
    if (meta.kind === 'upload') root.append(h('button', { class: 'btn', 'data-cmd': 'replacePlot' }, 'Replace plot…'));
    if (o.type === 'connector') connectorProps(o);
    else if (o.type === 'polymer') polymerProps(o);
    else if (o.type === 'textbox' || o.type === 'i-text') textProps(o);
    else if (o.type === 'image') imageProps(o);
    else if (o._objects) iconProps(o);
    else shapeProps(o);

    transformProps(o);
    arrangeProps(o);
    if (meta.kind === 'icon' || meta.source) licenseBox(o);
  }

  function defaultName(o) {
    return { textbox: 'Text', connector: 'Arrow', polymer: POLYMER_KINDS[o.kind]?.label || 'Brush', image: 'Image', group: 'Group', rect: 'Rectangle', circle: 'Circle', ellipse: 'Ellipse', triangle: 'Triangle', polygon: 'Polygon', path: 'Path', line: 'Line' }[o.type] || o.type;
  }
  function typeLabel(o) {
    if (o.meta?.kind === 'icon') return `Icon · ${lib.sources[o.meta.source]?.name || o.meta.source}`;
    if (o.meta?.kind === 'upload') return 'Uploaded image';
    if (o.meta?.kind === 'phylopic') return 'PhyloPic silhouette';
    return defaultName(o);
  }

  function iconProps(o) {
    rememberColors(o);
    const pal = palette(o);
    root.append(h('h4', {}, `Colors (${pal.length})`));
    const sw = h('div', { class: 'swatches' });
    pal.slice(0, 40).forEach((e) => sw.appendChild(colorInput(e.current, (v, fin) => { setColor(o, e.orig, v); fin ? commit() : live(); })));
    root.append(sw);
    if (pal.length > 40) root.append(h('div', { class: 'sub' }, `Showing 40 of ${pal.length} colors. Use tint for the rest.`));
    root.append(h('div', { class: 'sub' }, 'Colorize the whole icon:'));
    root.append(presets((col) => { colorize(o, col); commit(); render(); }));
    let hueBase = 0;
    root.append(row('Tint', ...range(0, -180, 180, 1, (v, fin) => { tint(o, v); hueBase = v; fin ? (commit(), render()) : live(); }, (v) => v + '°')));
    const btns = h('div', { class: 'btnrow' });
    const reset = h('button', { class: 'btn small' }, 'Reset colors');
    reset.addEventListener('click', () => { resetColors(o); commit(); render(); });
    const mono = h('button', { class: 'btn small' }, 'Monochrome');
    mono.addEventListener('click', () => { monochrome(o, '#33475b'); commit(); render(); });
    const gray = h('button', { class: 'btn small' }, 'Grayscale');
    gray.addEventListener('click', () => { tint(o, 0, 0); commit(); render(); });
    btns.append(reset, mono, gray);
    if (o.type === 'group') {
      const ug = h('button', { class: 'btn small' }, 'Ungroup');
      ug.title = 'Split the icon into its parts so you can edit or delete pieces';
      ug.addEventListener('click', () => editor.ungroup());
      btns.append(ug);
    }
    root.append(btns);
    // outline width for icons that have strokes
    const stroked = leaves(o).filter((l) => l.stroke && l.strokeWidth);
    if (stroked.length) {
      const base = stroked[0].__sw0 || stroked[0].strokeWidth;
      stroked.forEach((l) => (l.__sw0 = l.__sw0 || l.strokeWidth));
      root.append(row('Outline', ...range(100, 0, 300, 5, (v, fin) => { stroked.forEach((l) => l.set('strokeWidth', l.__sw0 * v / 100)); o.dirty = true; fin ? commit() : live(); }, (v) => v + '%')));
      void base;
    }
    shadowRow(o);
  }

  function fillRow(o, key = 'fill', label = 'Fill') {
    const val = o[key];
    const isGrad = val && typeof val === 'object';
    root.append(row(label, colorInput(isGrad ? val.colorStops?.[0]?.color : val, (v, fin) => { o.set(key, v || ''); fin ? commit() : live(); }, { allowNone: true }),
      key === 'fill' && o.type !== 'line' ? gradientToggle(o) : h('span')));
    root.append(presets((col) => { o.set(key, col); commit(); render(); }));
  }

  function gradientToggle(o) {
    const b = h('button', { class: 'btn small', title: 'Toggle a two-color gradient fill' }, o.fill && typeof o.fill === 'object' ? 'Solid' : 'Gradient');
    b.addEventListener('click', () => {
      if (o.fill && typeof o.fill === 'object') o.set('fill', o.fill.colorStops[0].color);
      else {
        const base = typeof o.fill === 'string' && o.fill ? o.fill : '#8cc0e8';
        o.set('fill', new fabric.Gradient({ type: 'linear', gradientUnits: 'percentage', coords: { x1: 0, y1: 0, x2: 0, y2: 1 }, colorStops: [{ offset: 0, color: '#ffffff' }, { offset: 1, color: base }] }));
      }
      commit();
      render();
    });
    return b;
  }

  function strokeRows(o) {
    root.append(row('Stroke', colorInput(o.stroke, (v, fin) => { o.set('stroke', v || null); fin ? commit() : live(); }, { allowNone: true }),
      num(o.strokeWidth || 0, (v) => { o.set('strokeWidth', v); commit(); }, { step: 0.5, min: 0 })));
    const d = o.strokeDashArray;
    const cur = !d ? 'solid' : d[0] < 2 ? 'dotted' : 'dashed';
    root.append(row('Style', seg([['solid', 'Solid'], ['dashed', 'Dashed'], ['dotted', 'Dotted']], cur, (v) => {
      const w = o.strokeWidth || 2;
      o.set({ strokeDashArray: v === 'solid' ? null : v === 'dashed' ? [w * 3, w * 2] : [0.1, w * 2], strokeLineCap: v === 'dotted' ? 'round' : 'butt' });
      commit();
    })));
  }

  function shapeProps(o) {
    root.append(h('h4', {}, 'Style'));
    if (o.type !== 'line') fillRow(o);
    strokeRows(o);
    if (o.type === 'rect') root.append(row('Corners', ...range(o.rx || 0, 0, Math.min(o.width, o.height) / 2, 1, (v, fin) => { o.set({ rx: v, ry: v }); fin ? commit() : live(); })));
    shadowRow(o);
  }

  function shadowRow(o) {
    const on = !!o.shadow;
    root.append(row('Shadow', seg([['off', 'Off'], ['soft', 'Soft'], ['hard', 'Hard'], ['glow', 'Glow']], on ? o.shadow.__kind || 'soft' : 'off', (v) => {
      const s = v === 'off' ? null : new fabric.Shadow(v === 'soft' ? { color: 'rgba(20,35,60,0.25)', blur: 14, offsetX: 0, offsetY: 5 } : v === 'hard' ? { color: 'rgba(20,35,60,0.35)', blur: 0, offsetX: 4, offsetY: 4 } : { color: 'rgba(255,214,90,0.9)', blur: 22, offsetX: 0, offsetY: 0 });
      if (s) s.__kind = v;
      o.set('shadow', s);
      commit();
    })));
  }

  function textProps(o) {
    root.append(h('h4', {}, 'Text'));
    root.append(row('Font', select(FONTS.map((f) => [f, f.split(',')[0]]), o.fontFamily, (v) => { o.set('fontFamily', v); commit(); })));
    root.append(row('Size', num(o.fontSize, (v) => { o.set('fontSize', v); commit(); }, { min: 4 }), colorInput(o.fill, (v, fin) => { applyText(o, 'fill', v); fin ? commit() : live(); })));
    root.append(presets((col) => { applyText(o, 'fill', col); commit(); }));
    root.append(h('div', { class: 'btnrow' },
      ib('bold', 'Bold', () => { toggleStyle(o, 'fontWeight', 'bold', 'normal'); commit(); render(); }, o.fontWeight === 'bold'),
      ib('italic', 'Italic', () => { toggleStyle(o, 'fontStyle', 'italic', 'normal'); commit(); render(); }, o.fontStyle === 'italic'),
      ib('underline', 'Underline', () => { toggleStyle(o, 'underline', true, false); commit(); render(); }, o.underline),
      ib('sup', 'Superscript (select text first)', () => { scriptStyle(o, 'sup'); commit(); }),
      ib('sub', 'Subscript (select text first)', () => { scriptStyle(o, 'sub'); commit(); }),
      ib('tl', 'Align left', () => { o.set('textAlign', 'left'); commit(); }, o.textAlign === 'left'),
      ib('tc', 'Align center', () => { o.set('textAlign', 'center'); commit(); }, o.textAlign === 'center'),
      ib('tr', 'Align right', () => { o.set('textAlign', 'right'); commit(); }, o.textAlign === 'right')));
    root.append(row('Line height', ...range(o.lineHeight || 1.16, 0.8, 2.5, 0.02, (v, fin) => { o.set('lineHeight', v); fin ? commit() : live(); }, (v) => v.toFixed(2))));
    root.append(row('Spacing', ...range(o.charSpacing || 0, -100, 600, 10, (v, fin) => { o.set('charSpacing', v); fin ? commit() : live(); })));
    root.append(row('Highlight', colorInput(o.backgroundColor, (v, fin) => { o.set('backgroundColor', v || ''); fin ? commit() : live(); }, { allowNone: true }), h('span', { class: 'sub', style: { margin: 0 } }, 'right-click = none')));
    root.append(row('Outline', colorInput(o.stroke, (v, fin) => { o.set({ stroke: v || null, strokeWidth: v ? Math.max(o.strokeWidth || 0, 1) : 0, paintFirst: 'stroke' }); fin ? commit() : live(); }, { allowNone: true }),
      num(o.strokeWidth || 0, (v) => { o.set({ strokeWidth: v, paintFirst: 'stroke' }); commit(); }, { step: 0.5, min: 0 })));
    shadowRow(o);
  }

  function applyText(o, key, val) {
    if (o.isEditing && o.selectionStart !== o.selectionEnd) o.setSelectionStyles({ [key]: val });
    else { o.set(key, val); if (o.styles) for (const l in o.styles) for (const ch in o.styles[l]) delete o.styles[l][ch][key]; }
    o.dirty = true;
  }
  function toggleStyle(o, key, on, off) {
    if (o.isEditing && o.selectionStart !== o.selectionEnd) {
      const cur = o.getSelectionStyles()[0]?.[key] ?? o[key];
      o.setSelectionStyles({ [key]: cur === on ? off : on });
    } else applyText(o, key, o[key] === on ? off : on);
  }
  function scriptStyle(o, kind) {
    if (!o.isEditing || o.selectionStart === o.selectionEnd) { app.toast('Double-click the text and select characters first'); return; }
    const s = o.selectionStart, e = o.selectionEnd;
    const st = o.getSelectionStyles(s, e)[0] || {};
    if (st.deltaY) o.setSelectionStyles({ fontSize: undefined, deltaY: undefined }, s, e);
    else kind === 'sup' ? o.setSuperscript(s, e) : o.setSubscript(s, e);
    o.dirty = true;
  }

  function connectorProps(o) {
    root.append(h('h4', {}, 'Arrow'));
    root.append(row('Color', colorInput(o.stroke, (v, fin) => { o.set('stroke', v); fin ? commit() : live(); }), num(o.strokeWidth, (v) => { o.set('strokeWidth', v); o.setAbsPoints(o.getAbsPoints()); commit(); }, { step: 0.5, min: 0.5 })));
    root.append(presets((col) => { o.set('stroke', col); commit(); render(); }));
    root.append(row('Route', seg([['straight', 'Straight'], ['curved', 'Curved'], ['elbow', 'Elbow']], o.route, (v) => {
      o.set('route', v);
      if (v === 'curved' && o.pts.length === 2) {
        const a = o.getAbsPoints();
        const mx = (a[0].x + a[1].x) / 2, my = (a[0].y + a[1].y) / 2;
        const dx = a[1].x - a[0].x, dy = a[1].y - a[0].y;
        a.splice(1, 0, { x: mx - dy * 0.25, y: my + dx * 0.25 });
        o.setAbsPoints(a);
        buildPointControls(o);
      } else o.setAbsPoints(o.getAbsPoints());
      commit();
    })));
    root.append(row('Line', seg([['solid', 'Solid'], ['dashed', 'Dashed'], ['dotted', 'Dotted']], o.dash, (v) => { o.set('dash', v); commit(); })));
    const heads = [['none', 'None'], ['arrow', 'Arrow ▶'], ['open', 'Open >'], ['bar', 'Inhibit ⊣'], ['circle', 'Circle ●'], ['diamond', 'Diamond ◆'], ['square', 'Square ■']];
    root.append(row('Start', select(heads, o.headStart, (v) => { o.set('headStart', v); o.setAbsPoints(o.getAbsPoints()); commit(); })));
    root.append(row('End', select(heads, o.headEnd, (v) => { o.set('headEnd', v); o.setAbsPoints(o.getAbsPoints()); commit(); })));
    root.append(row('Head size', ...range(o.headScale || 1, 0.4, 3, 0.1, (v, fin) => { o.set('headScale', v); fin ? (o.setAbsPoints(o.getAbsPoints()), commit()) : live(); }, (v) => v.toFixed(1) + '×')));
    const btns = h('div', { class: 'btnrow' });
    const swap = h('button', { class: 'btn small' }, 'Reverse');
    swap.addEventListener('click', () => { const a = o.getAbsPoints().reverse(); [o.attachStart, o.attachEnd] = [o.attachEnd, o.attachStart]; o.setAbsPoints(a); commit(); });
    const straight = h('button', { class: 'btn small' }, 'Remove bends');
    straight.addEventListener('click', () => { const a = o.getAbsPoints(); o.setAbsPoints([a[0], a[a.length - 1]]); buildPointControls(o); commit(); });
    btns.append(swap, straight);
    if (o.attachStart || o.attachEnd) {
      const det = h('button', { class: 'btn small' }, 'Detach');
      det.addEventListener('click', () => { o.attachStart = o.attachEnd = null; commit(); render(); });
      btns.append(det);
    }
    root.append(btns);
    root.append(h('div', { class: 'sub' }, `${o.pts.length} points · ${o.attachStart || o.attachEnd ? 'attached' : 'free'} · double-click the line to add a bend, Alt-click a point to remove it`));
  }

  function polymerProps(o) {
    root.append(h('h4', {}, 'Brush'));
    root.append(row('Type', select(Object.entries(POLYMER_KINDS).map(([k, v]) => [k, v.label]), o.kind, (v) => {
      o.set({ kind: v, colors: POLYMER_KINDS[v].colors.slice(), size: POLYMER_KINDS[v].size });
      o.setAbsPoints(o.getAbsPoints());
      commit();
      render();
    })));
    root.append(row('Thickness', ...range(o.size, 4, 120, 1, (v, fin) => { o.set('size', v); if (fin) { o.setAbsPoints(o.getAbsPoints()); commit(); } else live(); })));
    root.append(row('Spacing', ...range(o.spacing || 1, 0.5, 3, 0.05, (v, fin) => { o.set('spacing', v); fin ? commit() : live(); }, (v) => v.toFixed(2))));
    const names = { bilayer: ['Heads', 'Tails', 'Core'], monolayer: ['Heads', 'Tails', '—'], membrane: ['Fill', 'Edge', 'Inner'], dna: ['Strand 1', 'Strand 2', 'Bases'], rna: ['Backbone', 'Base A', 'Base B'], actin: ['Bead 1', 'Bead 2', 'Edge'], microtubule: ['α-tubulin', 'β-tubulin', 'Edge'], beads: ['Bead 1', 'Bead 2', 'Linker'], collagen: ['Chain 1', 'Chain 2', 'Chain 3'], wave: ['Line', '—', '—'] }[o.kind] || ['1', '2', '3'];
    const sw = h('div', { class: 'swatches' });
    (o.colors || []).forEach((col, i) => {
      if (names[i] === '—') return;
      sw.appendChild(h('span', { title: names[i], style: { display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: '10px', color: '#7a8696', gap: '2px' } },
        colorInput(col, (v, fin) => { const cs = o.colors.slice(); cs[i] = v; o.set('colors', cs); fin ? commit() : live(); }), names[i]));
    });
    root.append(sw);
    root.append(presets((col) => { const cs = o.colors.slice(); cs[0] = col; o.set('colors', cs); commit(); render(); }));
    const cb = h('input', { type: 'checkbox', checked: !!o.closed });
    cb.addEventListener('change', () => { o.set('closed', cb.checked); o.setAbsPoints(o.getAbsPoints()); commit(); });
    const ol = h('input', { type: 'checkbox', checked: o.outline !== false });
    ol.addEventListener('change', () => { o.set('outline', ol.checked); commit(); });
    root.append(h('div', { class: 'row' }, h('label', {}, 'Options'), h('label', { style: { width: 'auto', display: 'flex', gap: '4px', alignItems: 'center' } }, cb, 'Closed loop'), h('label', { style: { width: 'auto', display: 'flex', gap: '4px', alignItems: 'center' } }, ol, 'Outline')));
    root.append(h('div', { class: 'sub' }, `${o.pts.length} points · drag points to reshape, double-click the brush to add one, Alt-click a point to remove it`));
  }

  function imageProps(o) {
    root.append(h('h4', {}, 'Image'), h('button', { class: 'btn small', 'data-cmd': 'crop' }, 'Crop and mask…'));
    if (o.meta?.kind === 'icon') root.append(h('div', { class: 'sub' }, 'This icon uses SVG features the editor cannot split into parts, so it is placed as an embedded vector image. It stays sharp in SVG and PDF export, but cannot be recolored.'));
    const has = (t) => (o.filters || []).some((f) => f.type === t);
    const toggle = (type, make) => {
      if (has(type)) o.filters = o.filters.filter((f) => f.type !== type);
      else o.filters.push(make());
      o.applyFilters();
      commit();
      render();
    };
    root.append(h('div', { class: 'btnrow' },
      (() => { const b = h('button', { class: 'btn small' + (has('RemoveColor') ? ' on' : '') }, has('RemoveColor') ? '✓ White removed' : 'Remove white background'); b.addEventListener('click', () => toggle('RemoveColor', () => new fabric.Image.filters.RemoveColor({ color: '#ffffff', distance: 0.12 }))); return b; })(),
      (() => { const b = h('button', { class: 'btn small' }, has('Grayscale') ? '✓ Grayscale' : 'Grayscale'); b.addEventListener('click', () => toggle('Grayscale', () => new fabric.Image.filters.Grayscale())); return b; })()));
    if (has('RemoveColor')) {
      const f = o.filters.find((x) => x.type === 'RemoveColor');
      root.append(row('Tolerance', ...range(f.distance, 0.01, 0.6, 0.01, (v, fin) => { f.distance = v; o.applyFilters(); fin ? commit() : live(); }, (v) => v.toFixed(2))));
    }
    root.append(row('Corners', ...range(o.clipPath ? o.clipPath.rx || 0 : 0, 0, Math.min(o.width, o.height) / 2, 1, (v, fin) => {
      o.clipPath = v ? new fabric.Rect({ width: o.width, height: o.height, rx: v, ry: v, originX: 'center', originY: 'center' }) : null;
      o.dirty = true;
      fin ? commit() : live();
    })));
    strokeRows(o);
    shadowRow(o);
  }

  function transformProps(o) {
    root.append(h('h4', {}, 'Position & size'));
    const b = o.getBoundingRect(true, true);
    root.append(h('div', { class: 'pair' },
      h('label', {}, 'X', num(b.left, (v) => { o.set('left', o.left + v - o.getBoundingRect(true, true).left); o.setCoords(); editor.updateAttachments(o); commit(); })),
      h('label', {}, 'Y', num(b.top, (v) => { o.set('top', o.top + v - o.getBoundingRect(true, true).top); o.setCoords(); editor.updateAttachments(o); commit(); }))));
    if (o.type !== 'connector') {
      const W = o.getScaledWidth(), H = o.getScaledHeight();
      let lock = o.type !== 'rect' && o.type !== 'ellipse' && o.type !== 'textbox';
      root.append(h('div', { class: 'pair' },
        h('label', {}, 'W', num(W, (v) => { if (o.type === 'textbox') { o.set('width', v / o.scaleX); } else { const k = v / o.getScaledWidth(); o.scaleX *= k; if (lock) o.scaleY *= k; } o.setCoords(); editor.updateAttachments(o); commit(); render(); })),
        h('label', {}, 'H', num(H, (v) => { const k = v / o.getScaledHeight(); o.scaleY *= k; if (lock) o.scaleX *= k; o.setCoords(); editor.updateAttachments(o); commit(); render(); }))));
      root.append(row('Rotate', ...range(Math.round(o.angle || 0), -180, 180, 1, (v, fin) => { o.rotate(v); o.setCoords(); editor.updateAttachments(o); fin ? commit() : live(); }, (v) => v + '°')));
    }
    root.append(row('Opacity', ...range(Math.round((o.opacity ?? 1) * 100), 0, 100, 1, (v, fin) => { o.set('opacity', v / 100); fin ? commit() : live(); }, (v) => v + '%')));
  }

  function arrangeProps(o) {
    root.append(h('h4', {}, 'Arrange'));
    root.append(h('div', { class: 'btnrow' },
      ib('front', 'Bring to front (Ctrl+])', () => editor.order('front')), ib('forward', 'Bring forward (])', () => editor.order('forward')),
      ib('backward', 'Send backward ([)', () => editor.order('backward')), ib('back', 'Send to back (Ctrl+[)', () => editor.order('back')),
      o.type !== 'connector' ? ib('flipH', 'Flip horizontal', () => { o.set('flipX', !o.flipX); commit(); }) : null,
      o.type !== 'connector' ? ib('flipV', 'Flip vertical', () => { o.set('flipY', !o.flipY); commit(); }) : null,
      ib('lock', 'Lock (unlock from the Layers list)', () => { editor.setLocked(o, true); app.renderLayers(); }),
      ib('dup', 'Duplicate (Ctrl+D)', () => editor.duplicate()), ib('trash', 'Delete', () => editor.deleteSelected())));
    root.append(h('div', { class: 'btnrow' },
      ib('alignL', 'Align to canvas left', () => editor.align('left')), ib('alignC', 'Center horizontally on canvas', () => editor.align('hcenter')), ib('alignR', 'Align to canvas right', () => editor.align('right')),
      ib('alignT', 'Align to canvas top', () => editor.align('top')), ib('alignM', 'Center vertically on canvas', () => editor.align('vcenter')), ib('alignB', 'Align to canvas bottom', () => editor.align('bottom'))));
  }

  function licenseBox(o) {
    const m = o.meta;
    const cr = lib.credit(m) || {};
    const box = h('div', { class: 'lic-box' });
    if (m.kind === 'upload') {
      box.append(h('div', {}, 'Credit line for this upload (shown in Credits):'));
      const i = h('input', { type: 'text', value: m.credit || '', placeholder: 'e.g. Mouse by J. Doe, SciDraw, CC BY 4.0', style: { width: '100%', marginTop: '5px', padding: '5px', border: '1px solid #cfd6e1', borderRadius: '5px' } });
      i.addEventListener('change', () => { m.credit = i.value; commit(); app.renderCredits?.(); });
      box.append(i);
    } else {
      box.append(h('div', {}, h('b', {}, cr.name || m.name), cr.author ? ` by ${cr.author}` : ''),
        h('div', {}, cr.sourceUrl ? h('a', { href: cr.sourceUrl, target: '_blank', rel: 'noopener' }, cr.source) : cr.source, ' · ',
          cr.licenseUrl ? h('a', { href: cr.licenseUrl, target: '_blank', rel: 'noopener' }, cr.license) : cr.license),
        h('div', { style: { marginTop: '3px' } }, cr.attribution ? 'Attribution required (added to Credits automatically).' : 'No attribution required.', cr.sharealike ? ' ShareAlike applies.' : ''));
    }
    root.append(box);
  }

  editor.addEventListener('selection', render);
  editor.addEventListener('artboard', () => { if (!editor.selected().length) render(); });
  c.on('object:modified', () => { clearTimeout(render._t); render._t = setTimeout(render, 30); });
  app.renderProps = render;
  render();
}

// ============ Layers ============
export function initLayers(app) {
  const { editor, lib } = app;
  const c = editor.canvas;
  const ul = $('#layerList');
  let dragIdx = null;
  function render() {
    const focused = document.activeElement.closest('#layerList li');
    const index = focused ? [...focused.children].indexOf(document.activeElement) : -1;
    const fragment = document.createDocumentFragment();
    const objs = c.getObjects();
    const sel = new Set(editor.selected());
    for (let i = objs.length - 1; i >= 0; i--) {
      const o = objs[i];
      const li = h('li', { class: (sel.has(o) ? 'sel' : '') + (o.hiddenLayer ? ' hiddenl' : ''), draggable: 'true' });
      li.dataset.uid = o.uid;
      const th = h('span', { class: 'thumb' });
      if (o.meta?.file && lib.byFile.get(o.meta.file)) th.appendChild(h('img', { src: lib.url(lib.byFile.get(o.meta.file)), alt: '', loading: 'lazy' }));
      else th.textContent = { textbox: 'T', connector: '→', polymer: '≋', image: '▣', group: '⧉', path: '✎' }[o.type] || '◼';
      const nm = h('button', { class: 'nm', 'aria-pressed': String(sel.has(o)) }, o.name || (o.type === 'textbox' ? (o.text || '').slice(0, 30) : o.type));
      const eye = h('button', { class: 'lb' + (o.hiddenLayer ? ' on' : ''), title: 'Show / hide', html: o.hiddenLayer ? ICONS.eyeOff : ICONS.eye });
      eye.addEventListener('click', (e) => { e.stopPropagation(); o.hiddenLayer = !o.hiddenLayer; o.visible = !o.hiddenLayer; if (o.hiddenLayer) c.discardActiveObject(); c.requestRenderAll(); editor._changed('vis'); render(); });
      const lk = h('button', { class: 'lb' + (o.locked ? ' on' : ''), title: 'Lock / unlock', html: o.locked ? ICONS.lock : ICONS.unlock });
      lk.addEventListener('click', (e) => { e.stopPropagation(); editor.setLocked(o, !o.locked); render(); });
      eye.setAttribute('aria-label', (o.hiddenLayer ? 'Show ' : 'Hide ') + nm.textContent);
      lk.setAttribute('aria-label', (o.locked ? 'Unlock ' : 'Lock ') + nm.textContent);
      nm.onkeydown = e => { if (e.key === 'F2') { e.preventDefault(); li.dispatchEvent(new Event('dblclick')); } };
      li.append(th, nm, eye, lk);
      li.addEventListener('click', (e) => {
        if (o.locked || o.hiddenLayer) return;
        if (e.shiftKey || e.metaKey || e.ctrlKey) {
          const cur = editor.selected();
          const next = cur.includes(o) ? cur.filter((x) => x !== o) : cur.concat(o);
          c.discardActiveObject();
          if (next.length === 1) c.setActiveObject(next[0]);
          else if (next.length) c.setActiveObject(new fabric.ActiveSelection(next, { canvas: c }));
        } else c.setActiveObject(o);
        c.requestRenderAll();
      });
      li.addEventListener('dblclick', () => {
        const inp = h('input', { type: 'text', value: o.name || '', style: { flex: 1, minWidth: 0, fontSize: '12px' } });
        nm.replaceWith(inp);
        inp.focus();
        inp.select();
        const done = () => { o.name = inp.value; editor._changed('rename'); render(); app.renderProps(); };
        inp.addEventListener('blur', done);
        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') inp.blur(); e.stopPropagation(); });
      });
      li.addEventListener('dragstart', () => (dragIdx = i));
      li.addEventListener('dragover', (e) => { e.preventDefault(); li.classList.add('drag-over'); });
      li.addEventListener('dragleave', () => li.classList.remove('drag-over'));
      li.addEventListener('drop', (e) => {
        e.preventDefault();
        if (dragIdx == null || dragIdx === i) return;
        const obj = objs[dragIdx];
        c.discardActiveObject();
        obj.moveTo(dragIdx > i ? i + 1 : i);
        dragIdx = null;
        c.requestRenderAll();
        editor._changed('order');
        render();
      });
      fragment.appendChild(li);
    }
    ul.replaceChildren(fragment);
    if (index >= 0) [...ul.children].find(li => li.dataset.uid === focused.dataset.uid)?.children[index]?.focus({ preventScroll: true });
    if (!objs.length) ul.appendChild(h('li', { style: { color: '#7a8696', cursor: 'default' } }, 'Nothing on the canvas yet'));
  }
  let t;
  const soon = () => { clearTimeout(t); t = setTimeout(render, 60); };
  editor.addEventListener('changed', soon);
  editor.addEventListener('selection', () => {
    const selected = new Set(editor.selected().map(o => o.uid));
    for (const li of ul.children) {
      const active = selected.has(li.dataset.uid);
      if (li.classList.contains('sel') === active) continue;
      li.classList.toggle('sel', active);
      li.querySelector('.nm')?.setAttribute('aria-pressed', String(active));
    }
  });
  app.renderLayers = render;
  render();
}
