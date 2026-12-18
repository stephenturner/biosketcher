/* global fabric */
import { h, $, $$, toast, hint } from './dom.js';
import { svgToObject } from './library.js';
import { POLYMER_KINDS } from './pathobjects.js';

const FAV_KEY = 'biosketcher.favs', RECENT_KEY = 'biosketcher.recent';
const load = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

export const DEFAULT_STYLE = { fill: '#dce9f9', stroke: '#3d7cb8', strokeWidth: 2 };

// ============ Icons ============
export function initIconsPanel(app) {
  const { lib } = app;
  const grid = $('#iconGrid');
  const q = $('#iconSearch');
  const cat = $('#iconCategory');
  const count = $('#iconCount');
  let results = [], shown = 0;
  const PAGE = 90;
  let mode = 'all'; // all | favs | recent
  const sources = new Set(Object.keys(lib.sources));

  // shared topics first, then each source's own categories
  lib.topics.forEach((name, i) => { if (lib.topicCounts[i]) cat.appendChild(h('option', { value: 't:' + i }, `${name} (${lib.topicCounts[i].toLocaleString()})`)); });
  const og = h('optgroup', { label: 'Source categories' });
  for (const c of lib.categories) og.appendChild(h('option', { value: 'c:' + c }, c));
  cat.appendChild(og);
  const sc = $('#sourceChecks');
  const counts = {};
  lib.icons.forEach((i) => (counts[i.source] = (counts[i.source] || 0) + 1));
  for (const [k, s] of Object.entries(lib.sources)) {
    if (!counts[k]) continue;
    const cb = h('input', { type: 'checkbox', checked: true });
    cb.addEventListener('change', () => { cb.checked ? sources.add(k) : sources.delete(k); run(); });
    sc.appendChild(h('label', {}, cb, s.name, h('small', {}, counts[k])));
  }
  $('#fNoAttr').addEventListener('change', run);
  $('#fNoSA').addEventListener('change', run);
  cat.addEventListener('change', run);
  let t;
  q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 120); });

  const quick = $('#quickCats');
  const chips = [['★ Favorites', 'favs'], ['Recent', 'recent'], ['cell', 'cell'], ['virus', 'virus'], ['bacteria', 'bacteri'], ['DNA', 'dna'], ['antibody', 'antibod'], ['mouse', 'mouse'], ['pipette', 'pipette'], ['tube', 'tube'], ['organ', 'organ'], ['neuron', 'neuron']];
  for (const [label, val] of chips) {
    const b = h('button', { class: 'chip' }, label);
    b.addEventListener('click', () => {
      const was = b.classList.contains('on');
      $$('.chip', quick).forEach((c) => c.classList.remove('on'));
      if (val === 'favs' || val === 'recent') { mode = was ? 'all' : val; if (!was) b.classList.add('on'); }
      else { mode = 'all'; q.value = was ? '' : label; if (!was) b.classList.add('on'); }
      run();
    });
    quick.appendChild(b);
  }

  function run() {
    let list = null;
    if (mode === 'favs') list = load(FAV_KEY).map((f) => lib.byFile.get(f)).filter(Boolean);
    if (mode === 'recent') list = load(RECENT_KEY).map((f) => lib.byFile.get(f)).filter(Boolean);
    const cv = cat.value;
    const filter = { category: cv.startsWith('c:') ? cv.slice(2) : '', topic: cv.startsWith('t:') ? +cv.slice(2) : -1 };
    results = lib.search(q.value, { sources, ...filter, noAttribution: $('#fNoAttr').checked, noShareAlike: $('#fNoSA').checked, list });
    if (mode !== 'all' && !q.value) results = list.filter((ic) => results.includes(ic));
    grid.innerHTML = '';
    shown = 0;
    const n = `${results.length.toLocaleString()} icon${results.length === 1 ? '' : 's'}`;
    if (results.corrected) count.textContent = `No match for “${q.value.trim()}”. Showing “${results.corrected}”: ${n}`;
    else if (!results.length && q.value.trim()) count.textContent = 'No icons found. Try a broader word, another topic, or the PhyloPic tab for organisms.';
    else count.textContent = n;
    more();
  }

  function more() {
    grid.querySelector('.more')?.remove();
    const favs = new Set(load(FAV_KEY));
    const frag = document.createDocumentFragment();
    for (const ic of results.slice(shown, shown + PAGE)) frag.appendChild(cell(ic, favs.has(ic.file)));
    shown += PAGE;
    grid.appendChild(frag);
    if (shown < results.length) {
      const b = h('button', { class: 'btn more' }, `Show more (${(results.length - shown).toLocaleString()} left)`);
      b.addEventListener('click', more);
      grid.appendChild(b);
    }
  }
  grid.addEventListener('scroll', () => {
    if (grid.scrollTop + grid.clientHeight > grid.scrollHeight - 300 && shown < results.length) more();
  });

  function cell(ic, fav) {
    const L = lib.licenses[ic.license] || {};
    const el = h('div', {
      class: 'cell', draggable: 'true',
      title: `${ic.name}\n${lib.sources[ic.source]?.name || ic.source}${ic.author ? ' · ' + ic.author : ''}\n${L.name || ic.license}${L.attribution ? ' (credit required)' : ''}\n${ic.category}${ic.topics.length ? ' · ' + ic.topics.map((t) => lib.topics[t]).join(', ') : ''}`,
    }, h('button', { class: 'insert-icon', 'aria-label': 'Insert ' + ic.name }, h('img', { src: lib.url(ic), loading: 'lazy', alt: '', decoding: 'async' })));
    if (L.attribution) el.appendChild(h('span', { class: 'lic' }, L.sharealike ? 'BY-SA' : L.name.replace('CC ', '').replace(/ \d\.\d/, '')));
    const fb = h('button', { class: 'fav' + (fav ? ' on' : ''), 'aria-label': 'Favorite ' + ic.name, 'aria-pressed': String(fav), title: 'Favorite' }, fav ? '★' : '☆');
    fb.addEventListener('click', (e) => {
      e.stopPropagation();
      let f = load(FAV_KEY);
      if (f.includes(ic.file)) f = f.filter((x) => x !== ic.file); else f.unshift(ic.file);
      save(FAV_KEY, f);
      fb.classList.toggle('on');
      fb.setAttribute('aria-pressed', String(fb.classList.contains('on')));
      fb.textContent = fb.classList.contains('on') ? '★' : '☆';
    });
    el.appendChild(fb);
    el.addEventListener('click', () => app.insertIcon(ic));
    el.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('application/x-biosketcher-icon', ic.file);
      e.dataTransfer.effectAllowed = 'copy';
    });
    return el;
  }

  app.noteRecent = (file) => {
    const r = load(RECENT_KEY).filter((x) => x !== file);
    r.unshift(file);
    save(RECENT_KEY, r.slice(0, 60));
  };
  run();
  return { run };
}

// ============ Shapes ============
const SHAPES = [
  ['Rectangle', () => new fabric.Rect({ width: 160, height: 110, ...DEFAULT_STYLE })],
  ['Rounded', () => new fabric.Rect({ width: 160, height: 110, rx: 18, ry: 18, ...DEFAULT_STYLE })],
  ['Circle', () => new fabric.Circle({ radius: 65, ...DEFAULT_STYLE })],
  ['Ellipse', () => new fabric.Ellipse({ rx: 90, ry: 55, ...DEFAULT_STYLE })],
  ['Triangle', () => new fabric.Triangle({ width: 140, height: 120, ...DEFAULT_STYLE })],
  ['Diamond', () => new fabric.Polygon(poly(4, 70, Math.PI / 2), { ...DEFAULT_STYLE })],
  ['Pentagon', () => new fabric.Polygon(poly(5, 70, -Math.PI / 2), { ...DEFAULT_STYLE })],
  ['Hexagon', () => new fabric.Polygon(poly(6, 70, 0), { ...DEFAULT_STYLE })],
  ['Octagon', () => new fabric.Polygon(poly(8, 70, Math.PI / 8), { ...DEFAULT_STYLE })],
  ['Star', () => new fabric.Polygon(star(5, 72, 30), { ...DEFAULT_STYLE })],
  ['Burst', () => new fabric.Polygon(star(12, 70, 50), { ...DEFAULT_STYLE, fill: '#fde9b8', stroke: '#d9a227' })],
  ['Cross', () => new fabric.Polygon([{ x: 40, y: 0 }, { x: 80, y: 0 }, { x: 80, y: 40 }, { x: 120, y: 40 }, { x: 120, y: 80 }, { x: 80, y: 80 }, { x: 80, y: 120 }, { x: 40, y: 120 }, { x: 40, y: 80 }, { x: 0, y: 80 }, { x: 0, y: 40 }, { x: 40, y: 40 }], { ...DEFAULT_STYLE })],
  ['Block arrow', () => new fabric.Polygon([{ x: 0, y: 30 }, { x: 110, y: 30 }, { x: 110, y: 0 }, { x: 170, y: 50 }, { x: 110, y: 100 }, { x: 110, y: 70 }, { x: 0, y: 70 }], { ...DEFAULT_STYLE })],
  ['Chevron', () => new fabric.Polygon([{ x: 0, y: 0 }, { x: 120, y: 0 }, { x: 160, y: 45 }, { x: 120, y: 90 }, { x: 0, y: 90 }, { x: 40, y: 45 }], { ...DEFAULT_STYLE })],
  ['Speech', () => new fabric.Path('M20 0h160a20 20 0 0120 20v70a20 20 0 01-20 20H70l-30 30 4-30H20A20 20 0 010 90V20A20 20 0 0120 0z', { ...DEFAULT_STYLE, fill: '#ffffff' })],
  ['Cylinder', () => new fabric.Path('M0 20a70 20 0 01140 0v100a70 20 0 01-140 0zM0 20a70 20 0 00140 0', { ...DEFAULT_STYLE })],
  ['Cell', () => new fabric.Path('M100 6c42 0 86 22 92 62s-20 76-62 84-104 0-118-40S10 34 40 18 74 6 100 6z', { fill: '#fbe3d1', stroke: '#d9946b', strokeWidth: 4 })],
  ['Nucleus', () => new fabric.Ellipse({ rx: 52, ry: 44, fill: '#c7b3e6', stroke: '#7d62a8', strokeWidth: 3 })],
  ['Compartment', () => new fabric.Rect({ width: 220, height: 150, rx: 30, ry: 30, fill: '#f5f9ff', stroke: '#8aa9cc', strokeWidth: 2, strokeDashArray: [8, 6] })],
  ['Panel', () => new fabric.Rect({ width: 300, height: 200, rx: 10, ry: 10, fill: '#f4f6f9', stroke: '#cfd6e1', strokeWidth: 1.5 })],
  ['Line', () => new fabric.Line([0, 0, 200, 0], { stroke: '#33475b', strokeWidth: 3, strokeLineCap: 'round' })],
];
function poly(n, r, rot) { return Array.from({ length: n }, (_, i) => ({ x: r + r * Math.cos(rot + (i * 2 * Math.PI) / n), y: r + r * Math.sin(rot + (i * 2 * Math.PI) / n) })); }
function star(n, R, r) { return Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / n, rr = i % 2 ? r : R; return { x: R + rr * Math.cos(a), y: R + rr * Math.sin(a) }; }); }

function shapePreview(make) {
  const o = make();
  const svg = o.toSVG();
  const b = o.getBoundingRect(true);
  const pad = 6;
  return `<svg viewBox="${-b.width / 2 - pad} ${-b.height / 2 - pad} ${b.width + pad * 2} ${b.height + pad * 2}">${svg.replace(/transform="[^"]*"/, '')}</svg>`;
}

export function initShapesPanel(app) {
  const p = $('#panel-shapes');
  p.classList.add('scroll');
  p.appendChild(h('h3', {}, 'Shapes'));
  const g = h('div', { class: 'tile-grid' });
  for (const [name, make] of SHAPES) {
    const t = h('button', { class: 'tile', draggable: 'true', title: name, html: shapePreview(make) }, name);
    t.addEventListener('click', () => app.addShape(make(), name));
    t.addEventListener('dragstart', (e) => e.dataTransfer.setData('application/x-biosketcher-shape', name));
    g.appendChild(t);
  }
  app.shapeMakers = Object.fromEntries(SHAPES);
  p.appendChild(g);
  p.appendChild(h('h3', {}, 'Figure helpers'));
  const g2 = h('div', { class: 'tile-grid' });
  const helpers = [
    ['Panel labels', () => app.addPanelLabels()],
    ['Scale bar', () => app.addScaleBar()],
    ['Legend', () => app.addLegend()],
    ['Timeline', () => app.addTimeline()],
    ['Plate 96', () => app.addPlate(8, 12)],
    ['Plate 24', () => app.addPlate(4, 6)],
  ];
  for (const [name, fn] of helpers) {
    const t = h('button', { class: 'tile' }, h('div', { style: { fontSize: '22px', height: '40px', display: 'grid', placeItems: 'center' } }, { 'Panel labels': 'A B', 'Scale bar': '⟞ 10 µm', Legend: '▦', Timeline: '•—•—•', 'Plate 96': '⣿⣿', 'Plate 24': '⠿⠿' }[name]), name);
    t.addEventListener('click', fn);
    g2.appendChild(t);
  }
  p.appendChild(g2);
}

// ============ Lines & brushes ============
export const ARROW_PRESETS = [
  ['Arrow', { route: 'straight', headEnd: 'arrow', headStart: 'none' }],
  ['Inhibition', { route: 'straight', headEnd: 'bar', headStart: 'none' }],
  ['Two-way', { route: 'straight', headEnd: 'arrow', headStart: 'arrow' }],
  ['Dashed', { route: 'straight', headEnd: 'arrow', dash: 'dashed' }],
  ['Curved', { route: 'curved', headEnd: 'arrow', curved: true }],
  ['Elbow', { route: 'elbow', headEnd: 'arrow' }],
  ['Open arrow', { route: 'straight', headEnd: 'open' }],
  ['Line', { route: 'straight', headEnd: 'none' }],
  ['Dotted', { route: 'straight', headEnd: 'none', dash: 'dotted' }],
  ['Binding', { route: 'straight', headEnd: 'circle', headStart: 'circle' }],
  ['Catalysis', { route: 'straight', headEnd: 'circle', dash: 'dashed' }],
  ['Diamond', { route: 'straight', headEnd: 'diamond' }],
];

function arrowPreview(opt) {
  const o = new fabric.Connector({ absPts: opt.curved ? [{ x: 0, y: 30 }, { x: 50, y: 6 }, { x: 100, y: 30 }] : [{ x: 4, y: opt.route === 'elbow' ? 34 : 20 }, { x: 96, y: opt.route === 'elbow' ? 6 : 20 }], stroke: '#33475b', strokeWidth: 3, ...opt });
  const s = o.toSVG();
  return `<svg viewBox="${o.left} ${o.top} ${o.width} ${o.height}">${s}</svg>`;
}

function polymerPreview(kind) {
  const pts = [];
  for (let i = 0; i <= 6; i++) pts.push({ x: i * 40, y: 30 + Math.sin(i * 0.9) * 14 });
  const K = POLYMER_KINDS[kind];
  const o = new fabric.Polymer({ absPts: pts, kind, size: K.size * 0.7 });
  return `<svg viewBox="${o.left} ${o.top} ${o.width} ${o.height}">${o.toSVG()}</svg>`;
}

export function initLinesPanel(app) {
  const p = $('#panel-lines');
  p.classList.add('scroll');
  p.appendChild(h('h3', {}, 'Arrows & connectors'));
  p.appendChild(h('p', { class: 'note' }, 'Pick a style, then drag on the canvas. Start or end on an object and the arrow sticks to it. Double-click an arrow to add a bend point.'));
  const g = h('div', { class: 'tile-grid' });
  for (const [name, opt] of ARROW_PRESETS) {
    const t = h('button', { class: 'tile', title: name, html: arrowPreview(opt) }, name);
    t.addEventListener('click', () => app.setTool('arrow', opt));
    g.appendChild(t);
  }
  p.appendChild(g);
  p.appendChild(h('h3', {}, 'Brushes: membranes & polymers'));
  p.appendChild(h('p', { class: 'note' }, 'Pick a brush, then drag a path on the canvas (or click once for a straight segment). Edit points afterwards, or use the presets below.'));
  const g2 = h('div', { class: 'tile-grid wide' });
  for (const [kind, K] of Object.entries(POLYMER_KINDS)) {
    const t = h('button', { class: 'tile', title: K.label, html: polymerPreview(kind) }, K.label);
    t.addEventListener('click', () => app.setTool('brush', { kind }));
    g2.appendChild(t);
  }
  p.appendChild(g2);
  p.appendChild(h('h3', {}, 'Ready-made membranes'));
  const g3 = h('div', { class: 'tile-grid' });
  const pre = [
    ['Cell (circle)', () => app.addPolymerShape('bilayer', 'circle')],
    ['Cell (oval)', () => app.addPolymerShape('bilayer', 'oval')],
    ['Straight bilayer', () => app.addPolymerShape('bilayer', 'line')],
    ['Curved bilayer', () => app.addPolymerShape('bilayer', 'arc')],
    ['Liposome', () => app.addPolymerShape('bilayer', 'small')],
    ['Nucleus envelope', () => app.addPolymerShape('membrane', 'oval')],
    ['DNA strand', () => app.addPolymerShape('dna', 'line')],
    ['Plasmid', () => app.addPolymerShape('dna', 'circle')],
    ['mRNA', () => app.addPolymerShape('rna', 'wave')],
  ];
  for (const [name, fn] of pre) {
    const t = h('button', { class: 'tile' }, name);
    t.style.minHeight = '44px';
    t.style.justifyContent = 'center';
    t.addEventListener('click', fn);
    g3.appendChild(t);
  }
  p.appendChild(g3);
}

// ============ Text ============
export const TEXT_PRESETS = [
  ['Title', { fontSize: 34, fontWeight: 'bold' }],
  ['Heading', { fontSize: 24, fontWeight: 'bold' }],
  ['Subheading', { fontSize: 18, fontWeight: '600', fill: '#4c5a6b' }],
  ['Body text', { fontSize: 15 }],
  ['Caption', { fontSize: 12, fill: '#6b7785' }],
  ['Label', { fontSize: 14, fontWeight: 'bold', backgroundColor: '#e8f0fd', fill: '#1f4f9e' }],
  ['Italic species name', { fontSize: 16, fontStyle: 'italic' }],
  ['Panel letter', { fontSize: 30, fontWeight: 'bold', text: 'A' }],
];
export const FONTS = ['Helvetica, Arial, sans-serif', 'Arial', 'Inter, system-ui, sans-serif', 'Georgia, serif', 'Times New Roman, serif', 'Verdana, sans-serif', 'Trebuchet MS, sans-serif', 'Courier New, monospace', 'Palatino, serif', 'Gill Sans, sans-serif'];

export function initTextPanel(app) {
  const p = $('#panel-text');
  p.classList.add('scroll');
  p.appendChild(h('h3', {}, 'Add text'));
  for (const [name, st] of TEXT_PRESETS) {
    const b = h('button', { class: 'textstyle', style: { fontSize: Math.min(st.fontSize, 26) + 'px', fontWeight: st.fontWeight || 'normal', fontStyle: st.fontStyle || 'normal', color: st.fill || '#1e2b3a', background: st.backgroundColor || '#fff' } }, st.text || name);
    b.addEventListener('click', () => app.addText(st.text || name, st));
    p.appendChild(b);
  }
  p.appendChild(h('p', { class: 'note' }, 'Tip: select part of a text while editing and use the superscript / subscript buttons in the right panel for things like Ca²⁺ or CO₂.'));
  p.appendChild(h('h3', {}, 'Symbols'));
  const sy = h('div', { class: 'btnrow' });
  for (const s of 'αβγδεκλµπσΔΩ±×÷→⇌↑↓°′″½⁺⁻²³₂₃·•✓✗'.split('')) {
    const b = h('button', { class: 'ib', title: 'Insert ' + s }, s);
    b.addEventListener('mousedown', (e) => e.preventDefault());
    b.addEventListener('click', () => app.insertSymbol(s));
    sy.appendChild(b);
  }
  p.appendChild(sy);
}

// ============ Uploads ============
export function initUploadsPanel(app) {
  const p = $('#panel-uploads');
  p.classList.add('scroll');
  p.appendChild(h('h3', {}, 'Your images'));
  const dz = h('button', { class: 'dropzone' }, h('div', { style: { fontSize: '26px' } }, '⇪'), h('div', {}, 'Click to choose files, or drop SVG / PNG / JPG anywhere on the canvas'));
  dz.addEventListener('click', () => app.cmd('import'));
  p.appendChild(dz);
  p.appendChild(h('p', { class: 'note' }, 'SVG files become fully editable and recolorable vector groups. Paste images or SVG code with Ctrl+V too. Add a credit line for each upload in the right panel so it shows up under Credits.'));
  p.appendChild(h('h3', {}, 'More free art to import'));
  const links = [
    ['NIH BioArt', 'https://bioart.niaid.nih.gov/', 'Public domain'],
    ['PhyloPic', 'https://www.phylopic.org/', 'CC0 / CC BY, also searchable in the PhyloPic tab'],
    ['SciDraw', 'https://scidraw.io/', 'CC BY 4.0'],
    ['Servier Medical Art', 'https://smart.servier.com/', 'CC BY 4.0'],
    ['Open Science Art', 'https://openscienceart.com/', 'Mostly CC0'],
    ['Biodiversity Heritage Library', 'https://www.flickr.com/photos/biodivlibrary/', 'Mostly public domain'],
    ['Reactome icon library', 'https://reactome.org/icon-lib', 'CC BY 4.0'],
    ['DBCLS TogoTV', 'https://togotv.dbcls.jp/en/pics.html', 'CC BY 4.0'],
  ];
  const ul = h('ul', { class: 'credit-list' });
  for (const [n, u, l] of links) ul.appendChild(h('li', {}, h('a', { href: u, target: '_blank', rel: 'noopener' }, n), ' · ', l));
  p.appendChild(ul);
  p.appendChild(h('p', { class: 'note' }, 'Raster images (PNG/JPG) can have a white background knocked out from the right panel, handy for old BHL plates.'));
  p.appendChild(h('div', { id: 'uploadList', class: 'tile-grid' }));
}

// ============ Credits ============
export function initCreditsPanel(app) {
  const p = $('#panel-credits');
  p.classList.add('scroll');
  const render = () => {
    p.innerHTML = '';
    const credits = app.collectCredits();
    p.appendChild(h('h3', {}, 'Credits for this figure'));
    p.appendChild(h('button', { class: 'btn', 'data-cmd': 'report' }, 'Credits and image history…'));
    if (!credits.length) {
      p.appendChild(h('p', { class: 'note' }, 'No library icons on the canvas yet. As you add icons, their authors and licenses appear here automatically.'));
      return;
    }
    const need = credits.filter((c) => c.attribution);
    const sa = credits.filter((c) => c.sharealike);
    p.appendChild(h('p', { class: 'note' },
      need.length ? `${need.length} of ${credits.length} items need attribution. ` : 'Nothing here requires attribution. ',
      sa.length ? h('span', { class: 'badge warn' }, `${sa.length} ShareAlike`) : ''));
    const ul = h('ul', { class: 'credit-list' });
    for (const c of credits) {
      ul.appendChild(h('li', {},
        h('b', {}, c.name), c.count > 1 ? ` ×${c.count}` : '', ' · ', c.author ? c.author + ', ' : '',
        c.sourceUrl ? h('a', { href: c.sourceUrl, target: '_blank', rel: 'noopener' }, c.source) : c.source, ' · ',
        c.licenseUrl ? h('a', { href: c.licenseUrl, target: '_blank', rel: 'noopener' }, c.license) : c.license,
        c.attribution ? h('span', { class: 'badge warn' }, 'credit') : h('span', { class: 'badge ok' }, 'free'),
      ));
    }
    p.appendChild(ul);
    p.appendChild(h('h3', {}, 'Attribution text'));
    const ta = h('textarea', { class: 'out', readonly: true, 'aria-label': 'Figure credits' });
    ta.value = app.creditText();
    p.appendChild(ta);
    const row = h('div', { class: 'btnrow' });
    const cp = h('button', { class: 'btn' }, 'Copy');
    cp.addEventListener('click', async () => { await navigator.clipboard.writeText(ta.value); toast('Attribution copied'); });
    const add = h('button', { class: 'btn' }, 'Add to figure');
    add.addEventListener('click', () => app.addCreditLine());
    row.append(cp, add);
    p.appendChild(row);
    p.appendChild(h('p', { class: 'note' }, 'Figure legends usually take this text. CC BY and MIT icons need credit; CC0 and public domain do not. ShareAlike (BY-SA) means derivatives must carry the same license.'));
  };
  app.renderCredits = render;
  render();
}

export { hint };
