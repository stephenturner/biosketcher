/* global fabric */
// Starter figures built from the original (CC0) icon set and the editor primitives.
import { h, $, toast } from './dom.js';
import { diagrams } from './science.js';
import { scientific } from './diagrams.js';
import { makeAttachment } from './pathobjects.js';

const INK = '#1e2b3a', SUB = '#5b6878';

function api(app) {
  const { editor, lib } = app;
  const T = {
    async icon(file, x, y, size = 150, opts = {}) {
      const ic = lib.byFile.get('original/' + file) || lib.byFile.get(file);
      if (!ic) { console.warn('missing icon', file); return null; }
      const o = await lib.toObject(ic, { size });
      Object.assign(o, opts);
      editor.add(o, { at: { x, y }, select: false });
      return o;
    },
    text(str, x, y, opts = {}) {
      const w = opts.width || 220;
      const t = new fabric.Textbox(str, { fontFamily: 'Helvetica, Arial, sans-serif', fontSize: 18, fill: INK, textAlign: 'center', width: w, ...opts });
      editor.add(t, { select: false });
      t.set({ left: x - w / 2, top: y });
      t.setCoords();
      return t;
    },
    title(str, x, y, opts = {}) { return T.text(str, x, y, { fontSize: 34, fontWeight: 'bold', width: 1200, ...opts }); },
    arrow(a, b, opts = {}) {
      const pa = a.getCenterPoint ? a.getCenterPoint() : a;
      const pb = b.getCenterPoint ? b.getCenterPoint() : b;
      const pts = opts.via ? [pa, ...opts.via, pb] : [pa, pb];
      const cn = new fabric.Connector({ absPts: pts, stroke: '#33475b', strokeWidth: 4, headEnd: 'arrow', ...opts });
      cn.name = opts.name || 'Arrow';
      if (a.getCenterPoint) cn.attachStart = { ...makeAttachment(a, pa), float: true };
      if (b.getCenterPoint) cn.attachEnd = { ...makeAttachment(b, pb), float: true };
      editor.add(cn, { select: false });
      return cn;
    },
    poly(kind, pts, opts = {}) { return app.addPolymer(pts, { kind, select: false, ...opts }); },
    rect(x, y, w, hh, opts = {}) {
      const r = new fabric.Rect({ left: x, top: y, width: w, height: hh, rx: 16, ry: 16, fill: '#f4f7fb', stroke: '#d5deea', strokeWidth: 2, ...opts });
      r.name = opts.name || 'Panel';
      editor.add(r, { select: false });
      return r;
    },
    ellipse(cx, cy, rx, ry, opts = {}) {
      const e = new fabric.Ellipse({ left: cx - rx, top: cy - ry, rx, ry, fill: '#fbe3d1', stroke: '#d9946b', strokeWidth: 4, ...opts });
      e.name = opts.name || 'Ellipse';
      editor.add(e, { select: false });
      return e;
    },
  };
  return T;
}

export const TEMPLATES = [
  {
    id: 'rnaseq', name: 'RNA-seq workflow', desc: 'Animal → tissue → library → sequencing → analysis', w: 1800, h: 700,
    async build(T) {
      T.title('Bulk RNA-seq workflow', 900, 40);
      const y = 330, xs = [170, 460, 750, 1040, 1330, 1620];
      const a = await T.icon('Organisms/mouse.svg', xs[0], y, 190);
      const b = await T.icon('Anatomy/liver.svg', xs[1], y, 160);
      const c = await T.icon('Lab_Equipment/microcentrifuge-tube-closed.svg', xs[2], y, 160);
      const d = await T.icon('Lab_Equipment/dna-sequencer.svg', xs[3], y, 190);
      const e = await T.icon('Data_Computing/sequence-reads.svg', xs[4], y, 170);
      const f = await T.icon('Data_Computing/volcano-plot.svg', xs[5], y, 180);
      const objs = [a, b, c, d, e, f];
      for (let i = 0; i < objs.length - 1; i++) T.arrow(objs[i], objs[i + 1]);
      const labels = [['Treat mice', 'vehicle vs. drug, n = 6'], ['Harvest tissue', 'flash-freeze liver'], ['Extract RNA', 'poly(A) selection'], ['Sequence', '2 × 150 bp, 30 M reads'], ['Align & count', 'STAR + featureCounts'], ['Differential expression', 'DESeq2, FDR < 0.05']];
      labels.forEach(([t, s], i) => { T.text(t, xs[i], 450, { fontWeight: 'bold', fontSize: 20 }); T.text(s, xs[i], 480, { fontSize: 15, fill: SUB }); });
    },
  },
  {
    id: 'signaling', name: 'Receptor signaling', desc: 'Ligand, RTK in a bilayer, kinase cascade, nucleus', w: 1400, h: 1000,
    async build(T) {
      T.title('Growth factor signaling', 700, 30);
      const mem = T.poly('bilayer', [{ x: 40, y: 300 }, { x: 400, y: 270 }, { x: 800, y: 290 }, { x: 1360, y: 280 }], { size: 46 });
      void mem;
      const lig = await T.icon('Molecules/ligand.svg', 520, 140, 70);
      const rtk = await T.icon('Molecules/receptor-tyrosine-kinase.svg', 520, 290, 190);
      const drug = await T.icon('Molecules/small-molecule.svg', 260, 150, 70);
      T.text('Inhibitor', 260, 195, { fontSize: 16, fill: SUB, width: 140 });
      T.arrow(drug, rtk, { headEnd: 'bar', stroke: '#c0504d', dash: 'dashed' });
      T.arrow(lig, rtk, { strokeWidth: 3 });
      const k1 = await T.icon('Molecules/protein.svg', 520, 500, 100);
      const k2 = await T.icon('Molecules/enzyme.svg', 760, 600, 110);
      const p = await T.icon('Molecules/phosphate.svg', 830, 540, 34);
      void p;
      const nuc = await T.icon('Organelles/nucleus.svg', 1080, 780, 300);
      const dna = await T.icon('Molecules/dna-segment.svg', 1080, 790, 130);
      void dna;
      T.arrow(rtk, k1);
      T.arrow(k1, k2);
      T.arrow(k2, nuc, { route: 'curved', via: [{ x: 960, y: 610 }] });
      T.text('Ligand', 640, 125, { fontSize: 17, width: 120 });
      T.text('Receptor tyrosine kinase', 790, 330, { fontSize: 17, width: 260, textAlign: 'left' });
      T.text('Adaptor', 400, 545, { fontSize: 17, width: 120 });
      T.text('Kinase', 760, 670, { fontSize: 17, width: 120 });
      T.text('Gene expression', 1080, 950, { fontSize: 18, fontWeight: 'bold', width: 260 });
      T.text('Extracellular', 120, 210, { fontSize: 15, fill: SUB, width: 160, textAlign: 'left' });
      T.text('Cytoplasm', 110, 350, { fontSize: 15, fill: SUB, width: 160, textAlign: 'left' });
    },
  },
  {
    id: 'crispr', name: 'CRISPR knockout', desc: 'Guide design to validated knockout clone', w: 1800, h: 650,
    async build(T) {
      T.title('CRISPR-Cas9 knockout', 900, 36);
      const y = 300, xs = [170, 470, 780, 1090, 1390, 1650];
      const g = await T.icon('Data_Computing/code-window.svg', xs[0], y, 150);
      const cas = await T.icon('Molecules/cas9.svg', xs[1], y, 170);
      const cell = await T.icon('Cells/animal-cell.svg', xs[2], y, 190);
      const dna = await T.icon('Molecules/dna-double-helix.svg', xs[3], y, 170);
      const plate = await T.icon('Lab_Equipment/96-well-plate.svg', xs[4], y, 190);
      const wb = await T.icon('Lab_Equipment/western-blot.svg', xs[5], y, 160);
      [g, cas, cell, dna, plate, wb].reduce((a, b) => (T.arrow(a, b), b));
      [['Design gRNA', 'pick 3 guides per gene'], ['Form RNP', 'Cas9 + sgRNA'], ['Electroporate', 'HEK293T cells'], ['Indels at cut site', 'NHEJ repair'], ['Single-cell clones', 'limiting dilution'], ['Validate', 'Sanger + western blot']]
        .forEach(([t, s], i) => { T.text(t, xs[i], 430, { fontWeight: 'bold', fontSize: 20 }); T.text(s, xs[i], 460, { fontSize: 15, fill: SUB }); });
    },
  },
  {
    id: 'virus', name: 'Viral life cycle', desc: 'Entry, uncoating, replication, assembly, release', w: 1500, h: 1000,
    async build(T) {
      T.title('Viral life cycle', 750, 30);
      T.poly('bilayer', (() => { const p = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.push({ x: 760 + Math.cos(a) * 560, y: 560 + Math.sin(a) * 340 }); } return p; })(), { closed: true, size: 38 });
      const nuc = await T.icon('Organelles/nucleus.svg', 760, 600, 280);
      const v1 = await T.icon('Microbes/virus.svg', 300, 140, 110);
      const v2 = await T.icon('Microbes/virus.svg', 380, 360, 90);
      const rna = await T.icon('Molecules/rna-strand.svg', 470, 560, 110);
      const rib = await T.icon('Molecules/ribosome-translating.svg', 1080, 450, 150);
      const v3 = await T.icon('Microbes/virus.svg', 1120, 720, 90);
      const v4 = await T.icon('Microbes/virus.svg', 1300, 160, 110);
      T.arrow(v1, v2, { name: 'Entry' });
      T.arrow(v2, rna, { name: 'Uncoating' });
      T.arrow(rna, nuc, { name: 'Import' });
      T.arrow(nuc, rib, { route: 'curved', via: [{ x: 960, y: 420 }] });
      T.arrow(rib, v3);
      T.arrow(v3, v4, { route: 'curved', via: [{ x: 1350, y: 520 }] });
      [['1. Attachment & entry', 230, 220], ['2. Uncoating', 350, 440], ['3. Genome replication', 760, 760], ['4. Translation', 1110, 360], ['5. Assembly', 1050, 800], ['6. Release', 1300, 250]]
        .forEach(([t, x, y]) => T.text(t, x, y, { fontSize: 18, fontWeight: 'bold', width: 230 }));
    },
  },
  {
    id: 'tcell', name: 'T cell activation', desc: 'Antigen presentation at the immune synapse', w: 1400, h: 800,
    async build(T) {
      T.title('Antigen presentation and T cell activation', 700, 30);
      const dc = await T.icon('Immune/dendritic-cell.svg', 330, 420, 360);
      const t = await T.icon('Immune/t-cell.svg', 1040, 420, 300);
      const mhc = await T.icon('Immune/mhc-class-ii.svg', 600, 420, 110, { angle: 90 });
      const tcr = await T.icon('Immune/tcr.svg', 780, 420, 110, { angle: -90 });
      const cyto = await T.icon('Immune/cytokine.svg', 1150, 680, 110);
      void mhc; void tcr;
      T.arrow(t, cyto, { dash: 'dashed' });
      T.text('Dendritic cell', 330, 640, { fontWeight: 'bold', fontSize: 20 });
      T.text('CD4⁺ T cell', 1040, 610, { fontWeight: 'bold', fontSize: 20 });
      T.text('Peptide–MHC II', 600, 300, { fontSize: 16, fill: SUB });
      T.text('TCR', 780, 300, { fontSize: 16, fill: SUB, width: 100 });
      T.text('IL-2, IFN-γ', 1150, 750, { fontSize: 16, fill: SUB });
    },
  },
  {
    id: 'timeline', name: 'Mouse study timeline', desc: 'Dosing schedule with readouts', w: 1600, h: 600,
    async build(T) {
      T.title('Study design', 800, 30);
      const x0 = 160, x1 = 1440, y = 330;
      T.arrow({ x: x0, y }, { x: x1 + 60, y }, { strokeWidth: 5, name: 'Timeline axis' });
      const days = [0, 7, 14, 21, 28];
      days.forEach((d, i) => {
        const x = x0 + (i * (x1 - x0)) / (days.length - 1);
        const dot = new fabric.Circle({ left: x - 11, top: y - 11, radius: 11, fill: '#4f86c6', stroke: '#fff', strokeWidth: 3, name: 'Day ' + d });
        T._editor.add(dot, { select: false });
        T.text('Day ' + d, x, y + 26, { fontSize: 17, fontWeight: 'bold', width: 100 });
      });
      await T.icon('Organisms/mouse.svg', x0, 180, 150);
      await T.icon('Lab_Equipment/syringe.svg', x0 + 320, 190, 120);
      await T.icon('Lab_Equipment/syringe.svg', x0 + 640, 190, 120);
      await T.icon('Lab_Equipment/microcentrifuge-tube-closed.svg', x0 + 960, 190, 90);
      await T.icon('Anatomy/tumor.svg', x1, 190, 120);
      T.text('Tumor implant', x0, 400, { fontSize: 15, fill: SUB });
      T.text('Dose 1', x0 + 320, 400, { fontSize: 15, fill: SUB });
      T.text('Dose 2', x0 + 640, 400, { fontSize: 15, fill: SUB });
      T.text('Blood draw', x0 + 960, 400, { fontSize: 15, fill: SUB });
      T.text('Endpoint: tumor volume, histology', x1, 400, { fontSize: 15, fill: SUB, width: 250 });
    },
  },
  {
    id: 'screen', name: 'Drug screen', desc: 'Cell culture to dose-response', w: 1600, h: 600,
    async build(T) {
      T.title('High-throughput drug screen', 800, 30);
      const y = 280, xs = [200, 520, 840, 1160, 1440];
      const o = [
        await T.icon('Lab_Equipment/cell-culture-flask.svg', xs[0], y, 170),
        await T.icon('Lab_Equipment/multichannel-pipette.svg', xs[1], y, 170),
        await T.icon('Lab_Equipment/96-well-plate.svg', xs[2], y, 190),
        await T.icon('Lab_Equipment/plate-reader.svg', xs[3], y, 180),
        await T.icon('Data_Computing/line-chart.svg', xs[4], y, 170),
      ];
      o.reduce((a, b) => (T.arrow(a, b), b));
      ['Expand cells', 'Dispense compounds', '384 compounds × 8 doses', 'Viability readout', 'Dose–response curves'].forEach((t, i) => T.text(t, xs[i], 410, { fontWeight: 'bold', fontSize: 19 }));
    },
  },
  {
    id: 'scrna', name: 'Single-cell pipeline', desc: 'Dissociation, droplets, sequencing, clustering', w: 1800, h: 650,
    async build(T) {
      T.title('Single-cell RNA-seq analysis', 900, 30);
      const y = 300, xs = [170, 470, 780, 1090, 1390, 1650];
      const o = [
        await T.icon('Anatomy/lymph-node.svg', xs[0], y, 160),
        await T.icon('Cells/cell-round.svg', xs[1], y, 130),
        await T.icon('Lab_Equipment/dna-sequencer.svg', xs[2], y, 180),
        await T.icon('Data_Computing/database.svg', xs[3], y, 150),
        await T.icon('Data_Computing/code-window.svg', xs[4], y, 160),
        await T.icon('Data_Computing/umap-clusters.svg', xs[5], y, 180),
      ];
      o.reduce((a, b) => (T.arrow(a, b), b));
      [['Tissue', 'fresh lymph node'], ['Dissociate', 'single-cell suspension'], ['Sequence', 'droplet barcoding'], ['Count matrix', 'cells × genes'], ['QC & normalize', 'Scanpy / Seurat'], ['Cluster & annotate', 'UMAP, marker genes']]
        .forEach(([t, s], i) => { T.text(t, xs[i], 430, { fontWeight: 'bold', fontSize: 20 }); T.text(s, xs[i], 460, { fontSize: 15, fill: SUB }); });
    },
  },
  {
    id: 'cell', name: 'Cell anatomy', desc: 'Labeled eukaryotic cell with organelles', w: 1400, h: 1000,
    async build(T) {
      T.title('Eukaryotic cell', 700, 24);
      T.poly('bilayer', (() => { const p = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.push({ x: 700 + Math.cos(a) * (520 + (i % 2) * 20), y: 540 + Math.sin(a) * 380 }); } return p; })(), { closed: true, size: 34 });
      const parts = [
        ['Organelles/nucleus.svg', 640, 520, 300, 'Nucleus', 640, 700],
        ['Organelles/mitochondrion.svg', 1000, 380, 170, 'Mitochondrion', 1000, 450],
        ['Organelles/mitochondrion.svg', 380, 760, 140, '', 0, 0],
        ['Organelles/golgi-apparatus.svg', 980, 660, 170, 'Golgi apparatus', 980, 750],
        ['Organelles/rough-er.svg', 360, 420, 190, 'Rough ER', 360, 520],
        ['Organelles/lysosome.svg', 820, 820, 80, 'Lysosome', 820, 870],
        ['Organelles/vesicle.svg', 1110, 820, 60, 'Vesicle', 1110, 860],
        ['Organelles/centrosome.svg', 860, 280, 80, 'Centrosome', 860, 330],
        ['Organelles/peroxisome.svg', 560, 820, 70, 'Peroxisome', 560, 865],
      ];
      for (const [f, x, y, s, label, lx, ly] of parts) {
        await T.icon(f, x, y, s);
        if (label) T.text(label, lx, ly, { fontSize: 17, fontWeight: 'bold', width: 200 });
      }
      T.text('Plasma membrane', 1250, 160, { fontSize: 17, fontWeight: 'bold', width: 220 });
      T.arrow({ x: 1180, y: 200 }, { x: 1080, y: 250 }, { strokeWidth: 2.5, headEnd: 'arrow' });
    },
  },
  {
    id: 'layout', name: 'Three-panel layout', desc: 'Empty A/B/C panels to fill in', w: 2100, h: 800,
    async build(T) {
      const w = 640, gap = 40;
      ['A', 'B', 'C'].forEach((L, i) => {
        const x = gap + i * (w + gap);
        T.rect(x, 60, w, 700, { fill: '#f7f9fc', stroke: '#dbe2ec' });
        T.text(L, x + 30, 80, { fontSize: 40, fontWeight: 'bold', width: 60, textAlign: 'left' });
        T.text(['Experimental design', 'Mechanism', 'Readout'][i], x + w / 2, 90, { fontSize: 22, fill: SUB, width: 400 });
      });
    },
  },
];

export function initTemplatesPanel(app) {
  const p = $('#panel-templates');
  p.classList.add('scroll');
  const search = h('input', { class: 'search-list', type: 'search', placeholder: 'Search templates…', 'aria-label': 'Search templates' });
  const list = h('div', { class: 'gallery' });
  const tags = ['genomics', 'cell biology', 'genomics', 'microbiology', 'immunology', 'studies', 'studies', 'genomics', 'cell biology', 'layouts'];
  const entries = TEMPLATES.map((t, i) => ({ ...t, tags: [tags[i]], author: 'BioSketcher', license: 'CC0' }));
  for (const [mode, [name, desc]] of Object.entries(diagrams)) {
    entries.push({ id: 'diagram-' + mode, mode, name, desc, tags: ['interactive examples'], author: 'BioSketcher', license: 'CC0' });
  }
  const category = h('select', { class: 'search-list', 'aria-label': 'Template collection' }, h('option', { value: '' }, 'All collections'));
  function render() {
    list.replaceChildren();
    for (const t of entries) {
      if (category.value && !t.tags.includes(category.value)) continue;
      const terms = [t.name, t.desc, t.author, t.license, ...t.tags].join(' ').toLowerCase();
      if (!search.value.toLowerCase().split(/\s+/).every(q => terms.includes(q))) continue;
      const tile = h('button', { class: 'tile', onclick: () => app.loadTemplate(t.id) },
        h('img', { loading: 'lazy', src: 'gallery/' + t.id + '.png', alt: '' }),
        h('b', {}, t.name), h('span', {}, t.desc), h('small', {}, [...t.tags, t.author, t.license].join(' · ')));
      list.append(tile);
    }
    if (!list.children.length) list.append(h('p', { class: 'note' }, 'No matching templates.'));
  }
  p.append(h('h3', {}, 'Template gallery'), search, category, h('p', { class: 'note' }, 'Templates replace the canvas in one undo step. Interactive examples open editable input first.'), list);
  search.oninput = category.onchange = render;
  const gallery = fetch('gallery/index.json').then(r => r.json()).then(items => entries.push(...items))
    .catch(() => toast('Additional templates unavailable.')).finally(() => {
      for (const tag of [...new Set(entries.flatMap(t => t.tags))].sort()) category.add(new Option(tag, tag));
      render();
    });
  app.loadTemplate = async (id) => {
    await gallery;
    const t = entries.find(x => x.id === id);
    if (!t) return;
    if (t.mode) return scientific(app, t.mode);
    if (t.figure) {
      try { await app.buildFigure({ ...t.figure, title: t.name }); }
      catch (e) { toast(e.message); }
      return;
    }
    const { editor } = app;
    editor.flushHistory();
    editor.snapshot();
    const before = editor.toJSON();
    editor._muted++;
    editor.canvas.clear();
    editor.artboard = { width: t.w, height: t.h, background: '#ffffff' };
    const T = api(app);
    T._editor = editor;
    try {
      await t.build(T);
    } catch (e) {
      await editor.loadJSON(before, { keepHistory: true });
      toast('Template failed: ' + e.message);
      return;
    } finally { editor._muted--; }
    editor.updateAttachments();
    editor.canvas.discardActiveObject();
    $('#docTitle').value = t.name;
    editor.zoomToFit();
    editor.snapshot();
    editor._emit('changed');
    editor._emit('artboard');
    app.renderProps();
  };
}
