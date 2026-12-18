/* global fabric */
import { PROJECT_VERSION, migrateProject } from './project.js';
import { trackEdits } from './access.js';
import { resolveAttachment, buildPointControls } from './pathobjects.js';

export const SAVE_PROPS = ['uid', 'meta', 'name', 'iconColors', 'selectable', 'evented', 'lockMovementX', 'lockMovementY', 'lockRotation', 'lockScalingX', 'lockScalingY', 'hasControls', 'locked', 'hiddenLayer'];

fabric.Object.prototype.set({
  transparentCorners: false,
  cornerColor: '#ffffff',
  cornerStrokeColor: '#2f6fdf',
  borderColor: '#2f6fdf',
  cornerStyle: 'circle',
  cornerSize: 10,
  padding: 2,
  borderScaleFactor: 1.5,
});
fabric.Textbox.prototype.set({ cursorColor: '#2f6fdf', editingBorderColor: '#2f6fdf' });

let uidCounter = Date.now() % 1e6;
export const newUid = () => 'o' + (uidCounter++).toString(36) + Math.random().toString(36).slice(2, 5);

export class Editor extends EventTarget {
  constructor(el, host) {
    super();
    this.host = host;
    this.canvas = new fabric.Canvas(el, {
      preserveObjectStacking: true,
      stopContextMenu: true,
      fireRightClick: true,
      targetFindTolerance: 6,
      selectionColor: 'rgba(47,111,223,0.08)',
      selectionBorderColor: '#2f6fdf',
      selectionLineWidth: 1,
      uniformScaling: true,
      enableRetinaScaling: true,
    });
    this.artboard = { width: 1200, height: 800, background: '#ffffff' };
    this.grid = { show: false, size: 20, snap: false };
    this.smartGuides = true;
    this.history = [];
    this.future = [];
    this._muted = 0;
    this._guides = [];
    this.clipboard = null;
    this.mode = 'select';
    this._setup();
    this.resize();
    new ResizeObserver(() => this.resize()).observe(host);
  }

  // ---------- setup ----------
  _setup() {
    const c = this.canvas;
    c.on('before:render', (e) => this._drawArtboard(e.ctx || c.contextContainer));
    c.on('after:render', () => this._drawOverlay());
    c.on('object:added', (e) => {
      if (!e.target.uid) e.target.uid = newUid();
      this._changed('add');
    });
    c.on('object:removed', () => this._changed('remove'));
    c.on('object:modified', (e) => {
      const t = e.target;
      if (t && (t.type === 'connector' || t.type === 'polymer')) t.normalize();
      if (t && t.type === 'activeSelection') { /* children normalised when selection ends */ }
      this.canvas.__attachHover = null;
      this.updateAttachments();
      this._changed('modify');
    });
    c.on('object:moving', (e) => { this._snap(e.target); this.updateAttachments(e.target); });
    c.on('object:scaling', (e) => this.updateAttachments(e.target));
    c.on('object:rotating', (e) => {
      if (e.e && e.e.shiftKey) e.target.set('angle', Math.round(e.target.angle / 15) * 15);
      this.updateAttachments(e.target);
    });
    c.on('mouse:up', () => { this._guides = []; this.canvas.__attachHover = null; c.requestRenderAll(); });
    c.on('selection:created', () => this._selChanged());
    c.on('selection:updated', () => this._selChanged());
    c.on('selection:cleared', (e) => {
      for (const o of e.deselected || []) if (o.type === 'connector' || o.type === 'polymer') o.normalize();
      this.updateAttachments();
      this._selChanged();
    });
    c.on('text:changed', () => this._changed('text'));
    c.on('mouse:dblclick', (e) => this._dblclick(e));
    c.__findAttachTarget = (p, self) => this.findAttachTarget(p, self);

    // zoom & pan
    c.on('mouse:wheel', (opt) => {
      const e = opt.e;
      e.preventDefault();
      e.stopPropagation();
      if (e.ctrlKey || e.metaKey) {
        let zoom = c.getZoom() * Math.pow(0.996, e.deltaY);
        zoom = Math.min(20, Math.max(0.05, zoom));
        c.zoomToPoint({ x: e.offsetX, y: e.offsetY }, zoom);
      } else {
        const v = c.viewportTransform;
        v[4] -= e.shiftKey ? e.deltaY : e.deltaX;
        v[5] -= e.shiftKey ? 0 : e.deltaY;
        c.setViewportTransform(v);
      }
      this._emit('zoom');
    });
    c.on('mouse:down', (opt) => {
      const e = opt.e.changedTouches?.[0] || opt.e;
      if (this._spaceDown || e.button === 1 || this.mode === 'pan') {
        this._panning = { x: e.clientX, y: e.clientY };
        c.selection = false;
        c.setCursor('grabbing');
        return;
      }
      if (this.mode !== 'select' && this._toolDown) this._toolDown(opt);
    });
    c.on('mouse:move', (opt) => {
      if (this._panning) {
        const e = opt.e.changedTouches?.[0] || opt.e, v = c.viewportTransform;
        v[4] += e.clientX - this._panning.x;
        v[5] += e.clientY - this._panning.y;
        this._panning = { x: e.clientX, y: e.clientY };
        c.setViewportTransform(v);
        return;
      }
      if (this.mode !== 'select' && this._toolMove) this._toolMove(opt);
    });
    c.on('mouse:up', (opt) => {
      if (this._panning) {
        this._panning = null;
        c.selection = this.mode === 'select';
        this._emit('zoom');
        return;
      }
      if (this.mode !== 'select' && this._toolUp) this._toolUp(opt);
    });
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && !this._isTyping(e) && !e.target.closest('button, dialog, summary')) { this._spaceDown = true; c.defaultCursor = 'grab'; e.preventDefault(); }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space') { this._spaceDown = false; c.defaultCursor = 'default'; }
    });
  }

  _isTyping(e) {
    const t = e.target;
    const a = this.canvas.getActiveObject();
    return (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) || (a && a.isEditing);
  }

  _emit(name, detail) { this.dispatchEvent(new CustomEvent(name, { detail })); }
  _selChanged() { this._emit('selection'); }

  resize() {
    const r = this.host.getBoundingClientRect();
    this.canvas.setDimensions({ width: Math.max(100, r.width), height: Math.max(100, r.height) });
    if (!this._fitted) { this.zoomToFit(); this._fitted = true; }
    this.canvas.requestRenderAll();
  }

  // ---------- artboard ----------
  setArtboard({ width, height, background }) {
    if (width) this.artboard.width = Math.round(width);
    if (height) this.artboard.height = Math.round(height);
    if (background !== undefined) this.artboard.background = background;
    this.canvas.requestRenderAll();
    this._changed('artboard');
    this._emit('artboard');
  }

  _drawArtboard(ctx) {
    const v = this.canvas.viewportTransform;
    const { width, height, background } = this.artboard;
    const exporting = !this.canvas.interactive;
    if (exporting && (background === 'transparent' || this._exportTransparent)) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const rs = this.canvas.getRetinaScaling ? this.canvas.getRetinaScaling() : 1;
    ctx.scale(rs, rs);
    ctx.transform(v[0], v[1], v[2], v[3], v[4], v[5]);
    if (!exporting) {
      ctx.shadowColor = 'rgba(15,30,50,0.18)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 2;
    }
    if (background === 'transparent') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.shadowColor = 'transparent';
      const s = 12;
      ctx.fillStyle = '#eef0f3';
      for (let y = 0; y < height; y += s) for (let x = (y / s) % 2 ? s : 0; x < width; x += s * 2) ctx.fillRect(x, y, Math.min(s, width - x), Math.min(s, height - y));
    } else {
      ctx.fillStyle = background || '#ffffff';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.shadowColor = 'transparent';
    if (this.grid.show && !exporting) {
      ctx.strokeStyle = 'rgba(47,111,223,0.12)';
      ctx.lineWidth = 1 / v[0];
      ctx.beginPath();
      for (let x = this.grid.size; x < width; x += this.grid.size) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
      for (let y = this.grid.size; y < height; y += this.grid.size) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawOverlay() {
    const c = this.canvas;
    const ctx = c.contextTop;
    if (!ctx) return;
    c.clearContext(ctx);
    const v = c.viewportTransform;
    ctx.save();
    const rs = c.getRetinaScaling ? c.getRetinaScaling() : 1;
    ctx.setTransform(rs, 0, 0, rs, 0, 0);
    ctx.transform(v[0], v[1], v[2], v[3], v[4], v[5]);
    if (this._guides.length) {
      ctx.strokeStyle = '#ff3d7f';
      ctx.lineWidth = 1 / v[0];
      ctx.setLineDash([4 / v[0], 3 / v[0]]);
      ctx.beginPath();
      for (const g of this._guides) {
        if (g.x != null) { ctx.moveTo(g.x, g.y1); ctx.lineTo(g.x, g.y2); }
        else { ctx.moveTo(g.x1, g.y); ctx.lineTo(g.x2, g.y); }
      }
      ctx.stroke();
    }
    const h = c.__attachHover;
    if (h) {
      const b = h.getBoundingRect(true, true);
      ctx.setLineDash([]);
      ctx.strokeStyle = '#2fbf71';
      ctx.lineWidth = 2 / v[0];
      ctx.strokeRect(b.left - 3, b.top - 3, b.width + 6, b.height + 6);
    }
    if (this._toolPreview) this._toolPreview(ctx, v[0]);
    ctx.restore();
  }

  zoomToFit(pad = 40) {
    const c = this.canvas;
    const W = c.getWidth(), H = c.getHeight();
    const z = Math.min((W - pad * 2) / this.artboard.width, (H - pad * 2) / this.artboard.height);
    c.setViewportTransform([z, 0, 0, z, (W - this.artboard.width * z) / 2, (H - this.artboard.height * z) / 2]);
    this._emit('zoom');
  }

  setZoom(z) {
    const c = this.canvas;
    c.zoomToPoint({ x: c.getWidth() / 2, y: c.getHeight() / 2 }, Math.min(20, Math.max(0.05, z)));
    this._emit('zoom');
  }

  // centre of the visible part of the artboard, in scene coords
  viewCenter() {
    const c = this.canvas, v = c.viewportTransform;
    const x = (c.getWidth() / 2 - v[4]) / v[0], y = (c.getHeight() / 2 - v[5]) / v[3];
    return {
      x: Math.min(Math.max(x, 40), this.artboard.width - 40),
      y: Math.min(Math.max(y, 40), this.artboard.height - 40),
    };
  }

  screenToScene(clientX, clientY) {
    const r = this.canvas.upperCanvasEl.getBoundingClientRect();
    const v = this.canvas.viewportTransform;
    return { x: (clientX - r.left - v[4]) / v[0], y: (clientY - r.top - v[5]) / v[3] };
  }

  // ---------- snapping & guides ----------
  _snap(t) {
    this._guides = [];
    if (!t) return;
    const z = this.canvas.getZoom();
    if (this.grid.snap) {
      const g = this.grid.size;
      const b = t.getBoundingRect(true, true);
      t.set({ left: t.left + Math.round(b.left / g) * g - b.left, top: t.top + Math.round(b.top / g) * g - b.top });
      t.setCoords();
      return;
    }
    if (!this.smartGuides) return;
    const tol = 6 / z;
    const b = t.getBoundingRect(true, true);
    const xs = [b.left, b.left + b.width / 2, b.left + b.width];
    const ys = [b.top, b.top + b.height / 2, b.top + b.height];
    const candX = [0, this.artboard.width / 2, this.artboard.width];
    const candY = [0, this.artboard.height / 2, this.artboard.height];
    const others = this.canvas.getObjects().filter((o) => o !== t && o.visible && !(t._objects && t._objects.includes(o)) && o.type !== 'connector');
    const near = others.filter((o) => { const r = o.getBoundingRect(true, true); return Math.abs(r.left - b.left) < 1500 && Math.abs(r.top - b.top) < 1500; }).slice(0, 150);
    for (const o of near) {
      const r = o.getBoundingRect(true, true);
      candX.push(r.left, r.left + r.width / 2, r.left + r.width);
      candY.push(r.top, r.top + r.height / 2, r.top + r.height);
    }
    let bestX = null, bestY = null;
    for (const cx of candX) for (const x of xs) { const d = cx - x; if (Math.abs(d) < tol && (!bestX || Math.abs(d) < Math.abs(bestX.d))) bestX = { d, at: cx }; }
    for (const cy of candY) for (const y of ys) { const d = cy - y; if (Math.abs(d) < tol && (!bestY || Math.abs(d) < Math.abs(bestY.d))) bestY = { d, at: cy }; }
    if (bestX) { t.left += bestX.d; this._guides.push({ x: bestX.at, y1: -5000, y2: 5000 }); }
    if (bestY) { t.top += bestY.d; this._guides.push({ y: bestY.at, x1: -5000, x2: 5000 }); }
    if (bestX || bestY) t.setCoords();
  }

  // ---------- connectors attached to objects ----------
  findAttachTarget(p, self) {
    const objs = this.canvas.getObjects();
    for (let i = objs.length - 1; i >= 0; i--) {
      const o = objs[i];
      if (o === self || o.type === 'connector' || !o.visible || o.hiddenLayer) continue;
      if (o.containsPoint(new fabric.Point(p.x, p.y), null, true, true)) return o;
    }
    return null;
  }

  updateAttachments(moved) {
    const objs = this.canvas.getObjects();
    const conns = objs.filter((o) => o.type === 'connector' && (o.attachStart || o.attachEnd) && !o.group);
    if (!conns.length) return;
    const byId = new Map(objs.map((o) => [o.uid, o]));
    for (const cn of conns) {
      const s = cn.attachStart && byId.get(cn.attachStart.id);
      const e = cn.attachEnd && byId.get(cn.attachEnd.id);
      if (cn.attachStart && !s) cn.attachStart = null;
      if (cn.attachEnd && !e) cn.attachEnd = null;
      if (!s && !e) continue;
      if (moved && moved !== s && moved !== e && !(moved._objects && (moved._objects.includes(s) || moved._objects.includes(e)))) continue;
      const abs = cn.getAbsPoints();
      const n = abs.length;
      if (s) abs[0] = resolveAttachment(cn.attachStart, s, abs[1]);
      if (e) abs[n - 1] = resolveAttachment(cn.attachEnd, e, abs[n - 2]);
      if (s && cn.attachStart.float) abs[0] = resolveAttachment(cn.attachStart, s, abs[1]);
      cn.setAbsPoints(abs);
    }
    this.canvas.requestRenderAll();
  }

  // double-click on a connector/polymer adds a point; on a group (icon) does nothing special
  _dblclick(opt) {
    const t = opt.target;
    if (!t || (t.type !== 'connector' && t.type !== 'polymer')) return;
    const p = this.canvas.getPointer(opt.e);
    const abs = t.getAbsPoints();
    // find nearest segment
    let best = 0, bd = Infinity;
    for (let i = 0; i < abs.length - 1; i++) {
      const a = abs[i], b = abs[i + 1];
      const l2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2 || 1;
      const u = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l2));
      const d = Math.hypot(a.x + u * (b.x - a.x) - p.x, a.y + u * (b.y - a.y) - p.y);
      if (d < bd) { bd = d; best = i; }
    }
    abs.splice(best + 1, 0, { x: p.x, y: p.y });
    t.setAbsPoints(abs);
    buildPointControls(t);
    this.canvas.requestRenderAll();
    this._changed('modify');
  }

  // ---------- history ----------
  toJSON() {
    const json = this.canvas.toJSON(SAVE_PROPS);
    return { app: 'BioSketcher', version: PROJECT_VERSION, title: this.getTitle?.(), artboard: { ...this.artboard }, canvas: json };
  }

  async loadJSON(data, { keepHistory = false } = {}) {
    const project = migrateProject(data);
    function check(o) {
      const klass = fabric.util.getKlass(o.type);
      if (!klass?.fromObject) throw new Error('Unsupported object type ' + o.type);
      if (o.objects) o.objects.forEach(check);
      if (o.clipPath) check(o.clipPath);
    }
    project.canvas.objects.forEach(check);
    this._muted++;
    try {
      await new Promise(resolve => this.canvas.loadFromJSON(project.canvas, resolve));
      this.artboard = project.artboard;
      if (project.title) this._emit('title', project.title);
      for (const o of this.canvas.getObjects()) {
        if (o.type === 'connector' || o.type === 'polymer') buildPointControls(o);
      }
      this.canvas.renderAll();
    } finally { this._muted--; }
    const restored = this.toJSON();
    trackEdits(this, restored.canvas.objects, true);
    if (!keepHistory) { this.history = [JSON.stringify(restored)]; this.future = []; }
    this._emit('changed');
    this._emit('artboard');
  }

  // Adds and removes get their own undo step at once; edits are batched for 250 ms. A pending
  // snapshot is never pushed later by a newer change, or quick steps would merge into one.
  _changed(reason) {
    if (this._muted) return;
    const delay = reason === 'add' || reason === 'remove' ? 0 : 250;
    const due = performance.now() + delay;
    if (this._histTimer && this._histDue <= due) {
      clearTimeout(this._histLate);
      this._histLate = setTimeout(() => this.snapshot(), delay);
    } else {
      clearTimeout(this._histTimer);
      this._histDue = due;
      this._histTimer = setTimeout(() => { this._histTimer = null; this.snapshot(); }, delay);
    }
    this._emit('changed', reason);
  }

  // record any pending edit as its own step (called before adding an object)
  flushHistory() {
    if (!this._histTimer && !this._histLate) return;
    clearTimeout(this._histTimer); clearTimeout(this._histLate);
    this._histTimer = this._histLate = null;
    this.snapshot();
  }

  snapshot() {
    if (this._muted) return;
    const data = this.toJSON();
    trackEdits(this, data.canvas.objects);
    const s = JSON.stringify(data);
    if (this.history[this.history.length - 1] === s) return;
    this.history.push(s);
    // Bound retained snapshots for projects with several embedded images.
    let bytes = 0;
    for (let i = this.history.length - 1; i >= 0; i--) {
      bytes += this.history[i].length * 2;
      if (this.history.length - i > 60 || (bytes > 96000000 && i < this.history.length - 2)) {
        this.history.splice(0, i + 1);
        break;
      }
    }
    this.future = [];
    this._emit('history');
  }

  async undo() {
    this.flushHistory();
    if (this.history.length < 2) return;
    this.future.push(this.history.pop());
    await this.loadJSON(JSON.parse(this.history[this.history.length - 1]), { keepHistory: true });
    this._emit('history');
  }

  async redo() {
    this.flushHistory();
    if (!this.future.length) return;
    const s = this.future.pop();
    this.history.push(s);
    await this.loadJSON(JSON.parse(s), { keepHistory: true });
    this._emit('history');
  }

  // ---------- object helpers ----------
  add(obj, { select = true, center = false, at = null } = {}) {
    this.flushHistory();
    if (!obj.uid) obj.uid = newUid();
    if (center || at) {
      const p = at || this.viewCenter();
      obj.setPositionByOrigin(new fabric.Point(p.x, p.y), 'center', 'center');
    }
    this.canvas.add(obj);
    obj.setCoords();
    if (select) this.canvas.setActiveObject(obj);
    if (!this._muted) this.canvas.requestRenderAll();
    return obj;
  }

  selected() {
    const a = this.canvas.getActiveObject();
    if (!a) return [];
    return a.type === 'activeSelection' ? a.getObjects() : [a];
  }

  deleteSelected() {
    const a = this.canvas.getActiveObject();
    if (!a || a.isEditing) return;
    const objs = this.selected();
    this.canvas.discardActiveObject();
    this._muted++;
    objs.forEach((o) => this.canvas.remove(o));
    this._muted--;
    this._changed('remove');
    this.canvas.requestRenderAll();
  }

  async copy() {
    const a = this.canvas.getActiveObject();
    if (!a) return;
    this.clipboard = await new Promise((res) => a.clone(res, SAVE_PROPS.concat(['pts', 'route', 'headStart', 'headEnd', 'headScale', 'dash', 'kind', 'size', 'spacing', 'closed', 'colors', 'outline'])));
  }

  async paste(offset = 20) {
    if (!this.clipboard) return;
    const clone = await new Promise((res) => this.clipboard.clone(res, SAVE_PROPS.concat(['pts', 'route', 'headStart', 'headEnd', 'headScale', 'dash', 'kind', 'size', 'spacing', 'closed', 'colors', 'outline'])));
    this.canvas.discardActiveObject();
    clone.set({ left: clone.left + offset, top: clone.top + offset, evented: true });
    this._muted++;
    if (clone.type === 'activeSelection') {
      clone.canvas = this.canvas;
      clone.forEachObject((o) => { o.uid = newUid(); if (o.type === 'connector') { o.attachStart = o.attachEnd = null; } this.canvas.add(o); });
      clone.setCoords();
    } else {
      clone.uid = newUid();
      if (clone.type === 'connector') clone.attachStart = clone.attachEnd = null;
      this.canvas.add(clone);
    }
    this._muted--;
    this.clipboard.top += offset;
    this.clipboard.left += offset;
    this.canvas.setActiveObject(clone);
    if (clone.type === 'activeSelection') clone.getObjects().forEach((o) => (o.type === 'connector' || o.type === 'polymer') && buildPointControls(o));
    else if (clone.type === 'connector' || clone.type === 'polymer') buildPointControls(clone);
    this.canvas.requestRenderAll();
    this._changed('add');
  }

  async duplicate() {
    await this.copy();
    await this.paste(20);
  }

  group() {
    const a = this.canvas.getActiveObject();
    if (!a || a.type !== 'activeSelection') return;
    const g = a.toGroup();
    g.uid = newUid();
    g.name = 'Group';
    this.canvas.requestRenderAll();
    this._changed('group');
    this._emit('selection');
  }

  ungroup() {
    const a = this.canvas.getActiveObject();
    if (!a || a.type !== 'group') return;
    const sel = a.toActiveSelection();
    sel.getObjects().forEach((o) => { if (!o.uid) o.uid = newUid(); });
    this.canvas.requestRenderAll();
    this._changed('ungroup');
    this._emit('selection');
  }

  order(dir) {
    const objs = this.selected();
    const c = this.canvas;
    if (!objs.length) return;
    const fn = { front: 'bringToFront', back: 'sendToBack', forward: 'bringForward', backward: 'sendBackwards' }[dir];
    const list = dir === 'front' || dir === 'backward' ? objs : objs.slice().reverse();
    list.forEach((o) => c[fn](o));
    c.requestRenderAll();
    this._changed('order');
  }

  align(how) {
    const objs = this.selected();
    if (!objs.length) return;
    const a = this.canvas.getActiveObject();
    // single object: align to artboard; multiple: align to selection bounds
    let box;
    if (objs.length === 1) box = { left: 0, top: 0, width: this.artboard.width, height: this.artboard.height };
    else {
      const rs = objs.map((o) => abound(o));
      const l = Math.min(...rs.map((r) => r.left)), t = Math.min(...rs.map((r) => r.top));
      box = { left: l, top: t, width: Math.max(...rs.map((r) => r.left + r.width)) - l, height: Math.max(...rs.map((r) => r.top + r.height)) - t };
    }
    if (a.type === 'activeSelection') this.canvas.discardActiveObject();
    if (how === 'distH' || how === 'distV') {
      const key = how === 'distH' ? 'left' : 'top', dim = how === 'distH' ? 'width' : 'height';
      const sorted = objs.slice().sort((p, q) => abound(p)[key] - abound(q)[key]);
      const total = sorted.reduce((s, o) => s + abound(o)[dim], 0);
      const gap = (box[dim] - total) / Math.max(1, sorted.length - 1);
      let pos = box[key];
      for (const o of sorted) { const r = abound(o); moveBy(o, key === 'left' ? pos - r.left : 0, key === 'top' ? pos - r.top : 0); pos += r[dim] + gap; }
    } else {
      for (const o of objs) {
        const r = abound(o);
        let dx = 0, dy = 0;
        if (how === 'left') dx = box.left - r.left;
        if (how === 'hcenter') dx = box.left + box.width / 2 - (r.left + r.width / 2);
        if (how === 'right') dx = box.left + box.width - (r.left + r.width);
        if (how === 'top') dy = box.top - r.top;
        if (how === 'vcenter') dy = box.top + box.height / 2 - (r.top + r.height / 2);
        if (how === 'bottom') dy = box.top + box.height - (r.top + r.height);
        moveBy(o, dx, dy);
      }
    }
    if (objs.length > 1) this.canvas.setActiveObject(new fabric.ActiveSelection(objs, { canvas: this.canvas }));
    this.updateAttachments();
    this.canvas.requestRenderAll();
    this._changed('align');
  }

  setLocked(o, locked) {
    o.set({ locked, selectable: !locked, evented: !locked, lockMovementX: locked, lockMovementY: locked });
    if (locked && this.canvas.getActiveObject() === o) this.canvas.discardActiveObject();
    this.canvas.requestRenderAll();
    this._changed('lock');
  }

  nudge(dx, dy) {
    const a = this.canvas.getActiveObject();
    if (!a) return;
    a.set({ left: a.left + dx, top: a.top + dy });
    a.setCoords();
    this.updateAttachments(a);
    this.canvas.requestRenderAll();
    this._changed('modify');
  }
}

function abound(o) { return o.getBoundingRect(true, true); }
function moveBy(o, dx, dy) { o.set({ left: o.left + dx, top: o.top + dy }); o.setCoords(); }
