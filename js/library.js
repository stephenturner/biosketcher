/* global fabric */
// Icon library: loads library/index.json, searches it, and turns icons into editable fabric groups.

export class Library {
  constructor(base = 'library/') {
    this.base = base;
    this.icons = [];
    this.byFile = new Map();
    this.ready = this.load();
    this.svgCache = new Map();
  }

  async load() {
    const r = await fetch(this.base + 'index.json');
    const d = await r.json();
    this.licenses = d.licenses;
    this.sources = d.sources;
    this.sources.phylopic = this.sources.phylopic || { name: 'PhyloPic', url: 'https://www.phylopic.org' };
    this.sources.upload = this.sources.upload || { name: 'Your upload', url: '' };
    if (this.sources.original) this.sources.original.url = '';
    const lk = d.licenseKeys, sk = d.sourceKeys;
    this.icons = d.icons.map((a, i) => {
      const ic = { i, name: a[0], source: sk[a[1]], category: a[2], license: lk[a[3]], author: a[4], file: a[5], tags: a[6] || '', imageOnly: !!a[7] };
      ic.hay = `${ic.name} ${ic.category} ${ic.tags} ${ic.author} ${this.sources[ic.source]?.name || ''}`.toLowerCase().replace(/[_-]/g, ' ');
      ic.lname = ic.name.toLowerCase();
      return ic;
    });
    this.icons.forEach((ic) => this.byFile.set(ic.file, ic));
    this.categories = [...new Set(this.icons.map((i) => i.category))].sort((a, b) => a.localeCompare(b));
    return this;
  }

  search(q, { sources = null, category = '', noAttribution = false, noShareAlike = false, list = null } = {}) {
    const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let pool = list || this.icons;
    const res = [];
    for (const ic of pool) {
      if (sources && !sources.has(ic.source)) continue;
      if (category && ic.category !== category) continue;
      const L = this.licenses[ic.license] || {};
      if (noAttribution && L.attribution) continue;
      if (noShareAlike && L.sharealike) continue;
      let score = 0;
      if (terms.length) {
        let ok = true;
        for (const t of terms) {
          const stem = t.length > 3 ? t.replace(/(es|s)$/, '') : t;
          const idx = ic.hay.indexOf(stem);
          if (idx < 0) { ok = false; break; }
          if (ic.lname === t) score += 100;
          else if (ic.lname.startsWith(stem)) score += 40;
          else if (ic.lname.includes(stem)) score += 25;
          else if (ic.category.toLowerCase().includes(stem)) score += 8;
          else score += 4;
        }
        if (!ok) continue;
      }
      // originals first, then Bioicons, then everything else
      score += { original: 6, bioicons: 4, healthicons: 2 }[ic.source] || 0;
      res.push([score, ic]);
    }
    res.sort((a, b) => b[0] - a[0] || a[1].name.length - b[1].name.length);
    return res.map((r) => r[1]);
  }

  url(ic) { return this.base + ic.file; }

  async svgText(ic) {
    if (this.svgCache.has(ic.file)) return this.svgCache.get(ic.file);
    const r = await fetch(this.url(ic));
    if (!r.ok) throw new Error('Could not load ' + ic.file);
    const t = await r.text();
    this.svgCache.set(ic.file, t);
    // keep the cache small: some icons are several hundred KB
    if (this.svgCache.size > 120) this.svgCache.delete(this.svgCache.keys().next().value);
    return t;
  }

  async toObject(ic, { size = 160 } = {}) {
    const svg = await this.svgText(ic);
    let obj = null;
    if (!ic.imageOnly) obj = await svgToObject(svg, size).catch(() => null);
    if (obj && !rendersCleanly(obj)) obj = null;
    if (!obj) obj = await svgToImage(svg, size);
    obj.meta = { kind: 'icon', file: ic.file, name: ic.name, source: ic.source, license: ic.license, author: ic.author };
    obj.name = ic.name;
    return obj;
  }

  credit(meta) {
    if (!meta) return null;
    const L = this.licenses?.[meta.license] || { name: meta.license || 'unknown' };
    const S = this.sources?.[meta.source] || { name: meta.source || 'unknown' };
    return { name: meta.name, author: meta.author, source: S.name, sourceUrl: meta.url || S.url, license: L.name, licenseUrl: L.url, attribution: L.attribution !== false, sharealike: !!L.sharealike };
  }
}

export function svgToObject(svg, size = 160) {
  return new Promise((resolve, reject) => {
    try {
      fabric.loadSVGFromString(svg, (objects, options) => {
        objects = (objects || []).filter(Boolean);
        if (!objects.length) return reject(new Error('Empty SVG'));
        const g = new fabric.Group(objects, { ...options, left: 0, top: 0 });
        // wrap single objects too, so recolouring code can treat everything alike
        const longest = Math.max(g.width, g.height) || 1;
        g.scale(size / longest);
        rememberColors(g);
        resolve(g);
      });
    } catch (e) {
      reject(e);
    }
  });
}

// Some SVGs parse but throw while drawing (zero-size text, broken gradients); one such
// object would break every later render of the canvas, so try it off-screen first.
let probe;
export function rendersCleanly(obj) {
  probe = probe || fabric.util.createCanvasElement();
  probe.width = probe.height = 64;
  const ctx = probe.getContext('2d');
  try {
    ctx.save();
    obj.render(ctx);
    ctx.restore();
    ctx.getImageData(0, 0, 1, 1);
    return true;
  } catch (e) {
    console.warn('Using image fallback for icon:', e.message);
    return false;
  }
}

// Fallback for SVGs the canvas parser gets wrong (masks, filters, exotic CSS): keep the
// drawing exact by embedding it as an image. It stays vector in SVG/PDF export, but cannot be recoloured.
export function svgToImage(svg, size = 160) {
  const url = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
  return new Promise((resolve, reject) => {
    fabric.Image.fromURL(url, (img) => {
      if (!img || !img.width) return reject(new Error('Could not draw SVG'));
      img.scale(size / Math.max(img.width, img.height));
      resolve(img);
    });
  });
}

// ---------- recolouring ----------
const toHex = (c) => {
  if (!c || typeof c !== 'string' || c === 'none' || c === 'transparent') return null;
  try {
    const col = new fabric.Color(c);
    if (col.getAlpha() === 0) return null;
    return '#' + col.toHex().toLowerCase();
  } catch (e) {
    return null;
  }
};

export function leaves(o, out = []) {
  if (o._objects) o._objects.forEach((c) => leaves(c, out));
  else out.push(o);
  return out;
}

export function rememberColors(g) {
  for (const l of leaves(g)) {
    if (l.of === undefined) {
      if (l.fill && typeof l.fill === 'object' && l.fill.colorStops) l.ofg = l.fill.colorStops.map((s) => toHex(s.color) || s.color);
      l.of = typeof l.fill === 'string' ? toHex(l.fill) : null;
    }
    if (l.os === undefined) l.os = typeof l.stroke === 'string' ? toHex(l.stroke) : null;
  }
}

// [{orig, current, count}] distinct colours in an icon
export function palette(g) {
  const map = new Map();
  const add = (orig, cur) => {
    if (!orig) return;
    const e = map.get(orig) || { orig, current: cur || orig, count: 0 };
    e.count++;
    map.set(orig, e);
  };
  for (const l of leaves(g)) {
    if (l.ofg && l.fill && l.fill.colorStops) l.ofg.forEach((o, i) => add(o, toHex(l.fill.colorStops[i]?.color)));
    else add(l.of, toHex(l.fill));
    add(l.os, toHex(l.stroke));
  }
  return [...map.values()].sort((a, b) => b.count - a.count);
}

export function setColor(g, orig, value) {
  for (const l of leaves(g)) {
    if (l.of === orig) l.set('fill', value);
    if (l.os === orig) l.set('stroke', value);
    if (l.ofg && l.fill && l.fill.colorStops) l.ofg.forEach((o, i) => { if (o === orig) l.fill.colorStops[i].color = value; });
    l.dirty = true;
  }
  g.dirty = true;
}

export function resetColors(g) {
  for (const l of leaves(g)) {
    if (l.of) l.set('fill', l.of);
    if (l.os) l.set('stroke', l.os);
    if (l.ofg && l.fill && l.fill.colorStops) l.ofg.forEach((o, i) => (l.fill.colorStops[i].color = o));
    l.dirty = true;
  }
  g.dirty = true;
}

function hsl(hex) {
  const c = new fabric.Color(hex).getSource();
  let [r, g, b] = c.map((v) => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s * 100, l * 100];
}
// fabric.Color only parses integer HSL, so round before converting
const clamp = (v) => Math.round(Math.max(0, Math.min(100, v)));
const hslHex = (h, s, l) => '#' + new fabric.Color(`hsl(${Math.round(((h % 360) + 360) % 360)},${clamp(s)}%,${clamp(l)}%)`).toHex().toLowerCase();

// Shift every original colour's hue (keeps lightness, so outlines stay darker than fills)
export function tint(g, hueShift, satScale = 1, lightShift = 0) {
  for (const e of palette(g)) {
    const [h, s, l] = hsl(e.orig);
    if (s < 6 && satScale <= 1 && !lightShift) { setColor(g, e.orig, e.orig); continue; } // leave greys alone
    setColor(g, e.orig, hslHex(h + hueShift, s * satScale, l + lightShift));
  }
}

// Colourise to one target hue (like BioRender's "recolor"): keep each colour's lightness
export function colorize(g, targetHex) {
  const [th, ts] = hsl(targetHex);
  for (const e of palette(g)) {
    const [, s, l] = hsl(e.orig);
    if (l > 97 || l < 4) { setColor(g, e.orig, e.orig); continue; }
    setColor(g, e.orig, hslHex(th, Math.max(ts * 0.85, s * 0.5), l));
  }
}

export function monochrome(g, hex) {
  for (const e of palette(g)) {
    const [, , l] = hsl(e.orig);
    setColor(g, e.orig, l > 97 ? e.orig : hex);
  }
}
