/* global fabric, jspdf, svg2pdf */
// PNG / JPG / SVG / PDF export plus project save & open.

export function download(name, blobOrUrl) {
  const a = document.createElement('a');
  a.download = name;
  a.href = typeof blobOrUrl === 'string' ? blobOrUrl : URL.createObjectURL(blobOrUrl);
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (typeof blobOrUrl !== 'string') setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export function exportBounds(editor, selection) {
  if (!selection) return { left: 0, top: 0, ...editor.artboard };
  const active = editor.canvas.getActiveObject();
  if (!active) throw new Error('Select objects to export.');
  const b = active.getBoundingRect(true, true);
  const left = Math.floor(b.left), top = Math.floor(b.top);
  return { left, top, width: Math.ceil(b.left + b.width) - left, height: Math.ceil(b.top + b.height) - top };
}

function withExportState(editor, { transparent, selection }, fn) {
  const c = editor.canvas;
  const bounds = exportBounds(editor, selection);
  const selected = editor.selected();
  const vpt = c.viewportTransform.slice(), bg = c.backgroundColor;
  c.discardActiveObject();
  const excluded = c.getObjects().filter(o => !o.visible || o.hiddenLayer || (selection && !selected.includes(o)));
  const previous = excluded.map(o => [o, o.visible, o.excludeFromExport]);
  try {
    for (const o of excluded) { o.visible = false; o.excludeFromExport = true; }
    editor._exportTransparent = transparent;
    c.setViewportTransform([1, 0, 0, 1, 0, 0]);
    return fn(c, bounds);
  } finally {
    for (const [o, visible, skip] of previous) { o.visible = visible; o.excludeFromExport = skip; }
    editor._exportTransparent = false;
    c.backgroundColor = bg;
    c.setViewportTransform(vpt);
    if (selected.length) c.setActiveObject(selected.length === 1 ? selected[0] : new fabric.ActiveSelection(selected, { canvas: c }));
    c.requestRenderAll();
  }
}

export function toPNG(editor, { scale = 2, transparent = false, selection = false, format = 'png', quality = 0.95 } = {}) {
  return withExportState(editor, { selection, transparent: transparent && format === 'png' }, (c, { width, height, left, top }) => {
    if (width * height * scale ** 2 > 100000000 || Math.max(width, height) * scale > 32767) throw new Error('Choose a lower resolution or export SVG.');
    if (format === 'jpeg') c.backgroundColor = editor.artboard.background === 'transparent' ? '#ffffff' : editor.artboard.background;
    const url = c.toDataURL({ format, quality, left, top, width, height, multiplier: scale, enableRetinaScaling: false });
    if (url === 'data:,') throw new Error('Choose a lower resolution.');
    return url;
  });
}

export function toSVG(editor, { transparent = false, selection = false, mm } = {}) {
  return withExportState(editor, { selection }, (c, { left, top, width, height }) => {
    const { background, alt } = editor.artboard;
    c.backgroundColor = '';
    const svg = c.toSVG({ width: mm ? mm + 'mm' : width, height: mm ? mm * height / width + 'mm' : height,
      viewBox: { x: left, y: top, width, height } });
    const rect = transparent || background === 'transparent' ? '' :
      `<rect x="${left}" y="${top}" width="${width}" height="${height}" fill="#${new fabric.Color(background).toHex()}"/>`;
    const desc = alt && !selection ? fabric.util.string.escapeXml(String(alt)) : 'Created with BioSketcher';
    return svg.replace(/<desc>.*?<\/desc>/, () => `<desc>${desc}</desc>${rect}`);
  });
}

export async function toPDF(editor, options = {}) {
  const bounds = exportBounds(editor, options.selection);
  const width = options.mm ? options.mm * 72 / 25.4 : bounds.width;
  const height = width * bounds.height / bounds.width;
  const svg = toSVG(editor, { selection: options.selection });
  const holder = document.createElement('div');
  holder.style.cssText = 'position:fixed;left:-99999px;top:0;width:10px;height:10px;overflow:hidden';
  holder.innerHTML = svg.replace(/^<\?xml[^>]*>/, '').replace(/<!DOCTYPE[^>]*>/, '');
  document.body.appendChild(holder);
  try {
    const el = holder.querySelector('svg');
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: width >= height ? 'landscape' : 'portrait', unit: 'pt', format: [width, height], compress: true });
    const fn = window.svg2pdf.svg2pdf || window.svg2pdf;
    await fn(el, doc, { x: 0, y: 0, width, height });
    return doc.output('blob');
  } finally {
    holder.remove();
  }
}

export function projectBlob(editor, title) {
  editor.flushHistory();
  const data = editor.toJSON();
  data.title = title;
  return new Blob([JSON.stringify(data)], { type: 'application/json' });
}

export function pickFile(accept, multiple = false) {
  return new Promise((resolve) => {
    const i = document.createElement('input');
    i.type = 'file';
    i.accept = accept;
    i.multiple = multiple;
    i.onchange = () => resolve(multiple ? [...i.files] : i.files[0]);
    i.click();
  });
}

// ---------- autosave in IndexedDB (projects can be several MB) ----------
const DB = 'biosketcher', STORE = 'projects';
function db() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
export async function idbSet(key, value) {
  const d = await db();
  return new Promise((res, rej) => {
    const tx = d.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(value, key);
    tx.oncomplete = res;
    tx.onerror = () => rej(tx.error);
  });
}
export async function idbGet(key) {
  const d = await db();
  return new Promise((res, rej) => {
    const tx = d.transaction(STORE, 'readonly');
    const r = tx.objectStore(STORE).get(key);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
export async function idbKeys() {
  const d = await db();
  return new Promise((res, rej) => {
    const tx = d.transaction(STORE, 'readonly');
    const r = tx.objectStore(STORE).getAllKeys();
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
export async function idbDel(key) {
  const d = await db();
  return new Promise((res, rej) => {
    const tx = d.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(key);
    tx.oncomplete = res;
    tx.onerror = () => rej(tx.error);
  });
}
