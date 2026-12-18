import { h, toast } from './dom.js';
import { svgToObject } from './library.js';
import { pickFile } from './export.js';
import { sheet, choice, row, number, field, change, single, note, input } from './workspace.js';

export async function readPlot(file, size) {
  const name = file.name || 'Pasted image';
  let obj;
  if (/svg/.test(file.type) || /\.svg$/i.test(name)) {
    obj = await svgToObject(await file.text(), size);
  } else {
    const url = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
    obj = await new Promise((resolve, reject) => fabric.Image.fromURL(url, image => {
      if (!image?.width) reject(new Error('Cannot read ' + name));
      else resolve(image);
    }));
    obj.scale(Math.min(1, size / Math.max(obj.width, obj.height)));
  }
  obj.meta = { kind: 'upload', name, source: 'upload', license: 'user' };
  obj.name = name;
  return obj;
}

export function layout(app, objects, { columns, gap, labels, size }) {
  const { editor } = app;
  const { width, height } = editor.artboard;
  const count = objects.length, rows = Math.ceil(count / columns);
  const w = (width - gap * (columns + 1)) / columns;
  const hgt = (height - gap * (rows + 1)) / rows;
  const heading = labels ? size * 1.4 : 0;
  if (!count || count > 26 || w < Math.max(10, heading) || hgt - heading < 10)
    throw new Error('Use 1 to 26 panels and leave enough room for the labels and gaps.');
  change(app, () => {
    editor.canvas.discardActiveObject();
    objects.forEach((o, i) => {
      const x = gap + (i % columns) * (w + gap), y = gap + Math.floor(i / columns) * (hgt + gap);
      const label = labels === '1' ? String(i + 1) : String.fromCharCode(65 + i);
      const b = o.getBoundingRect(true, true);
      const k = Math.min(w / b.width, (hgt - heading) / b.height);
      o.set({ scaleX: o.scaleX * k, scaleY: o.scaleY * k });
      o.setPositionByOrigin(new fabric.Point(x + w / 2, y + (hgt + heading) / 2), 'center', 'center');
      o.setCoords();
      if (!editor.canvas.contains(o)) editor.add(o, { select: false });
      const existing = editor.canvas.getObjects().find(t => t.panelId === o.uid);
      if (existing) editor.canvas.remove(existing);
      if (labels) {
        const t = new fabric.Textbox(label, { left: x, top: y, fontSize: size, fontWeight: 'bold', fontFamily: 'Arial', width: size * 1.5, fill: '#172e46' });
        t.name = 'Panel ' + label;
        t.panelId = o.uid;
        editor.add(t, { select: false });
      }
    });
  });
}

export function panels(app) {
  const selected = app.editor.selected().filter(o => !o.panelId);
  const size = app.editor.artboard.width;
  sheet('Assemble panels', ({ body, action, close }) => {
    const source = choice([['selection', 'Selection (' + selected.length + ')'], ['files', 'SVG, PNG or JPG'], ['blank', 'Empty panels']], selected.length ? 'selection' : 'files');
    const files = input('', { type: 'file', accept: '.svg,.png,.jpg,.jpeg', multiple: true });
    const count = number(4, 1, 26);
    const cols = number(2, 1, 26), gap = number(Math.round(size / 45), 0, 2000);
    const labels = choice([['A', 'A, B, C'], ['1', '1, 2, 3'], ['', 'None']]);
    const font = number(Math.max(10, Math.round(size / 36)), 1, 500);
    const uploads = field('Plots in file order', files), blanks = field('Panel count', count);
    source.onchange = () => {
      uploads.hidden = source.value !== 'files';
      blanks.hidden = source.value !== 'blank';
      count.disabled = blanks.hidden;
    };
    source.onchange();
    body.append(note('Fit each plot to its own cell, keeping its proportions. Group related objects first. Other layers stay in place.'),
      field('Arrange', source), uploads, blanks, row(field('Columns', cols), field('Gap (px)', gap)), row(field('Labels', labels), field('Label size (px)', font)));
    action('Arrange panels', async () => {
      let objects = selected;
      if (source.value === 'files') {
        if (!files.files.length || files.files.length > 26) throw new Error('Choose 1 to 26 plots.');
        objects = [];
        for (const f of files.files) objects.push(await readPlot(f, size));
      } else if (source.value === 'blank') {
        objects = Array.from({ length: +count.value }, () => new fabric.Rect({ name: 'Replace with plot', width: 400, height: 300, fill: '#f4f7fb', stroke: '#ced8e7' }));
      }
      if (objects.some(o => o.type === 'connector' || o.type === 'polymer')) throw new Error('Group arrows and brushes with their panels first.');
      layout(app, objects, { columns: +cols.value, gap: +gap.value, labels: labels.value, size: +font.value });
      close();
    }, true);
  });
}

export async function replacePlot(app) {
  const o = single(app.editor);
  if (!o) return;
  const file = await pickFile('.svg,.png,.jpg,.jpeg');
  if (!file) return;
  try { app.replaceObject(o, await readPlot(file, app.editor.artboard.width)); }
  catch (e) { toast(e.message); }
}
