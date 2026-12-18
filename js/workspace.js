// Shared controls and undo boundaries for operations on a whole figure.
import { h, $, dialog, toast } from './dom.js';

export const button = (label, onclick, primary = false) =>
  h('button', { type: 'button', class: primary ? 'primary' : 'btn', onclick }, label);
export const note = (text) => h('p', { class: 'explain' }, text);
export const input = (value, attrs = {}) => h('input', { type: 'text', value, ...attrs });
export const number = (value, min, max, step = 1) => input(value, { type: 'number', min, max, step, required: true });
export const choice = (items, current) => h('select', {}, items.map(item => {
  const [value, label] = Array.isArray(item) ? item : [item, item];
  return h('option', { value, selected: value === current }, label);
}));
export function field(label, control) {
  control.setAttribute('aria-label', label);
  return h('label', { class: 'field' }, h('span', {}, label), control);
}
export const row = (...kids) => h('div', { class: 'options' }, ...kids);

export function sheet(title, build) {
  dialog((body, close) => {
    const error = h('div', { role: 'alert', class: 'error' });
    const footer = h('div', { class: 'actions' }, button('Close', close));
    function action(label, fn, primary = false) {
      const b = button(label, async () => {
        if (primary && !body.reportValidity()) return;
        b.disabled = true;
        error.textContent = '';
        try { await fn(); }
        catch (e) { error.textContent = e.message; error.scrollIntoView({ block: 'nearest' }); }
        finally { b.disabled = false; }
      }, primary);
      if (primary) footer.append(b);
      return b;
    }
    body.append(h('h2', {}, title));
    body.onsubmit = e => { e.preventDefault(); footer.querySelector('.primary')?.click(); };
    build({ body, action, close, error });
    body.append(error, footer);
  });
}

export function select(editor, objects) {
  const c = editor.canvas;
  c.discardActiveObject();
  if (objects.length) c.setActiveObject(objects.length === 1 ? objects[0] : new fabric.ActiveSelection(objects, { canvas: c }));
  c.requestRenderAll();
}

// Call only with synchronous edits. Finish file reads and validation first.
export function change(app, edit) {
  const { editor } = app;
  editor.flushHistory();
  editor.snapshot();
  editor._muted++;
  try { edit(); }
  finally {
    editor._muted--;
    editor.updateAttachments();
    editor.canvas.requestRenderAll();
    editor.snapshot();
    editor._emit('changed');
    app.renderProps();
  }
}

export function single(editor, message = 'Select one object first.') {
  const objects = editor.selected();
  if (objects.length === 1) return objects[0];
  toast(message);
}

export function walk(objects, fn) {
  for (const o of objects) {
    fn(o);
    if (o._objects) walk(o._objects, fn);
  }
}

export function replaceFigure(app, artboard, objects, title) {
  const { editor } = app;
  app.setTool('select');
  change(app, () => {
    editor.canvas.clear();
    editor._imageStates = null;
    editor.artboard = artboard;
    for (const o of objects) editor.add(o, { select: false });
    $('#docTitle').value = title;
    editor.zoomToFit();
    editor._emit('artboard');
  });
}
