// End-to-end check of the editor in headless Chromium. Starts its own static server.
//   node tests/e2e.js            (needs Playwright with Chromium)
// Exits non-zero on any failed check or any page error.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };

function serve() {
  return new Promise((resolve) => {
    const s = http.createServer((req, res) => {
      const f = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    s.listen(0, '127.0.0.1', () => resolve(s));
  });
}

(async () => {
  const server = await serve();
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1500, height: 900 } });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  let fail = 0;
  const check = (name, ok, info = '') => { if (!ok) fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${info}`); };
  const n = () => p.evaluate(() => app.editor.canvas.getObjects().length);

  await p.goto(url);
  await p.waitForFunction(() => window.__ready, null, { timeout: 30000 });
  await p.evaluate(() => app.editor.canvas.clear());

  // search, topic filter, insert
  await p.fill('#iconSearch', 'mice'); await p.waitForTimeout(400);
  check('search "mice"', /\d+ icons/.test(await p.textContent('#iconCount')) && (await p.$$('#iconGrid .cell')).length > 5);
  await p.fill('#iconSearch', 'mitocondria'); await p.waitForTimeout(400);
  check('spelling correction', (await p.textContent('#iconCount')).includes('mitochondria'));
  await p.fill('#iconSearch', 'neuron'); await p.waitForTimeout(400);
  await p.click('#iconGrid .cell >> nth=0'); await p.waitForTimeout(800);
  check('insert icon', (await n()) === 1);

  // arrow from the icon sticks to it and follows it
  const box = await p.evaluate(() => { const o = app.editor.canvas.getObjects()[0]; const c = o.getCenterPoint(); const v = app.editor.canvas.viewportTransform; const r = app.editor.canvas.upperCanvasEl.getBoundingClientRect(); return { x: r.left + c.x * v[0] + v[4], y: r.top + c.y * v[3] + v[5] }; });
  await p.keyboard.press('Escape'); await p.keyboard.press('a');
  await p.mouse.move(box.x, box.y); await p.mouse.down(); await p.mouse.move(box.x + 300, box.y + 100, { steps: 8 }); await p.mouse.up();
  await p.waitForTimeout(300);
  const start = await p.evaluate(() => { const c = app.editor.canvas.getObjects().find((o) => o.type === 'connector'); return c && !!c.attachStart && c.getAbsPoints()[0]; });
  check('arrow attaches', !!start);
  await p.keyboard.press('v');
  await p.mouse.move(box.x, box.y); await p.mouse.down(); await p.mouse.move(box.x - 40, box.y - 80, { steps: 8 }); await p.mouse.up();
  await p.waitForTimeout(300);
  const moved = await p.evaluate(() => app.editor.canvas.getObjects().find((o) => o.type === 'connector').getAbsPoints()[0]);
  check('arrow follows icon', start && Math.hypot(moved.x - start.x, moved.y - start.y) > 20);

  // brush, text, shape
  await p.evaluate(() => app.setTool('brush', { kind: 'bilayer' }));
  await p.mouse.move(box.x - 250, box.y + 220); await p.mouse.down();
  for (let i = 0; i <= 20; i++) await p.mouse.move(box.x - 250 + i * 20, box.y + 220 + Math.sin(i / 3) * 30);
  await p.mouse.up();
  await p.keyboard.press('Escape'); await p.keyboard.press('t');
  await p.mouse.click(box.x + 200, box.y - 150); await p.keyboard.type('Ca2+ signaling'); await p.keyboard.press('Escape');
  await p.click('.tab[data-tab=shapes]'); await p.click('#panel-shapes .tile >> nth=1');
  await p.waitForTimeout(400);
  const types = await p.evaluate(() => app.editor.canvas.getObjects().map((o) => o.type));
  check('brush, text and shape', ['polymer', 'textbox', 'connector'].every((t) => types.includes(t)), types.join(','));

  // undo and redo
  await p.waitForTimeout(400);
  const before = await n();
  await p.keyboard.press('Escape');
  await p.keyboard.press('Control+z'); await p.waitForTimeout(400);
  const undone = await n();
  await p.keyboard.press('Control+Shift+z'); await p.waitForTimeout(400);
  check('undo/redo', undone === before - 1 && (await n()) === before, `${before} ${undone} ${await n()}`);

  // exports and project round trip
  const ex = await p.evaluate(async () => {
    const m = await import('./js/export.js');
    return { png: m.toPNG(app.editor, { scale: 2 }).length, svg: m.toSVG(app.editor).length, pdf: (await m.toPDF(app.editor)).size };
  });
  check('exports', ex.png > 10000 && ex.svg > 10000 && ex.pdf > 5000, JSON.stringify(ex));
  const rt = await p.evaluate(async () => { const j = app.editor.toJSON(); const k = app.editor.canvas.getObjects().length; await app.editor.loadJSON(JSON.parse(JSON.stringify(j))); return [k, app.editor.canvas.getObjects().length]; });
  check('project round trip', rt[0] === rt[1], rt.join(' -> '));

  // every template builds
  for (const id of ['rnaseq', 'signaling', 'crispr', 'virus', 'tcell', 'timeline', 'screen', 'scrna', 'cell', 'layout']) {
    await p.evaluate((id) => app.loadTemplate(id), id);
    await p.waitForTimeout(500);
    check(`template ${id}`, (await n()) > 3);
  }

  check('no page errors', !errs.length, errs.slice(0, 5).join(' | '));
  await b.close();
  server.close();
  console.log(fail ? `\n${fail} failed` : '\nall passed');
  process.exit(fail ? 1 : 0);
})();
