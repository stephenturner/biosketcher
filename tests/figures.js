// Browser integration tests. Use the app at its deployed relative URL.
module.exports = async function figures(p, check, disconnect) {
  p.setDefaultTimeout(6000);
  const cmd = name => p.evaluate(name => { app.cmd(name); }, name);
  const action = label => p.getByRole('dialog').getByRole('button', { name: label, exact: true }).click();
  const field = name => p.getByRole('dialog').getByLabel(name, { exact: true });
  const closed = () => p.waitForSelector('dialog', { state: 'hidden' });
  const count = () => p.evaluate(() => app.editor.canvas.size());
  const ready = await p.evaluate(async () => {
    const { editor: e } = app;
    await e.loadJSON({ canvas: { objects: [] }, artboard: { width: 1200, height: 800, background: '#ffffff' } });
    e.zoomToFit();
    const a = app.addShape(new fabric.Rect({ width: 100, height: 80, fill: '#940000' }), 'First', { x: 200, y: 200 });
    const b = app.addShape(new fabric.Circle({ radius: 45, fill: '#00bb00' }), 'Second', { x: 600, y: 400 });
    e.canvas.setActiveObject(a);
    return !!b.uid;
  });
  check('figure fixtures', ready);
  await p.keyboard.press('Control+k');
  await field('Search commands').fill('copy format');
  await p.keyboard.press('Enter');
  await closed();
  await p.evaluate(() => {
    const c = app.editor.canvas;
    c.setActiveObject(c.item(1));
    app.cmd('pasteStyle');
  });
  check('palette and format painter', await p.evaluate(() => app.editor.canvas.item(1).fill === '#940000'));
  await p.evaluate(() => app.editor.undo());
  const point = await p.evaluate(() => {
    const c = app.editor.canvas, r = c.upperCanvasEl.getBoundingClientRect(), v = c.viewportTransform;
    c.setActiveObject(c.item(0)); c.renderAll();
    return [r.left + v[4] + 600 * v[0], r.top + v[5] + 400 * v[3]];
  });
  await cmd('eyedropper');
  await p.mouse.click(...point);
  check('sample canvas color', await p.evaluate(() => app.editor.canvas.item(0).fill === '#00bb00'));
  await cmd('components');
  await field('Collection').fill('Lab');
  await action('Save selection');
  await action('Insert');
  await closed();
  check('reusable component with fresh ID', await p.evaluate(() => new Set(app.editor.canvas.getObjects().map(o => o.uid)).size === 3));
  await cmd('versions');
  await field('Name').fill('Checkpoint');
  await action('Save version');
  await p.waitForSelector('dialog .record');
  await action('Close');
  await cmd('curve');
  await action('Insert');
  await cmd('equation');
  await field('Equation').fill('x^{');
  await action('Insert');
  check('invalid equation preserved canvas', (await count()) === 4 && !!await p.textContent('dialog .error'));
  await field('Equation').fill('E = mc^{2} + \\frac{1}{2}');
  await action('Insert');
  check('curved letters and fraction', await p.evaluate(async () => {
    const e = app.editor;
    await e.loadJSON(e.toJSON());
    const svg = (await import('./js/export.js')).toSVG(e);
    return e.canvas.item(3)._objects[0].angle !== 0 && e.canvas.item(4).lettering.math && svg.includes('<line');
  }));
  await cmd('versions');
  await action('Restore');
  await closed();
  check('restore version', await count() === 3);
  await cmd('selectAll');
  await cmd('panels');
  await field('Columns').fill('3');
  await action('Arrange panels');
  check('assembled 3 panels', await p.evaluate(() => {
    const c = app.editor.canvas;
    return c.size() === 6 && c.item(0).getCenterPoint().x < c.item(1).getCenterPoint().x && c.item(5).text === 'C';
  }));
  await p.evaluate(() => app.editor.undo());
  check('panel assembly is one undo', await count() === 3);
  await p.evaluate(() => app.editor.redo());
  await cmd('styles');
  await field('Find color').selectOption('#00bb00');
  await field('New color').fill('#123456');
  await field('Type size (canvas px)').fill('9');
  await action('Apply styles');
  check('replace all colors and font sizes', await p.evaluate(() => {
    const c = app.editor.canvas;
    return c.item(2).fill === '#123456' && c.item(4).fontSize === 9;
  }));
  await cmd('preflight');
  check('print size checks', (await p.textContent('dialog')).includes('Small text'));
  await action('Use width for export');
  check('export width', await field('Print width (mm, optional)').inputValue() === '183');
  await action('Cancel');
  const selection = await p.evaluate(async () => {
    const { toPNG, toSVG, toPDF } = await import('./js/export.js');
    const e = app.editor, c = e.canvas;
    const selected = c.getObjects().slice(3, 5);
    c.setActiveObject(new fabric.ActiveSelection(selected, { canvas: c }));
    const opts = { selection: true, scale: 1, mm: 89 };
    const svg = toSVG(e, opts), png = new Image();
    png.src = toPNG(e, opts);
    await png.decode();
    const pdf = await toPDF(e, opts);
    return svg.includes('89mm') && !svg.includes('>C</tspan>') && svg.includes('>A</tspan>') &&
      png.width < 1200 && png.height < 80 && pdf.size > 500 && e.selected().length === 2 && c.item(0).visible;
  });
  check('selection-only PNG, SVG and PDF keep selection', selection);
  await p.evaluate(async () => {
    const img = document.createElement('canvas');
    img.width = 90; img.height = 60;
    img.getContext('2d').fillRect(0, 0, 90, 60);
    await app.addFile(new File([await new Promise(resolve => img.toBlob(resolve))], 'pixels.png', { type: 'image/png' }));
  });
  await cmd('crop');
  await field('Left').fill('5');
  await action('Apply crop');
  check('out of range crop rejected', !!await p.textContent('dialog .error'));
  await field('Width').fill('60');
  await field('Mask').selectOption('ellipse');
  await action('Apply crop');
  check('mask, provenance and image checks', await p.evaluate(async () => {
    const e = app.editor;
    await e.loadJSON(e.toJSON());
    const o = e.canvas.getObjects().at(-1);
    o.scale(4); o.set({ left: -200, top: -100 });
    const { inspect, contrast } = await import('./js/print.js');
    const issues = inspect(e, { mm: 183, pt: 7, dpi: 300, ratio: 4.5 }).map(i => i.message).join();
    e.canvas.setActiveObject(o);
    return contrast('black', 'white') === 21 && /Low resolution/.test(issues) && /beyond/.test(issues) &&
      o.cropX === 5 && o.clipPath.type === 'ellipse' && o.edits.some(edit => edit.modified.includes('crop'));
  }));
  const chooser = p.waitForEvent('filechooser');
  await cmd('replacePlot');
  await (await chooser).setFiles({ name: 'updated.svg', mimeType: 'image/svg+xml',
    buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90"><rect width="90" height="90" fill="#456789"/></svg>') });
  await p.waitForFunction(() => app.editor.canvas.getActiveObject()?.name === 'updated.svg');
  check('replace plot in place', await p.evaluate(() => Math.abs(app.editor.selected()[0].getScaledWidth() - 240) < .1));
  await cmd('accessibility');
  await field('Figure description').fill('A < B & C');
  await field('Canvas preview').selectOption('Protanopia');
  await action('Apply');
  check('accessible SVG and preview', await p.evaluate(async () => {
    const svg = (await import('./js/export.js')).toSVG(app.editor);
    return document.querySelector('#c').style.filter.includes('visionFilter') && svg.includes('A &lt; B &amp; C') && !svg.includes('visionFilter');
  }));
  await p.click('#previewMode');
  await cmd('report');
  const download = p.waitForEvent('download');
  await action('Download report');
  const report = JSON.parse(require('fs').readFileSync(await (await download).path(), 'utf8'));
  check('credits and modification report', report.images.some(item => item.changes.some(edit => edit.previousSource === 'pixels.png')));
  await action('Close');
  await p.click('[data-tab=templates]');
  await p.fill('#panel-templates input', 'ecology');
  await p.locator('.gallery .tile').click();
  await p.waitForFunction(() => app.title() === 'Field observations');
  check('searchable gallery', await count() === 7);
  await p.click('.menu > button:text-is("Figure")');
  await p.click('.dropdown [data-cmd=csv]');
  await field('Illustration').selectOption('pathway');
  await action('View figure code');
  await action('Build figure');
  await closed();
  check('CSV to code to canvas', await count() === 33);
  await cmd('code');
  await field('Figure specification').fill('{"objects":[{"id":"x","icon":"missing/file.svg"}]}');
  await action('Build figure');
  check('bad code leaves canvas unchanged', await count() === 33 && !!await p.textContent('dialog .error'));
  await action('Close');
  const result = await p.evaluate(async () => {
    const { examples, fromCSV } = await import('./js/data.js');
    const { compile } = await import('./js/spec.js');
    for (const [kind, [, sample]] of Object.entries(examples)) {
      const spec = fromCSV(kind, sample);
      const recipe = await app.buildFigure(spec);
      if (recipe.objects.some(o => o.icon && !app.lib.byFile.has(o.icon))) return false;
    }
    const objects = [{ id: 'a', shape: 'rect' }, { id: 'b', text: 'Output' }];
    for (const bad of [{ objects: [objects[0], objects[0]] }, { objects, connections: ['a -> c'] },
      { objects, layout: 'unknown' }, { objects, width: -10 }, { objects, background: 'invalid' }]) {
      try { await compile(app.lib, bad); return false; } catch {}
    }
    const spec = { objects, layout: 'vertical', connections: [{ from: 'a', to: 'b', head: 'bar' }] };
    await app.buildFigure(spec);
    const e = app.editor, c = e.canvas;
    const a = c.item(0), arrow = c.item(2), prev = arrow.getAbsPoints()[0].x;
    a.set('left', a.left + 100);
    e.updateAttachments(a);
    return arrow.headEnd === 'bar' && arrow.getAbsPoints()[0].x !== prev && e.artboard.recipe.layout === 'vertical';
  });
  check('all CSV mappings, spec validation, icon pinning and attachments', result);
  const component = await p.evaluate(async () => {
    const { editor: e } = app;
    const c = e.canvas, before = e.toJSON().canvas.objects;
    const { insertComponent } = await import('./js/collection.js');
    await insertComponent(app, before);
    c.discardActiveObject();
    const arrow = c.item(5);
    const fresh = arrow.attachStart?.id === c.item(3).uid && arrow.attachEnd?.id === c.item(4).uid;
    await e.undo();
    return fresh && c.size() === 3 && c.item(2).attachStart?.id === c.item(0).uid;
  });
  check('component attachments remap, undo restores original', component);

  await cmd('panels');
  await field('Arrange').selectOption('files');
  await field('Plots in file order').setInputFiles(['red', 'blue'].map(color => ({
    name: color + '.svg', mimeType: 'image/svg+xml',
    buffer: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="150" height="90"><rect width="150" height="90" fill="${color}"/></svg>`),
  })));
  await action('Arrange panels');
  await closed();
  check('import multiple editable plots', await p.evaluate(() => {
    const c = app.editor.canvas;
    return c.item(3).name === 'red.svg' && c.item(5).name === 'blue.svg' && c.item(3).getCenterPoint().x < c.item(5).getCenterPoint().x;
  }));
  const styled = await p.evaluate(async () => {
    const { restyle, inspect } = await import('./js/print.js');
    const { preview } = await import('./js/access.js');
    const e = app.editor, c = e.canvas;
    const text = app.addText('Small label', { fill: '#eeeeee', fontFamily: 'Arial' });
    const low = inspect(e, { mm: 89, dpi: 300, pt: 7, ratio: 4.5 }).some(i => i.root === text && i.message.includes('Low contrast'));
    const red = c.item(3);
    restyle([red, text], { from: '#ff0000', to: '#ccddee', font: 'Georgia', family: 'Arial', line: 2 });
    const { toPNG } = await import('./js/export.js');
    const original = toPNG(e, { scale: 1 });
    preview('Grayscale');
    const grayscale = document.querySelector('#c').style.filter.includes('grayscale') && toPNG(e, { scale: 1 }) === original;
    preview('Original');
    return low && text.fontFamily === 'Georgia' && red.item(0).fill === '#ccddee' && grayscale;
  });
  check('nested colors, targeted font, contrast and preview isolation', styled);
  check('format painter maps vector palettes', await p.evaluate(() => {
    const c = app.editor.canvas;
    c.setActiveObject(c.item(3)); app.cmd('copyStyle');
    c.setActiveObject(c.item(5)); app.cmd('pasteStyle');
    return c.item(5).item(0).fill === '#ccddee';
  }));
  await p.waitForFunction(() => !!navigator.serviceWorker.controller);
  if (process.argv.includes('--offline-library')) {
    await cmd('offline');
    await action('Download icons');
    await p.waitForFunction(() => document.querySelector('dialog').textContent.includes('All icons available offline.') ||
      document.querySelector('dialog .error').textContent, null, { timeout: 300000 });
    check('download all icons', !await p.textContent('dialog .error'), await p.textContent('dialog .error'));
    await action('Close');
  }
  disconnect();
  await p.reload();
  await p.waitForFunction(() => window.__ready);
  check('offline startup and cached icon', await p.evaluate(async () => !!await app.insertIcon(app.lib.byFile.get('original/Organisms/mouse.svg'))));
  if (process.argv.includes('--offline-library')) {
    check('all indexed icons cached', await p.evaluate(async () => {
      const cache = await caches.open('biosketcher-icons:' + new URL('./', location.href).href);
      const files = new Set((await cache.keys()).map(r => r.url));
      return app.lib.icons.every(ic => files.has(new URL(app.lib.url(ic), location.href).href));
    }));
  }

};
