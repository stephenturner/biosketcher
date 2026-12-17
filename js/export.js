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

function withExportState(editor, { transparent = false } = {}, fn) {
  const c = editor.canvas;
  const active = c.getActiveObject();
  c.discardActiveObject();
  const vpt = c.viewportTransform.slice();
  editor._exportTransparent = transparent;
  // hidden layers are excluded
  const hidden = c.getObjects().filter((o) => o.hiddenLayer);
  hidden.forEach((o) => (o.visible = false));
  c.setViewportTransform([1, 0, 0, 1, 0, 0]);
  try {
    return fn();
  } finally {
    editor._exportTransparent = false;
    c.setViewportTransform(vpt);
    if (active) c.setActiveObject(active);
    c.requestRenderAll();
  }
}

export function toPNG(editor, { scale = 2, transparent = false, format = 'png', quality = 0.95 } = {}) {
  const { width, height } = editor.artboard;
  return withExportState(editor, { transparent: transparent && format === 'png' }, () => {
    const c = editor.canvas;
    const prevBg = c.backgroundColor;
    if (format === 'jpeg') c.backgroundColor = editor.artboard.background === 'transparent' ? '#ffffff' : editor.artboard.background;
    const url = c.toDataURL({ format, quality, left: 0, top: 0, width, height, multiplier: scale, enableRetinaScaling: false });
    c.backgroundColor = prevBg;
    return url;
  });
}

export function toSVG(editor, { transparent = false } = {}) {
  const { width, height, background } = editor.artboard;
  return withExportState(editor, {}, () => {
    const c = editor.canvas;
    const prevBg = c.backgroundColor;
    c.backgroundColor = transparent || background === 'transparent' ? '' : background;
    let svg = c.toSVG({ width, height, viewBox: { x: 0, y: 0, width, height }, suppressPreamble: false });
    c.backgroundColor = prevBg;
    // fabric paints the background as a full-canvas rect; clamp it to the artboard
    svg = svg.replace(/<rect x="0" y="0" width="100%" height="100%"/, `<rect x="0" y="0" width="${width}" height="${height}"`);
    return svg;
  });
}

export async function toPDF(editor) {
  const { width, height } = editor.artboard;
  const svg = toSVG(editor);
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
