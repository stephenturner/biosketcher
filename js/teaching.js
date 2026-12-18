// Each visible top-level layer is one teaching item. No network or external player.
import { h } from './dom.js';
import { sheet, note, field, number, row, input, button, change, select } from './workspace.js';
import { download } from './export.js';

const escape = s => fabric.util.string.escapeXml(String(s));
const isLabel = o => typeof o.text === 'string';
const visible = editor => editor.canvas.getObjects().filter(o => o.visible && !o.hiddenLayer);
const step = o => Math.min(99, Math.max(0, Math.floor(+o.reveal || 0)));
const steps = objects => [...new Set([0, ...objects.map(step)])].sort((a, b) => a - b);

function unselected(editor, fn) {
  const selected = editor.selected();
  editor.canvas.discardActiveObject();
  try { return fn(visible(editor)); }
  finally { select(editor, selected); }
}

// Only insert drawing primitives into the standalone player. Text and notes are
// escaped separately and can never contribute executable markup.
function artwork(o) {
  const xml = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">' + o.toSVG() + '</svg>', 'image/svg+xml');
  if (xml.querySelector('parsererror')) throw new Error('Cannot serialize ' + (o.name || o.type));
  for (const el of xml.querySelectorAll('*')) {
    if (!/^(svg|g|defs|clipPath|path|line|circle|ellipse|rect|polygon|polyline|image|text|tspan|linearGradient|radialGradient|stop|filter|fe\w+)$/.test(el.localName)) {
      el.remove();
      continue;
    }
    for (const attr of [...el.attributes]) {
      if (/^on/i.test(attr.name) || (attr.localName === 'href' && !/^(#|data:image\/)/.test(attr.value))) el.removeAttribute(attr.name);
    }
  }
  return xml.documentElement.innerHTML;
}

export function lessonSVG(app, interactive = false) {
  const { editor } = app;
  const { width, height, background, alt, seconds = 1 } = editor.artboard;
  return unselected(editor, objects => {
    const order = steps(objects);
    const groups = objects.map((o, i) => {
      const frame = order.indexOf(step(o));
      const delay = frame * seconds;
      const cls = ['item', isLabel(o) ? 'label' : '', o.type === 'connector' ? 'flow' : ''].join(' ');
      const clue = o.explanation || '';
      const attrs = interactive && (isLabel(o) || clue) ?
        ` role="button" tabindex="0" aria-label="${escape(isLabel(o) ? 'Label ' + (i + 1) : o.name || 'Details')}" data-note="${escape(clue)}"` : '';
      const b = o.getBoundingRect(true, true);
      const marker = interactive && isLabel(o) ?
        `<g class="cover"><rect x="${b.left}" y="${b.top}" width="${Math.max(18, b.width)}" height="${b.height}" rx="5" fill="#dceaff" stroke="#3168ac"/><text x="${b.left + b.width / 2}" y="${b.top + b.height * .78}" text-anchor="middle" font-size="${b.height * .72}" fill="#173764">?</text></g>` : '';
      const animation = !interactive && frame ? ` style="animation:appear .36s ease-out ${delay}s both"` : '';
      return `<g class="${cls}" data-frame="${frame}"${attrs}${animation}><g class="art">${artwork(o)}</g>${marker}</g>`;
    });
    const bg = background === 'transparent' ? 'none' : '#' + new fabric.Color(background).toHex();
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
<title>${escape(app.title())}</title><desc>${escape(alt || '')}</desc>
<style>
@keyframes appear{from{opacity:0}to{opacity:1}}
@keyframes trace{to{stroke-dashoffset:-28}}
.flow path:first-child{stroke-dasharray:20 8;animation:trace .9s linear infinite}
@media(prefers-reduced-motion:reduce){.item,.flow path:first-child{animation:none!important;stroke-dasharray:none}}
</style>
<rect width="100%" height="100%" fill="${bg}"/>${groups.join('')}</svg>`;
  });
}

function player() {
  const items = [...document.querySelectorAll('.item')];
  const byId = id => document.getElementById(id);
  const last = Math.max(0, ...items.map(g => +g.dataset.frame));
  let frame = 0, timer;
  function display(n) {
    frame = Math.min(last, Math.max(0, n));
    for (const g of items) g.style.display = +g.dataset.frame <= frame ? '' : 'none';
    byId('progress').textContent = (frame + 1) + ' / ' + (last + 1);
    byId('previous').disabled = frame === 0;
    byId('next').disabled = frame === last;
    byId('note').textContent = '';
    if (frame === last) pause();
  }
  function pause() {
    clearInterval(timer);
    timer = null;
    byId('play').textContent = 'Play';
  }
  byId('next').onclick = () => display(frame + 1);
  byId('previous').onclick = () => display(frame - 1);
  byId('play').disabled = !last;
  byId('play').onclick = () => {
    if (timer) return pause();
    if (frame === last) display(0);
    timer = setInterval(() => display(frame + 1), Number(document.body.dataset.ms));
    byId('play').textContent = 'Pause';
  };
  const labels = [...document.querySelectorAll('.label')];
  byId('quiz').onclick = () => {
    const hide = !labels.some(g => g.classList.contains('masked'));
    labels.forEach(g => g.classList.toggle('masked', hide));
    byId('note').textContent = '';
    update();
  };
  function update() {
    byId('quiz').disabled = !labels.length;
    byId('quiz').textContent = labels.some(g => g.classList.contains('masked')) ? 'Reveal all' : 'Hide labels';
    labels.forEach((g, i) => {
      const masked = g.classList.contains('masked');
      g.setAttribute('aria-label', masked ? 'Reveal label ' + (i + 1) : 'Hide ' + g.querySelector('.art').textContent.trim());
      g.querySelector('.art').setAttribute('aria-hidden', String(masked));
    });
  }
  for (const g of items.filter(g => g.hasAttribute('data-note'))) {
    g.addEventListener('click', () => {
      if (g.classList.contains('label')) g.classList.toggle('masked');
      byId('note').textContent = g.classList.contains('masked') ? '' : g.dataset.note;
      update();
    });
    g.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); g.dispatchEvent(new Event('click')); }
    });
  }
  document.onkeydown = e => {
    if (e.key === 'ArrowRight') display(frame + 1);
    if (e.key === 'ArrowLeft') display(frame - 1);
  };
  display(0);
  update();
}

export function lessonHTML(app) {
  const ms = Math.max(250, Math.min(30000, (+app.editor.artboard.seconds || 1) * 1000));
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>${escape(app.title())}</title><style>
body{margin:0;background:#edf2f7;color:#183753;font:16px system-ui;text-align:center}
svg{width:100%;height:72vh;display:block;background:white}
button{border:1px solid #becddd;color:inherit;background:white;padding:8px 14px;border-radius:6px;font:inherit;cursor:pointer}
button:disabled{opacity:.5}
nav{display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:center;margin:15px}
[role=button]{cursor:pointer} [role=button]:focus{outline:3px solid #1563ae}
.cover,.masked .art{display:none}.masked .cover{display:block}
p,details{margin:12px auto;max-width:80ch}
</style><body data-ms="${ms}">${lessonSVG(app, true)}
<nav><button id="previous">Back</button><span id="progress" role="status"></span><button id="next">Next</button><button id="play">Play</button><button id="quiz">Hide labels</button></nav>
<p id="note" role="status"></p><details><summary>Figure and credits</summary>${escape(app.title() + ' · ' + app.creditText())}</details>
<script>(${player.toString()})()</script></body></html>`;
}

function powerpointObject(o, scale) {
  const center = o.getCenterPoint(), w = o.getScaledWidth() * scale, h = o.getScaledHeight() * scale;
  const opts = { x: center.x * scale - w / 2, y: center.y * scale - h / 2, w, h, rotate: o.angle, objectName: o.name || o.type };
  const color = c => new fabric.Color(c).toHex();
  const simple = !o.clipPath && !o.shadow && !o.skewX && !o.skewY && typeof o.fill !== 'object';
  if (simple && isLabel(o) && !Object.keys(o.styles || {}).length) {
    return slide => slide.addText(o.text, { ...opts, fontFace: o.fontFamily.split(',')[0], fontSize: o.fontSize * o.scaleY * scale * 72,
      align: o.textAlign, valign: 'middle', color: color(o.fill), bold: o.fontWeight === 'bold' || +o.fontWeight >= 600,
      italic: o.fontStyle === 'italic', margin: 0, transparency: (1 - o.opacity) * 100 });
  }
  if (simple && ['rect', 'ellipse', 'circle'].includes(o.type)) {
    const shape = o.type === 'rect' ? (o.rx ? 'roundRect' : 'rect') : 'ellipse';
    return slide => slide.addShape(shape, { ...opts,
      fill: o.fill && o.fill !== 'transparent' ? { color: color(o.fill), transparency: (1 - o.opacity) * 100 } : { transparency: 100 },
      line: o.stroke ? { color: color(o.stroke), width: o.strokeWidth * scale * 72 * o.scaleX } : { transparency: 100 } });
  }
  if (o.type === 'connector' && o.pts.length === 2 && o.route === 'straight' && ['arrow', 'none'].includes(o.headEnd) && o.headStart === 'none') {
    const [a, b] = o.getAbsPoints();
    return slide => slide.addShape('line', { ...opts, x: Math.min(a.x,b.x) * scale, y: Math.min(a.y,b.y) * scale,
      w: Math.abs(b.x-a.x) * scale, h: Math.abs(b.y-a.y) * scale, flipH: b.x < a.x, flipV: b.y < a.y,
      line: { color: color(o.stroke), width: o.strokeWidth * 72 * scale, endArrowType: o.headEnd === 'arrow' ? 'triangle' : 'none' } });
  }
  const b = o.getBoundingRect(true, true);
  const data = o.toDataURL({ format: 'png', multiplier: Math.min(3, 2400 / Math.max(b.width, b.height)) });
  return slide => slide.addImage({ data, x: b.left * scale, y: b.top * scale, w: b.width * scale, h: b.height * scale, objectName: opts.objectName, altText: o.explanation || o.name || '' });
}

export async function powerpoint(app) {
  const deck = new PptxGenJS();
  const { width, height, background } = app.editor.artboard;
  const scale = 13.33 / Math.max(width, height);
  deck.defineLayout({ name: 'FIGURE', width: width * scale, height: height * scale });
  deck.layout = 'FIGURE';
  deck.title = app.title();
  deck.author = 'BioSketcher';
  unselected(app.editor, objects => {
    const draws = objects.map(o => powerpointObject(o, scale));
    for (const level of steps(objects)) {
      const slide = deck.addSlide();
      if (background !== 'transparent') slide.background = { color: new fabric.Color(background).toHex() };
      objects.forEach((o, i) => { if (step(o) <= level) draws[i](slide); });
      slide.addNotes([...objects.filter(o => step(o) <= level).map(o => o.explanation).filter(Boolean), app.creditText()].join('\n'));
    }
  });
  return deck.write({ outputType: 'blob', compression: true });
}

export function teach(app) {
  const { editor } = app;
  sheet('Present and teach', ({ body, action, close }) => {
    const objects = visible(editor);
    if (!objects.length) { body.append(note('Add some artwork or choose a template first.')); return; }
    const seconds = number(editor.artboard.seconds || 1, .25, 30, .25);
    const settings = objects.map(o => {
      const reveal = number(step(o), 0, 99);
      const explanation = input(o.explanation || '', { placeholder: 'Optional explanation', maxlength: 1000 });
      const name = (o.name || o.text || o.type).slice(0, 40);
      reveal.setAttribute('aria-label', 'Step for ' + name);
      explanation.setAttribute('aria-label', 'Explanation for ' + name);
      return { o, reveal, explanation, el: h('div', { class: 'lesson-row' }, h('span', {}, name), reveal, explanation) };
    });
    function save() {
      if (!body.reportValidity()) throw new Error('Check reveal steps and timing.');
      change(app, () => {
        editor.artboard.seconds = +seconds.value;
        for (const { o, reveal, explanation } of settings) {
          o.reveal = +reveal.value;
          o.explanation = explanation.value.trim();
        }
      });
    }
    const start = action('Present', () => {
      save(); close();
      const frame = h('iframe', { title: 'Interactive presentation', sandbox: 'allow-scripts', srcdoc: lessonHTML(app) });
      const d = h('dialog', { class: 'player', 'aria-label': 'Presentation' }, frame, button('Exit', () => d.close()));
      d.onclose = () => d.remove();
      document.body.append(d);
      d.showModal();
      frame.focus();
    });
    body.append(note('Step 0 is visible immediately. Give layers the same number to reveal them together. Click a label to hide or reveal it, or an annotated object to show its explanation.'),
      field('Seconds per step', seconds), row(button('Sequence labels', () => {
        let n = 0;
        for (const item of settings) if (isLabel(item.o)) item.reveal.value = Math.min(99, ++n);
      }), button('Reset steps', () => settings.forEach(s => s.reveal.value = 0))),
      h('div', { class: 'lesson-row' }, 'Layer', 'Step', 'On click'),
      h('div', { class: 'lesson-items' }, settings.map(s => s.el)),
      note('PowerPoint uses one slide per step. Standard text, simple shapes and straight arrows are editable. Complex artwork exports as separate pictures.'),
      row(start, action('Interactive HTML', () => { save(); download('lesson.html', new Blob([lessonHTML(app)], { type: 'text/html' })); }),
        action('Animated SVG', () => { save(); download('animated.svg', new Blob([lessonSVG(app)], { type: 'image/svg+xml' })); }),
        action('PowerPoint', async () => { save(); download('figure.pptx', await powerpoint(app)); })));
    action('Save settings', () => { save(); close(); }, true);
  });
}
