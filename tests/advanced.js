const visual = require('./visual.js');
module.exports = async function advanced(p, check, browser) {
  const gallery = await p.context().browser().newPage();
  await gallery.goto(p.url());
  await gallery.waitForFunction(() => window.__ready);
  await gallery.getByRole('button', { name: 'Get started', exact: true }).click();
  await gallery.getByRole('button', { name: 'Browse examples', exact: true }).click();
  check('onboarding filters interactive gallery', await gallery.locator('#panel-templates .tile').count() === 11);
  await gallery.locator('#panel-templates .tile').filter({ hasText: 'Venn diagram' }).click();
  await gallery.getByLabel('Input', { exact: true }).fill('A: one, two\nB: two, three');
  await gallery.getByRole('button', { name: 'Build figure', exact: true }).click();
  await gallery.waitForFunction(() => app.title() === 'Set intersections');
  await gallery.evaluate(async () => {
    const { idbSet } = await import('./js/export.js');
    await idbSet('autosave', { title: app.title(), data: app.editor.toJSON() });
  });
  await gallery.goto(p.url() + '?template=field-notes');
  await gallery.waitForFunction(() => window.__ready);
  check('direct template link preserves undo to autosave', await gallery.evaluate(async () => {
    const opened = app.title() === 'Field observations';
    await app.editor.undo();
    return opened && app.title() === 'Set intersections';
  }));
  await gallery.close();
  const cases = await p.evaluate(async () => Object.keys((await import('./js/science.js')).diagrams));
  for (const mode of cases) {
    const result = await p.evaluate(async mode => {
      const { diagrams } = await import('./js/science.js');
      const { scientificRecipe } = await import('./js/diagrams.js');
      const { toPNG, toSVG } = await import('./js/export.js');
      const { compile, canvasRecipe } = await import('./js/spec.js');
      const spec = scientificRecipe(app, mode, diagrams[mode][2]);
      await app.buildFigure(spec);
      const e = app.editor;
      const saved = e.toJSON();
      await e.loadJSON(saved);
      const recipe = canvasRecipe(app);
      const rebuilt = await compile(app.lib, recipe, e);
      return { count: e.canvas.size(), rebuilt: rebuilt.objects.length, svg: toSVG(e).length,
        url: toPNG(e, { scale: 440 / e.artboard.width }) };
    }, mode);
    check('diagram ' + mode, result.count > 3 && result.svg > 500 && result.count === result.rebuilt);
    await visual(p, check, 'diagram-' + mode, result.url);
  }
  const migration = await p.evaluate(async () => {
    const e = app.editor;
    const original = e.toJSON();
    const legacy = { version: 1, description: 'Historic', artboard: { width: 520, height: 340 },
      canvas: { objects: [{ type: 'rect', width: 40, height: 40, fill: '#228866' }] } };
    await e.loadJSON(legacy);
    const saved = e.toJSON();
    const id = e.canvas.item(0).uid;
    await e.loadJSON(saved);
    let errors = 0;
    for (const bad of [{ version: 999, canvas: { objects: [] } }, { canvas: { objects: [{ type: 'unknown' }] } }]) {
      try { await e.loadJSON(bad); } catch { errors++; }
    }
    const pass = errors === 2 && id && saved.version === 2 && e.canvas.item(0).uid === id && e.artboard.alt === 'Historic' && !e._muted;
    await e.loadJSON(original);
    return pass;
  });
  check('legacy upgrade, repeat load and future version rejection', migration);
  const references = await p.evaluate(async () => {
    const { compile, canvasRecipe } = await import('./js/spec.js');
    const { scientificRecipe } = await import('./js/diagrams.js');
    const e = app.editor;
    const tree = scientificRecipe(app, 'tree', '(Mouse,Frog);', 'silhouette', '', '#770055');
    await app.buildFigure(tree);
    if (!canvasRecipe(app).objects.some(o => o.icon && o.silhouette)) return false;
    e.add(new fabric.Triangle({ width: 70, height: 40, left: 120, top: 100 }));
    const input = canvasRecipe(app);
    const id = input.objects.find(o => o.layer)?.layer;
    const { artboard } = await compile(app.lib, input, e);
    if (!id || !artboard.recipe.objects.some(o => o.layer === id)) return false;
    const saved = await app.buildFigure(artboard.recipe);
    await e.loadJSON(e.toJSON());
    await app.buildFigure(saved);
    return e.canvas.getObjects().some(o => o.type === 'triangle');
  });
  check('tree silhouettes and local artwork survive validation, rebuild and reload', references);
  const outcome = await p.evaluate(async () => {
    const { lessonSVG, lessonHTML, powerpoint } = await import('./js/teaching.js');
    const { canvasRecipe, compile } = await import('./js/spec.js');
    await app.buildFigure({ title: 'A & B', objects: [
      { id: 'n', shape: 'rect', width: 150, height: 70, explanation: 'Note <example> & text' },
      { id: 'text', text: 'Target', reveal: 1, explanation: 'Answer' },
      { id: 'z', icon: 'original/Organisms/mouse.svg', reveal: 2 }
    ], connections: ['n -> text'] });
    const e = app.editor;
    await e.loadJSON(e.toJSON());
    const svg = lessonSVG(app);
    const xml = new DOMParser().parseFromString(svg, 'image/svg+xml');
    const html = lessonHTML(app);
    const deck = await JSZip.loadAsync(await powerpoint(app));
    const slides = Object.keys(deck.files).filter(f => /slides\/slide\d+\.xml$/.test(f));
    for (const f of Object.keys(deck.files).filter(f => f.endsWith('.xml'))) {
      const doc = new DOMParser().parseFromString(await deck.files[f].async('string'), 'application/xml');
      if (doc.querySelector('parsererror')) throw new Error('Invalid XML in ' + f);
    }
    const [first, second, third] = await Promise.all(slides.sort().map(f => deck.files[f].async('string')));
    const converted = canvasRecipe(app);
    const round = await compile(app.lib, converted, e);
    return { html, round: round.objects.length === 4 && round.objects[1].reveal === 1 && converted.connections?.length === 1,
      svg: !xml.querySelector('parsererror') && xml.querySelectorAll('.item').length === 4 && svg.includes('@keyframes trace') && svg.includes('animation:appear'),
      pptx: slides.length === 3 && first.includes('prst="rect"') && !first.includes('Target') && second.includes('<a:t>Target</a:t>') && third.includes('<p:pic>') };
  });
  check('animated SVG, reveals and clean XML', outcome.svg);
  check('editable PowerPoint objects in progressive slides', outcome.pptx);
  check('canvas recipe round trip with presentation settings', outcome.round);
  await p.evaluate(() => app.cmd('teach'));
  await p.getByRole('button', { name: 'Present', exact: true }).click();
  const lesson = p.frameLocator('iframe[title="Interactive presentation"]');
  await lesson.locator('#next').click();
  check('in-app presentation', await lesson.locator('#progress').textContent() === '2 / 3');
  await p.getByRole('button', { name: 'Exit', exact: true }).click();
  const page = await p.context().browser().newPage();
  const requests = [], errors = [];
  page.on('request', r => { if (/^https?:/.test(r.url())) requests.push(r.url()); });
  page.on('pageerror', e => errors.push(e.message));
  await page.setContent(outcome.html);
  await page.locator('#next').click();
  await page.locator('#quiz').click();
  await page.locator('.masked').press('Enter');
  check('standalone HTML quiz and keyboard reveal', !requests.length && !errors.length && await page.textContent('#note') === 'Answer' && await page.textContent('#progress') === '2 / 3', errors.join());
  await page.close();

  await p.evaluate(() => app.cmd('code'));
  await p.getByRole('button', { name: 'From canvas', exact: true }).click();
  await p.getByRole('button', { name: 'Validate', exact: true }).click();
  await p.waitForFunction(() => /Valid figure/.test(document.querySelector('dialog').textContent));
  check('validate code without replacing project', await p.evaluate(() => app.title() === 'A & B'));
  await p.keyboard.press('Escape');
  await p.locator('.menu > button').first().focus();
  await p.keyboard.press('ArrowDown');
  check('keyboard menu navigation', await p.evaluate(() => document.activeElement.dataset.cmd === 'new'));
  await p.keyboard.press('Escape');
  await p.locator('.tab.active').focus();
  await p.keyboard.press('Home');
  await p.keyboard.press('ArrowDown');
  await p.locator('#panel-shapes .tile').first().press('Space');
  check('keyboard tabs and shape insertion', await p.evaluate(() => app.editor.selected()[0]?.type === 'rect'));
  await p.locator('.upper-canvas').focus();
  await p.keyboard.press('PageDown');
  check('keyboard canvas layer selection', await p.evaluate(() => app.editor.selected()[0] === app.editor.canvas.item(0)));

  await p.keyboard.press('F6');
  check('keyboard focus moves to properties', await p.evaluate(() => !!document.activeElement.closest('#props')));
  await p.keyboard.press('Shift+F6');
  check('reverse keyboard focus returns to canvas', await p.evaluate(() => document.activeElement.matches('.upper-canvas')));

  await p.setViewportSize({ width: 820, height: 960 });
  await p.click('#toggle-right');
  check('tablet properties drawer', await p.locator('#inspector').isVisible() && await p.evaluate(() => document.querySelector('#stage').clientWidth >= 800));
  await p.keyboard.press('Escape');
  await p.setViewportSize({ width: 1500, height: 900 });

  if (browser === 'chromium') {
    const tablet = await p.context().browser().newPage({ viewport: { width: 820, height: 1050 }, hasTouch: true, isMobile: true });
    await tablet.goto(p.url());
    await tablet.waitForFunction(() => window.__ready);
    await tablet.tap('#toggle-left');
    await tablet.tap('[data-tab=shapes]');
    await tablet.locator('#panel-shapes .tile').first().tap();
    const old = await tablet.evaluate(() => app.editor.canvas.getZoom());
    const cdp = await tablet.context().newCDPSession(tablet);
    for (const [type, dx] of [['touchStart', 40], ['touchMove', 100], ['touchEnd', 0]]) {
      await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: dx ? [{ x: 200-dx, y: 400 }, { x: 200+dx, y: 400 }] : [] });
    }
    check('touch insertion and two-finger zoom', await tablet.evaluate(old => app.editor.canvas.size() === 1 && app.editor.canvas.getZoom() > old * 1.5, old));
    await tablet.close();
  }

  if (process.argv.includes('--audit')) {
    await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    for (const view of ['icons', 'shapes', 'lines', 'text', 'templates', 'uploads', 'phylopic', 'credits', 'welcome', 'science', 'teach', 'code', 'styles', 'panels', 'export']) {
      const violations = await p.evaluate(async name => {
        if (document.querySelector('[data-tab=' + name + ']')) document.querySelector('[data-tab=' + name + ']').click();
        else app.cmd(name);
        const audit = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa'] } });
        document.querySelector('dialog[open]')?.close();
        return audit.violations.map(v => [v.id, v.nodes.length, v.nodes.slice(0, 3).map(n => n.target.join())]);
      }, view);
      check('accessibility audit ' + view, !violations.length, JSON.stringify(violations));
    }
  }

  if (process.argv.includes('--benchmark')) {
    const timing = await p.evaluate(async () => {
      const e = app.editor;
      const { change } = await import('./js/workspace.js');
      const { toSVG } = await import('./js/export.js');
      const start = performance.now();
      change(app, () => {
        e.canvas.clear();
        for (let i = 0; i < 1000; i++) e.add(new fabric.Rect({ left: i % 40 * 27, top: Math.floor(i / 40) * 27,
          width: 17, height: 17, fill: '#0072b2' }), { select: false });
      });
      e.canvas.renderAll();
      const render = performance.now();
      const saved = e.toJSON();
      const svg = toSVG(e);
      const exported = performance.now();
      await e.loadJSON(saved);
      return { count: e.canvas.size(), svg: svg.length, render: Math.round(render-start), save: Math.round(exported-render), reload: Math.round(performance.now()-exported) };
    });
    check('1000 objects (ms)', timing.count === 1000 && timing.svg > 100000, JSON.stringify(timing));
  }
};
