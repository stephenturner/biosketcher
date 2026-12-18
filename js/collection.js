import { h } from './dom.js';
import { change, field, input, note, row, select, sheet, walk } from './workspace.js';
import { idbKeys, idbSet, idbDel, idbGet } from './export.js';
import { newUid } from './editor.js';

export async function insertComponent(app, data) {
  const { editor } = app;
  const objects = await new Promise(resolve => fabric.util.enlivenObjects(data, resolve));
  if (!objects.length || objects.length !== data.length) throw new Error('Could not load the selection.');
  const ids = new Map();
  walk(objects, o => {
    if (!o.uid) return;
    const original = o.uid;
    o.uid = newUid();
    ids.set(original, o.uid);
  });
  walk(objects, o => {
    if (o.panelId) o.panelId = ids.get(o.panelId);
    for (const end of ['attachStart', 'attachEnd']) {
      if (o[end]) o[end] = ids.has(o[end].id) ? { ...o[end], id: ids.get(o[end].id) } : null;
    }
  });
  const bounds = new fabric.ActiveSelection(objects);
  const center = bounds.getCenterPoint(), at = editor.viewCenter();
  bounds.destroy();
  change(app, () => {
    for (const o of objects) {
      o.set({ left: o.left + at.x - center.x, top: o.top + at.y - center.y });
      editor.add(o, { select: false });
    }
    select(editor, objects);
  });
}

export function collection(app, versions) {
  const { editor } = app;
  const prefix = versions ? 'version:' : 'component:';
  sheet(versions ? 'Named versions' : 'My collections', ({ body, action, close, error }) => {
    const folder = input('My icons', { maxlength: 60 });
    const name = input(versions ? '' : editor.selected()[0]?.name || '', { maxlength: 100, placeholder: versions ? 'First draft' : 'Component name' });
    const search = input('', { type: 'search', placeholder: 'Search saved items' });
    const list = h('div');
    let items = [];
    function render() {
      list.replaceChildren();
      const filtered = items.filter(v => (v.folder + ' ' + v.name).toLowerCase().includes(search.value.toLowerCase()));
      if (!filtered.length) list.append(note('No matching items in this browser.'));
      for (const { name, folder, key, time } of filtered) {
        list.append(h('div', { class: 'record' }, h('span', {}, name, h('small', {}, folder + ' · ' + new Date(time).toLocaleString())),
          action(versions ? 'Restore' : 'Insert', async () => {
            const saved = await idbGet(key);
            if (versions) {
              editor.flushHistory();
              await editor.loadJSON(saved.data, { keepHistory: true });
              editor.snapshot();
              document.querySelector('#docTitle').value = saved.folder;
              editor.zoomToFit();
              app.renderProps();
            } else await insertComponent(app, saved.data);
            close();
          }),
          action('Delete', async () => {
            if (!confirm('Delete “' + name + '”?')) return;
            await idbDel(key);
            items = items.filter(i => i.key !== key);
            render();
          })));
      }
    }
    async function refresh() {
      items = (await idbKeys()).filter(k => k.startsWith(prefix)).map(key => ({ key, ...JSON.parse(key.slice(prefix.length)) }));
      items.sort((a, b) => b.time - a.time);
      render();
    }
    search.oninput = render;
    const save = action(versions ? 'Save version' : 'Save selection', async () => {
      if (!name.value.trim() || !folder.value.trim()) throw new Error('Enter a name.');
      const selected = new Set(editor.selected().map(o => o.uid));
      if (!versions && !selected.size) throw new Error('Select an icon or one or more objects first.');
      editor.flushHistory();
      const project = editor.toJSON();
      const info = { name: name.value.trim(), folder: versions ? app.title() : folder.value.trim(), time: Date.now() };
      const data = versions ? project : project.canvas.objects.filter(o => selected.has(o.uid));
      await idbSet(prefix + JSON.stringify(info), { ...info, data });
      search.value = '';
      await refresh();
    });
    body.append(note(versions ? 'Keep a snapshot of this figure in this browser. Restoring a snapshot can be undone.' :
      'Save library icons, uploads or a whole selection together in this browser. Each insertion is an independent copy.'),
      row(!versions && field('Collection', folder), field('Name', name), save), field('Filter', search), list);
    refresh().catch(e => { error.textContent = e.message; });
  });
}
