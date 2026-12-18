import { h, $$, toast, hint } from './dom.js';
import { button, sheet, field, change, single, number, row, choice, note } from './workspace.js';
import { collection } from './collection.js';
import { lettering } from './lettering.js';
import { colorize, rememberColors, palette, setColor } from './library.js';

function commands() {
  sheet('Find a command', ({ body, close }) => {
    const search = h('input', { class: 'search-list', type: 'search', 'aria-label': 'Search commands', placeholder: 'Search tools, menus and tabs…', autofocus: true });
    const list = h('div', { class: 'commands' });
    const entries = [...$$('.dropdown [data-cmd], .tool, .tab, .zoombar button')].filter(b => b.dataset.cmd !== 'commands');
    let index;
    function highlight(i) {
      const buttons = [...list.children];
      if (!buttons.length) return;
      index = (i + buttons.length) % buttons.length;
      buttons.forEach((b, j) => b.classList.toggle('current', j === index));
      buttons[index].scrollIntoView({ block: 'nearest' });
    }
    function render() {
      list.replaceChildren();
      for (const b of entries) {
        const name = b.title || b.firstChild.textContent;
        if (search.value.toLowerCase().split(/\s+/).every(w => name.toLowerCase().includes(w)))
          list.append(button(name, () => { close(); b.click(); }));
      }
      highlight(0);
    }
    search.oninput = render;
    search.onkeydown = e => {
      if (!['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) return;
      e.preventDefault();
      if (e.key === 'Enter') list.children[index]?.click();
      else highlight(index + (e.key === 'ArrowDown' ? 1 : -1));
    };
    body.append(search, list);
    render();
  });
}

function crop(app) {
  const o = single(app.editor);
  if (!o) return;
  if (o.type !== 'image') return toast('Select a raster image or embedded image.');
  const { width, height } = o.getOriginalSize();
  sheet('Crop and mask', ({ body, action, close }) => {
    const x = number(o.cropX, 0, width - 1), y = number(o.cropY, 0, height - 1);
    const w = number(o.width, 1, width), hgt = number(o.height, 1, height);
    const mask = choice([['none', 'Rectangle'], ['round', 'Rounded rectangle'], ['ellipse', 'Ellipse']], o.clipPath?.type === 'ellipse' ? 'ellipse' : o.clipPath ? 'round' : 'none');
    const scale = Math.min(500 / width, 240 / height);
    const preview = h('canvas', { width: Math.ceil(width * scale), height: Math.ceil(height * scale), class: 'crop-preview', 'aria-label': 'Crop preview' });
    function draw() {
      const ctx = preview.getContext('2d');
      ctx.save();
      ctx.scale(scale, scale);
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = .25;
      ctx.drawImage(o.getElement(), 0, 0, width, height);
      const W = +w.value, H = +hgt.value;
      if (W > 0 && H > 0) {
        ctx.globalAlpha = 1;
        ctx.beginPath();
        if (mask.value === 'ellipse') ctx.ellipse(+x.value + W / 2, +y.value + H / 2, W / 2, H / 2, 0, 0, 2 * Math.PI);
        else if (mask.value === 'round' && ctx.roundRect) ctx.roundRect(+x.value, +y.value, W, H, Math.min(W, H) * .15);
        else ctx.rect(+x.value, +y.value, W, H);
        ctx.clip();
        ctx.drawImage(o.getElement(), 0, 0, width, height);
        ctx.strokeStyle = '#2f6fdf';
        ctx.lineWidth = 3 / scale;
        ctx.stroke();
      }
      ctx.restore();
    }
    for (const control of [x, y, w, hgt, mask]) control.oninput = draw;
    draw();
    body.append(preview, note('Enter source pixels from the top left. The original image stays in the project.'),
      row(field('Left', x), field('Top', y), field('Width', w), field('Height', hgt)), field('Mask', mask),
      button('Reset to original', () => {
        x.value = y.value = 0;
        w.value = width; hgt.value = height; mask.value = 'none'; draw();
      }));
    action('Apply crop', () => {
      const W = +w.value, H = +hgt.value;
      if (+x.value + W > width || +y.value + H > height) throw new Error(`Crop must fit inside ${width} × ${height} pixels.`);
      const origin = { originX: 'center', originY: 'center' };
      const r = Math.min(W, H) * .15;
      const clipPath = mask.value === 'ellipse' ? new fabric.Ellipse({ ...origin, rx: W / 2, ry: H / 2 }) :
        mask.value === 'round' ? new fabric.Rect({ ...origin, width: W, height: H, rx: r, ry: r }) : null;
      change(app, () => {
        const at = o.getCenterPoint();
        o.set({ cropX: +x.value, cropY: +y.value, width: W, height: H, clipPath, dirty: true });
        o.setPositionByOrigin(at, 'center', 'center');
        o.setCoords();
      });
      close();
    }, true);
  });
}

function eyedropper(app) {
  const { editor } = app;
  const c = editor.canvas, targets = editor.selected();
  if (!targets.length) return toast('Select an object to recolor first.');
  const abort = new AbortController();
  const stop = () => { abort.abort(); hint(); c.requestRenderAll(); };
  hint('Click a color on the canvas. Escape cancels.');
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopImmediatePropagation(); stop(); }
  }, { capture: true, signal: abort.signal });
  window.addEventListener('mousedown', e => {
    stop();
    if (e.target !== c.upperCanvasEl) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const el = c.lowerCanvasEl, rect = el.getBoundingClientRect();
    const pixel = c.contextContainer.getImageData((e.clientX - rect.left) * el.width / rect.width, (e.clientY - rect.top) * el.height / rect.height, 1, 1).data;
    if (!pixel[3]) return toast('Choose a visible color.');
    const color = '#' + Array.from(pixel.slice(0, 3), n => n.toString(16).padStart(2, '0')).join('');
    change(app, () => targets.forEach(o => {
      if (o._objects) { rememberColors(o); colorize(o, color); }
      else if (o.type === 'polymer') o.set('colors', [color, ...o.colors.slice(1)]);
      else if (o.type !== 'image') o.set(o.type === 'connector' || !o.fill ? 'stroke' : 'fill', color);
    }));
    toast('Sampled ' + color);
  }, { capture: true, signal: abort.signal });
}

export function quickCommands(app) {
  const { editor } = app;
  let style, swatches;
  return {
    commands,
    eyedropper: () => eyedropper(app),
    copyStyle() {
      const o = single(editor);
      if (!o) return;
      const keys = ['fill', 'stroke', 'strokeWidth', 'opacity', 'strokeDashArray', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'textAlign', 'headStart', 'headEnd', 'dash', 'colors'];
      style = Object.fromEntries(keys.filter(k => o[k] !== undefined && (!o[k] || typeof o[k] !== 'object' || Array.isArray(o[k]))).map(k => [k, o[k]]));
      swatches = [];
      if (o._objects) {
        rememberColors(o);
        swatches = palette(o).map(entry => entry.current);
        style = { opacity: o.opacity };
      }
      toast('Format copied. Select targets and choose Paste format.');
    },
    pasteStyle() {
      if (!style || !editor.selected().length) return toast('Copy a format and select a target.');
      change(app, () => editor.selected().forEach(o => {
        if (o._objects && swatches.length) {
          rememberColors(o);
          palette(o).slice(0, swatches.length).forEach((entry, i) => setColor(o, entry.orig, swatches[i]));
        }
        for (const [key, value] of Object.entries(style)) if (key in o && (!o._objects || key === 'opacity')) o.set(key, Array.isArray(value) ? value.slice() : value);
        o.setCoords();
      }));
    },
    crop: () => crop(app),
    curve: () => lettering(app, false),
    equation: () => lettering(app, true),
    versions: () => collection(app, true),
    components: () => collection(app, false),
  };
}
