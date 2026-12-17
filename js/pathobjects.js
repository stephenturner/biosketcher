// Point-based objects drawn procedurally along a path:
//   fabric.Connector : arrows / inhibition lines / links, straight, curved or elbow routes,
//                      endpoints can attach to other objects and follow them.
//   fabric.Polymer   : pattern brushes along a path (lipid bilayer, DNA helix, actin, ...).
// Both store `pts` relative to their own top-left corner and are rendered from a list of
// primitives so the canvas render and the SVG export always match.

/* global fabric */
const { util } = fabric;

// ---------- geometry helpers ----------
function catmullToBeziers(pts, closed) {
  // returns [{p0, c1, c2, p1}] segments
  const n = pts.length;
  const segs = [];
  if (n < 2) return segs;
  const get = (i) => {
    if (closed) return pts[(i + n) % n];
    return pts[Math.max(0, Math.min(n - 1, i))];
  };
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    segs.push({
      p0: p1,
      c1: { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 },
      c2: { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 },
      p1: p2,
    });
  }
  return segs;
}

function bez(s, t) {
  const u = 1 - t;
  return {
    x: u * u * u * s.p0.x + 3 * u * u * t * s.c1.x + 3 * u * t * t * s.c2.x + t * t * t * s.p1.x,
    y: u * u * u * s.p0.y + 3 * u * u * t * s.c1.y + 3 * u * t * t * s.c2.y + t * t * t * s.p1.y,
  };
}

function elbowPoints(pts) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = out[out.length - 1], b = pts[i];
    const dx = Math.abs(b.x - a.x), dy = Math.abs(b.y - a.y);
    if (dx > 0.5 && dy > 0.5) {
      // go along the longer axis first, turn at the middle
      if (dx >= dy) {
        const mx = (a.x + b.x) / 2;
        out.push({ x: mx, y: a.y }, { x: mx, y: b.y });
      } else {
        const my = (a.y + b.y) / 2;
        out.push({ x: a.x, y: my }, { x: b.x, y: my });
      }
    }
    out.push(b);
  }
  return out;
}

// Dense polyline + arc-length table for a path through pts
function sampler(pts, { closed = false, smooth = true, route = 'curved' } = {}) {
  let poly = [];
  if (route === 'elbow') poly = elbowPoints(pts);
  else if (!smooth || route === 'straight' || pts.length < 3) {
    poly = pts.slice();
    if (closed && pts.length > 2) poly.push(pts[0]);
  } else {
    const segs = catmullToBeziers(pts, closed);
    poly.push(segs[0].p0);
    for (const s of segs) {
      const len = Math.hypot(s.p1.x - s.p0.x, s.p1.y - s.p0.y);
      const steps = Math.max(8, Math.ceil(len / 4));
      for (let k = 1; k <= steps; k++) poly.push(bez(s, k / steps));
    }
  }
  const cum = [0];
  for (let i = 1; i < poly.length; i++) cum.push(cum[i - 1] + Math.hypot(poly[i].x - poly[i - 1].x, poly[i].y - poly[i - 1].y));
  const total = cum[cum.length - 1] || 0;
  function at(s) {
    if (poly.length < 2) return { x: poly[0]?.x || 0, y: poly[0]?.y || 0, a: 0 };
    s = Math.max(0, Math.min(total, s));
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] < s) lo = m; else hi = m; }
    const seg = cum[hi] - cum[lo] || 1;
    const t = (s - cum[lo]) / seg;
    const a = poly[lo], b = poly[hi];
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, a: Math.atan2(b.y - a.y, b.x - a.x) };
  }
  return { poly, total, at };
}

function pathD(points, close) {
  if (!points.length) return '';
  let d = `M${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 1; i < points.length; i++) d += `L${points[i].x.toFixed(2)} ${points[i].y.toFixed(2)}`;
  return close ? d + 'Z' : d;
}

function shade(hex, amt) {
  // amt in [-1, 1]: negative darkens, positive lightens
  const c = new fabric.Color(hex || '#000000').getSource();
  const f = (v) => Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt);
  return '#' + [f(c[0]), f(c[1]), f(c[2])].map((v) => v.toString(16).padStart(2, '0')).join('');
}

// ---------- primitive renderer ----------
function drawPrims(ctx, prims, ox, oy) {
  for (const p of prims) {
    ctx.save();
    ctx.globalAlpha *= p.opacity == null ? 1 : p.opacity;
    ctx.beginPath();
    if (p.t === 'circle') ctx.arc(p.x + ox, p.y + oy, p.r, 0, Math.PI * 2);
    else if (p.t === 'ellipse') ctx.ellipse(p.x + ox, p.y + oy, p.rx, p.ry, p.rot || 0, 0, Math.PI * 2);
    else if (p.t === 'poly') {
      p.pts.forEach((q, i) => (i ? ctx.lineTo(q.x + ox, q.y + oy) : ctx.moveTo(q.x + ox, q.y + oy)));
      if (p.close) ctx.closePath();
    } else if (p.t === 'bez') {
      ctx.moveTo(p.segs[0].p0.x + ox, p.segs[0].p0.y + oy);
      for (const s of p.segs) ctx.bezierCurveTo(s.c1.x + ox, s.c1.y + oy, s.c2.x + ox, s.c2.y + oy, s.p1.x + ox, s.p1.y + oy);
      if (p.close) ctx.closePath();
    }
    if (p.fill && p.fill !== 'none') { ctx.fillStyle = p.fill; ctx.fill(); }
    if (p.stroke && p.stroke !== 'none' && p.sw > 0) {
      ctx.strokeStyle = p.stroke;
      ctx.lineWidth = p.sw;
      ctx.lineCap = p.cap || 'round';
      ctx.lineJoin = 'round';
      if (p.dash && p.dash.length) ctx.setLineDash(p.dash);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function primsToSVG(prims, ox, oy) {
  const f = (v) => (+v).toFixed(2);
  const style = (p) => {
    let s = `fill="${p.fill && p.fill !== 'none' ? p.fill : 'none'}"`;
    if (p.stroke && p.stroke !== 'none' && p.sw > 0) {
      s += ` stroke="${p.stroke}" stroke-width="${f(p.sw)}" stroke-linecap="${p.cap || 'round'}" stroke-linejoin="round"`;
      if (p.dash && p.dash.length) s += ` stroke-dasharray="${p.dash.join(' ')}"`;
    }
    if (p.opacity != null && p.opacity !== 1) s += ` opacity="${p.opacity}"`;
    return s;
  };
  return prims.map((p) => {
    if (p.t === 'circle') return `<circle cx="${f(p.x + ox)}" cy="${f(p.y + oy)}" r="${f(p.r)}" ${style(p)}/>`;
    if (p.t === 'ellipse') return `<ellipse cx="0" cy="0" rx="${f(p.rx)}" ry="${f(p.ry)}" transform="translate(${f(p.x + ox)} ${f(p.y + oy)}) rotate(${f(((p.rot || 0) * 180) / Math.PI)})" ${style(p)}/>`;
    if (p.t === 'poly') return `<path d="${pathD(p.pts.map((q) => ({ x: q.x + ox, y: q.y + oy })), p.close)}" ${style(p)}/>`;
    if (p.t === 'bez') {
      let d = `M${f(p.segs[0].p0.x + ox)} ${f(p.segs[0].p0.y + oy)}`;
      for (const s of p.segs) d += `C${f(s.c1.x + ox)} ${f(s.c1.y + oy)} ${f(s.c2.x + ox)} ${f(s.c2.y + oy)} ${f(s.p1.x + ox)} ${f(s.p1.y + oy)}`;
      if (p.close) d += 'Z';
      return `<path d="${d}" ${style(p)}/>`;
    }
    return '';
  }).join('');
}

// ---------- point-editing controls ----------
function pointPosition(i) {
  return function (dim, finalMatrix, obj) {
    const p = obj.pts[i];
    if (!p) return { x: 0, y: 0 };
    // fabric's finalMatrix has the zoom divided out, so build the full matrix ourselves
    const vpt = obj.canvas ? obj.canvas.viewportTransform : fabric.iMatrix;
    return util.transformPoint({ x: p.x - obj.width / 2, y: p.y - obj.height / 2 }, util.multiplyTransformMatrices(vpt, obj.calcTransformMatrix()));
  };
}

function renderPointControl(ctx, left, top, styleOverride, obj) {
  const isEnd = this.pointIndex === 0 || this.pointIndex === obj.pts.length - 1;
  ctx.save();
  ctx.beginPath();
  ctx.arc(left, top, isEnd ? 6 : 5, 0, Math.PI * 2);
  ctx.fillStyle = isEnd ? '#ffffff' : '#e7f0ff';
  ctx.strokeStyle = '#2f6fdf';
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function pointAction(i) {
  return function (eventData, transform, x, y) {
    const obj = transform.target;
    const abs = obj.getAbsPoints();
    let p = { x, y };
    if (eventData.shiftKey && abs.length > 1) {
      // constrain to 0/45/90 degrees relative to neighbour
      const nb = abs[i === 0 ? 1 : i - 1];
      const dx = p.x - nb.x, dy = p.y - nb.y;
      const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
      const len = Math.hypot(dx, dy);
      p = { x: nb.x + Math.cos(ang) * len, y: nb.y + Math.sin(ang) * len };
    }
    abs[i] = p;
    if (obj.type === 'connector' && (i === 0 || i === abs.length - 1)) {
      const key = i === 0 ? 'attachStart' : 'attachEnd';
      const tgt = obj.canvas && obj.canvas.__findAttachTarget ? obj.canvas.__findAttachTarget(p, obj) : null;
      obj.canvas.__attachHover = tgt;
      if (tgt) {
        obj[key] = makeAttachment(tgt, p);
        abs[i] = resolveAttachment(obj[key], tgt, abs[i === 0 ? 1 : abs.length - 2]);
      } else obj[key] = null;
    }
    obj.setAbsPoints(abs);
    return true;
  };
}

function buildPointControls(obj) {
  const controls = {};
  obj.pts.forEach((_, i) => {
    const c = new fabric.Control({
      positionHandler: pointPosition(i),
      actionHandler: pointAction(i),
      actionName: 'modifyPoint',
      cursorStyle: 'crosshair',
      render: renderPointControl,
      sizeX: 14,
      sizeY: 14,
    });
    c.pointIndex = i;
    controls['p' + i] = c;
  });
  obj.controls = controls;
}

// ---------- attachments ----------
function makeAttachment(target, p) {
  const inv = util.invertTransform(target.calcTransformMatrix());
  const l = util.transformPoint(p, inv);
  const u = l.x / (target.width || 1), v = l.y / (target.height || 1);
  const float = Math.abs(u) < 0.22 && Math.abs(v) < 0.22;
  return { id: target.uid, u: Math.max(-0.5, Math.min(0.5, u)), v: Math.max(-0.5, Math.min(0.5, v)), float };
}

function resolveAttachment(att, target, other) {
  const m = target.calcTransformMatrix();
  if (!att.float || !other) return util.transformPoint({ x: att.u * target.width, y: att.v * target.height }, m);
  // floating: point on the target's box boundary facing `other`
  const inv = util.invertTransform(m);
  const o = util.transformPoint(other, inv);
  const len = Math.hypot(o.x, o.y) || 1;
  const dx = o.x / len, dy = o.y / len;
  const hw = target.width / 2, hh = target.height / 2;
  const boxy = /^(rect|textbox|i-text|text|image)$/.test(target.type) || (target.meta && target.meta.kind === 'upload' && target.type === 'image');
  // boxes: hit the bounding box; icons and round things: hit the inscribed ellipse (closer to the drawn shape)
  const t = boxy
    ? Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity)
    : 0.92 / Math.sqrt((dx / hw) ** 2 + (dy / hh) ** 2);
  const gap = 4 / Math.max(Math.abs(target.scaleX), 0.01);
  return util.transformPoint({ x: dx * (t + gap), y: dy * (t + gap) }, m);
}

// ---------- base class ----------
const PointObject = fabric.util.createClass(fabric.Object, {
  pts: null,
  objectCaching: false,
  perPixelTargetFind: true,
  strokeUniform: true,
  lockScalingFlip: true,
  hasBorders: true,
  borderDashArray: [4, 4],
  padding: 0,
  margin: 6,

  initialize(options = {}) {
    this.callSuper('initialize', options);
    const abs = options.absPts || null;
    if (abs) this.setAbsPoints(abs);
    else {
      this.pts = (options.pts || []).map((p) => ({ x: p.x, y: p.y }));
      this._prims = null;
    }
    buildPointControls(this);
  },

  getAbsPoints() {
    const m = this.calcTransformMatrix();
    return this.pts.map((p) => util.transformPoint({ x: p.x - this.width / 2, y: p.y - this.height / 2 }, m));
  },

  extraMargin() { return this.margin; },

  setAbsPoints(abs) {
    const mg = this.extraMargin();
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of abs) { minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); }
    // curves can bulge past the points: include sampled bounds
    const s = this.sampleAbs ? this.sampleAbs(abs) : null;
    if (s) for (const p of s) { minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y); }
    const w = maxX - minX + mg * 2, h = maxY - minY + mg * 2;
    const left = minX - mg, top = minY - mg;
    this.set({ angle: 0, scaleX: 1, scaleY: 1, skewX: 0, skewY: 0, flipX: false, flipY: false, width: w, height: h });
    this.setPositionByOrigin(new fabric.Point(left + w / 2, top + h / 2), 'center', 'center');
    this.pts = abs.map((p) => ({ x: p.x - left, y: p.y - top }));
    this._prims = null;
    if (this.controls && Object.keys(this.controls).length !== this.pts.length) buildPointControls(this);
    this.setCoords();
  },

  // Bake scale / rotation into the points (after a group transform)
  normalize() {
    if (this.group) return;
    const id = this.angle === 0 && this.scaleX === 1 && this.scaleY === 1 && !this.skewX && !this.skewY && !this.flipX && !this.flipY;
    if (id) return;
    const k = Math.sqrt(Math.abs(this.scaleX * this.scaleY));
    const abs = this.getAbsPoints();
    if (this.type === 'polymer') this.size = (this.size || 20) * k;
    this.setAbsPoints(abs);
  },

  _render(ctx) {
    if (!this._prims) this._prims = this.buildPrims();
    drawPrims(ctx, this._prims, -this.width / 2, -this.height / 2);
  },

  toSVG(reviver) {
    if (!this._prims) this._prims = this.buildPrims();
    const m = this.calcTransformMatrix();
    const tr = `matrix(${m.map((v) => (+v).toFixed(4)).join(' ')})`;
    const body = primsToSVG(this._prims, -this.width / 2, -this.height / 2);
    const op = this.opacity !== 1 ? ` opacity="${this.opacity}"` : '';
    const markup = `<g transform="${tr}"${op}>${body}</g>\n`;
    return reviver ? reviver(markup) : markup;
  },

  set(key, value) {
    this.callSuper('set', key, value);
    this._prims = null;
    return this;
  },
});

// ---------- Connector ----------
fabric.Connector = fabric.util.createClass(PointObject, {
  type: 'connector',
  stroke: '#33475b',
  strokeWidth: 3,
  fill: null,
  route: 'straight', // straight | curved | elbow
  headStart: 'none', // none | arrow | open | bar | circle | diamond | square
  headEnd: 'arrow',
  headScale: 1,
  dash: 'solid', // solid | dashed | dotted
  attachStart: null,
  attachEnd: null,
  lockRotation: true,
  lockScalingX: true,
  lockScalingY: true,
  hasControls: true,

  extraMargin() { return Math.max(8, this.headSize() + this.strokeWidth); },
  headSize() { return Math.max(9, this.strokeWidth * 3.2) * (this.headScale || 1); },

  sampleAbs(abs) {
    if (this.route === 'straight') return null;
    return sampler(abs, { route: this.route }).poly;
  },

  buildPrims() {
    const pts = this.pts;
    if (pts.length < 2) return [];
    const S = sampler(pts, { route: this.route });
    const hs = this.headSize();
    const sw = this.strokeWidth;
    const col = this.stroke;
    const dash = this.dash === 'dashed' ? [sw * 3, sw * 2.2] : this.dash === 'dotted' ? [0.1, sw * 2] : null;
    const prims = [];
    const trimFor = (h) => (h === 'arrow' ? hs * 0.8 : h === 'diamond' ? hs * 0.9 : h === 'circle' || h === 'square' ? hs * 0.45 : 0);
    const t0 = Math.min(trimFor(this.headStart), S.total / 2), t1 = Math.min(trimFor(this.headEnd), S.total / 2);
    // trimmed line
    const line = [];
    const step = Math.max(1, S.total / 400);
    if (this.route === 'curved' && pts.length > 2) {
      for (let s = t0; s < S.total - t1; s += step) line.push(S.at(s));
      line.push(S.at(S.total - t1));
    } else {
      // keep corners exact for polylines
      line.push(S.at(t0));
      let acc = 0;
      for (let i = 1; i < S.poly.length - 1; i++) {
        acc += Math.hypot(S.poly[i].x - S.poly[i - 1].x, S.poly[i].y - S.poly[i - 1].y);
        if (acc > t0 && acc < S.total - t1) line.push(S.poly[i]);
      }
      line.push(S.at(S.total - t1));
    }
    prims.push({ t: 'poly', pts: line, stroke: col, sw, dash, cap: this.dash === 'dotted' ? 'round' : 'butt' });
    const head = (type, at, ang) => {
      if (!type || type === 'none') return;
      const c = Math.cos(ang), s = Math.sin(ang);
      const P = (fx, fy) => ({ x: at.x + fx * c - fy * s, y: at.y + fx * s + fy * c });
      const w = hs * 0.55;
      if (type === 'arrow') prims.push({ t: 'poly', pts: [P(0, 0), P(-hs, -w), P(-hs * 0.78, 0), P(-hs, w)], close: true, fill: col, stroke: col, sw: Math.min(sw, 2) });
      else if (type === 'open') prims.push({ t: 'poly', pts: [P(-hs, -w), P(0, 0), P(-hs, w)], stroke: col, sw });
      else if (type === 'bar') prims.push({ t: 'poly', pts: [P(0, -w * 1.15), P(0, w * 1.15)], stroke: col, sw: sw * 1.4, cap: 'butt' });
      else if (type === 'circle') prims.push({ t: 'circle', x: P(-hs * 0.45, 0).x, y: P(-hs * 0.45, 0).y, r: hs * 0.45, fill: col });
      else if (type === 'square') prims.push({ t: 'poly', pts: [P(0, -hs * 0.45), P(-hs * 0.9, -hs * 0.45), P(-hs * 0.9, hs * 0.45), P(0, hs * 0.45)], close: true, fill: col });
      else if (type === 'diamond') prims.push({ t: 'poly', pts: [P(0, 0), P(-hs * 0.55, -w * 0.8), P(-hs * 1.1, 0), P(-hs * 0.55, w * 0.8)], close: true, fill: col, stroke: col, sw: 1 });
    };
    const e = S.at(S.total), eb = S.at(Math.max(0, S.total - Math.min(hs, S.total / 2)));
    head(this.headEnd, e, Math.atan2(e.y - eb.y, e.x - eb.x));
    const b = S.at(0), bb = S.at(Math.min(hs, S.total / 2));
    head(this.headStart, b, Math.atan2(b.y - bb.y, b.x - bb.x));
    return prims;
  },

  toObject(props) {
    return util.object.extend(this.callSuper('toObject', props), {
      pts: this.pts, route: this.route, headStart: this.headStart, headEnd: this.headEnd,
      headScale: this.headScale, dash: this.dash, attachStart: this.attachStart, attachEnd: this.attachEnd,
    });
  },
});
fabric.Connector.fromObject = function (o, cb) {
  const obj = new fabric.Connector(o);
  cb && cb(obj);
  return obj;
};

// ---------- Polymer (pattern brush) ----------
const POLYMER_KINDS = {
  bilayer: { label: 'Lipid bilayer', size: 34, colors: ['#f6b26b', '#d9a066', '#fde9d3'] },
  monolayer: { label: 'Lipid monolayer', size: 20, colors: ['#f6b26b', '#d9a066', '#fde9d3'] },
  membrane: { label: 'Simple membrane', size: 18, colors: ['#f4c7a1', '#d48a5a', '#fbe3d1'] },
  dna: { label: 'DNA double helix', size: 30, colors: ['#4f86c6', '#e0726b', '#f2c14e'] },
  rna: { label: 'RNA strand', size: 18, colors: ['#e58a2f', '#7cc27a', '#4f86c6'] },
  actin: { label: 'Actin filament', size: 18, colors: ['#e07a7a', '#f2a5a5', '#a84848'] },
  microtubule: { label: 'Microtubule', size: 26, colors: ['#7cc27a', '#b9e3a5', '#3f8a3c'] },
  beads: { label: 'Peptide / bead chain', size: 16, colors: ['#8cc0e8', '#f2c14e', '#3d7cb8'] },
  collagen: { label: 'Collagen fibre', size: 18, colors: ['#e9a6c8', '#f5d0e2', '#b35d91'] },
  wave: { label: 'Wavy line', size: 16, colors: ['#33475b', '#33475b', '#33475b'] },
};

fabric.Polymer = fabric.util.createClass(PointObject, {
  type: 'polymer',
  kind: 'bilayer',
  size: 34,
  spacing: 1,
  closed: false,
  colors: null,
  outline: true,
  stroke: null,
  fill: null,
  lockRotation: false,

  initialize(options = {}) {
    if (!options.colors) options.colors = (POLYMER_KINDS[options.kind || 'bilayer'] || POLYMER_KINDS.bilayer).colors.slice();
    this.callSuper('initialize', options);
  },
  extraMargin() { return (this.size || 20) * 0.75 + 4; },
  sampleAbs(abs) { return sampler(abs, { closed: this.closed }).poly; },

  buildPrims() {
    const pts = this.pts;
    if (pts.length < 2) return [];
    const S = sampler(pts, { closed: this.closed && pts.length > 2 });
    const T = this.size, [c1, c2, c3] = this.colors || POLYMER_KINDS[this.kind].colors;
    const out = [];
    const L = S.total;
    const ol = this.outline ? shade(c1, -0.35) : null;
    const N = (p, d) => ({ x: p.x - Math.sin(p.a) * d, y: p.y + Math.cos(p.a) * d });
    const sp = Math.max(0.3, this.spacing || 1);
    const along = (d, fn) => {
      const n = Math.max(1, Math.round(L / (d * sp)));
      const step = L / n;
      const count = this.closed ? n : n + 1;
      for (let k = 0; k < count; k++) fn(S.at(k * step), k, k * step);
    };
    const kind = this.kind;
    if (kind === 'bilayer' || kind === 'monolayer') {
      const r = T * (kind === 'bilayer' ? 0.15 : 0.24);
      const tail = kind === 'bilayer' ? T / 2 - r * 1.6 : T - r * 2.6;
      const sides = kind === 'bilayer' ? [1, -1] : [-1];
      const off = kind === 'bilayer' ? T / 2 - r : T / 2 - r;
      if (kind === 'bilayer') {
        // core band
        const band = [];
        for (let s = 0; s <= L; s += Math.max(2, L / 300)) band.push(S.at(s));
        out.push({ t: 'poly', pts: band, stroke: c3, sw: T - r * 2.2, cap: 'butt' });
      }
      const heads = [];
      along(r * 2.05, (p) => {
        for (const sd of sides) {
          const h = N(p, sd * off);
          const dirx = -Math.sin(p.a) * -sd, diry = Math.cos(p.a) * -sd;
          for (const lat of [-0.45, 0.45]) {
            const bx = h.x + Math.cos(p.a) * r * lat, by = h.y + Math.sin(p.a) * r * lat;
            const ex = bx + dirx * (tail + r), ey = by + diry * (tail + r);
            const mx = (bx + ex) / 2 + Math.cos(p.a) * r * 0.25 * lat, my = (by + ey) / 2 + Math.sin(p.a) * r * 0.25 * lat;
            out.push({ t: 'poly', pts: [{ x: bx, y: by }, { x: mx, y: my }, { x: ex, y: ey }], stroke: c2, sw: Math.max(1, r * 0.32) });
          }
          heads.push({ t: 'circle', x: h.x, y: h.y, r, fill: c1, stroke: ol, sw: ol ? Math.max(0.8, r * 0.18) : 0 });
        }
      });
      out.push(...heads);
    } else if (kind === 'membrane') {
      const band = [];
      for (let s = 0; s <= L; s += Math.max(2, L / 300)) band.push(S.at(s));
      out.push({ t: 'poly', pts: band, stroke: shade(c2, -0.1), sw: T, cap: 'round', close: this.closed });
      out.push({ t: 'poly', pts: band, stroke: c1, sw: T * 0.78, cap: 'round', close: this.closed });
      out.push({ t: 'poly', pts: band, stroke: c3, sw: T * 0.3, cap: 'round', close: this.closed });
    } else if (kind === 'dna') {
      const lam = T * 3.4, A = T / 2;
      const strand = (ph) => {
        const a = [];
        for (let s = 0; s <= L; s += 2) { const p = S.at(s); a.push({ ...N(p, A * Math.sin((2 * Math.PI * s) / lam + ph)), z: Math.cos((2 * Math.PI * s) / lam + ph) }); }
        return a;
      };
      const s1 = strand(0), s2 = strand(Math.PI);
      // rungs
      const rung = lam / 10;
      for (let s = rung / 2, i = 0; s < L; s += rung, i++) {
        const p = S.at(s);
        const a = N(p, A * Math.sin((2 * Math.PI * s) / lam)), b = N(p, -A * Math.sin((2 * Math.PI * s) / lam));
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        out.push({ t: 'poly', pts: [a, mid], stroke: i % 2 ? c3 : shade(c3, -0.25), sw: Math.max(1.2, T * 0.09), cap: 'butt' });
        out.push({ t: 'poly', pts: [mid, b], stroke: i % 2 ? '#7cc27a' : '#9b7fd1', sw: Math.max(1.2, T * 0.09), cap: 'butt' });
      }
      // draw strands in z-order chunks so they weave
      const chunks = (arr, col) => {
        let cur = [arr[0]], front = arr[0].z > 0;
        const res = [];
        for (let i = 1; i < arr.length; i++) {
          const f = arr[i].z > 0;
          cur.push(arr[i]);
          if (f !== front) { res.push({ pts: cur, front, col }); cur = [arr[i]]; front = f; }
        }
        res.push({ pts: cur, front, col });
        return res;
      };
      const all = chunks(s1, c1).concat(chunks(s2, c2));
      for (const ch of all.filter((c) => !c.front)) out.push({ t: 'poly', pts: ch.pts, stroke: shade(ch.col, -0.2), sw: T * 0.2 });
      for (const ch of all.filter((c) => c.front)) out.push({ t: 'poly', pts: ch.pts, stroke: ch.col, sw: T * 0.22 });
    } else if (kind === 'rna') {
      const lam = T * 2.2, A = T * 0.18;
      const a = [];
      for (let s = 0; s <= L; s += 2) a.push(N(S.at(s), A * Math.sin((2 * Math.PI * s) / lam)));
      const bc = [c2, c3, '#f2c14e', '#e0726b'];
      along(T * 0.55, (p, k, s) => {
        const b = N(p, A * Math.sin((2 * Math.PI * s) / lam));
        const tip = N(p, A * Math.sin((2 * Math.PI * s) / lam) - T * 0.6);
        out.push({ t: 'poly', pts: [b, tip], stroke: bc[k % 4], sw: Math.max(1.5, T * 0.16), cap: 'round' });
      });
      out.push({ t: 'poly', pts: a, stroke: c1, sw: T * 0.22 });
    } else if (kind === 'actin') {
      const r = T * 0.3, lam = r * 2 * 13 / 2;
      const beads = [];
      along(r * 1.7, (p, k, s) => {
        const ph = (2 * Math.PI * s) / lam;
        beads.push({ z: Math.cos(ph), t: 'circle', ...N(p, Math.sin(ph) * T * 0.22 + (k % 2 ? 1 : -1) * r * 0.75), r, fill: k % 2 ? c1 : c2, stroke: c3, sw: Math.max(0.8, r * 0.15) });
      });
      beads.sort((a, b) => a.z - b.z).forEach((b) => out.push(b));
    } else if (kind === 'microtubule') {
      const r = T / 6.5;
      const band = [];
      for (let s = 0; s <= L; s += Math.max(2, L / 300)) band.push(S.at(s));
      out.push({ t: 'poly', pts: band, stroke: shade(c3, 0.55), sw: T, cap: 'butt' });
      along(r * 2.05, (p, k) => {
        for (let lane = -2; lane <= 2; lane++) {
          const q = N(p, lane * r * 1.15);
          const alt = (k + lane) % 2 === 0;
          out.push({ t: 'circle', x: q.x, y: q.y, r: r * 0.98, fill: alt ? c1 : c2, stroke: c3, sw: Math.max(0.7, r * 0.14) });
        }
      });
    } else if (kind === 'beads') {
      const r = T / 2;
      const line = [];
      for (let s = 0; s <= L; s += 3) line.push(S.at(s));
      out.push({ t: 'poly', pts: line, stroke: c3, sw: Math.max(1, T * 0.12), close: this.closed });
      along(r * 2.3, (p, k) => out.push({ t: 'circle', x: p.x, y: p.y, r, fill: k % 2 ? c1 : c2, stroke: c3, sw: Math.max(0.8, r * 0.14) }));
    } else if (kind === 'collagen') {
      const lam = T * 2.6;
      for (let j = 0; j < 3; j++) {
        const a = [];
        for (let s = 0; s <= L; s += 2) a.push(N(S.at(s), (T / 2.4) * Math.sin((2 * Math.PI * s) / lam + (j * 2 * Math.PI) / 3)));
        out.push({ t: 'poly', pts: a, stroke: [c1, c2, c3][j], sw: T * 0.24 });
      }
    } else if (kind === 'wave') {
      const lam = T * 2, a = [];
      for (let s = 0; s <= L; s += 1.5) a.push(N(S.at(s), (T / 3) * Math.sin((2 * Math.PI * s) / lam)));
      out.push({ t: 'poly', pts: a, stroke: c1, sw: Math.max(1.5, T * 0.14) });
    }
    return out;
  },

  toObject(props) {
    return util.object.extend(this.callSuper('toObject', props), {
      pts: this.pts, kind: this.kind, size: this.size, spacing: this.spacing, closed: this.closed, colors: this.colors, outline: this.outline,
    });
  },
});
fabric.Polymer.fromObject = function (o, cb) {
  const obj = new fabric.Polymer(o);
  cb && cb(obj);
  return obj;
};

export { POLYMER_KINDS, makeAttachment, resolveAttachment, buildPointControls, shade, sampler };
