// Compares how the browser and Fabric.js draw each icon, to find icons the editor should
// place as embedded images instead of editable vectors.
// Start a local server on port 8765 first (python3 -m http.server 8765), then run e.g.
//   SHARD=0 SHARDS=2 node tools/check-fidelity.js bioicons healthicons
// FILTER=<regex> limits the run to matching file paths.
// Writes fidelity[-<shard>].json rows: [file, shapeDiff, colorDiff, coverage, error?]
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL });
  const shard = +(process.env.SHARD || 0), shards = +(process.env.SHARDS || 1);
  const BATCH = 250;
  const srcs = process.argv.slice(2);
  // a fresh page per batch keeps memory flat; a crashed page returns 'crash'
  let last = '';
  const run = async (start, count) => {
    const p = await b.newPage({ viewport: { width: 800, height: 600 } });
    p.on('console', (m) => { const t = m.text(); if (t.startsWith('FID ')) last = t.slice(4); });
    try {
      await p.goto('http://127.0.0.1:8765/index.html');
      await p.waitForFunction(() => window.__ready, null, { timeout: 30000 });
      return await p.evaluate(check, [srcs, shard, shards, start, count, process.env.FILTER || '']);
    } catch (e) {
      if (/crash|closed/i.test(e.message)) return 'crash';
      throw e;
    } finally { await p.close().catch(() => {}); }
  };
  const check = async ([srcs, shard, shards, start, BATCH, filter]) => {
    const L = app.lib;
    const S = 96, R = 192;
    const out = [];
    const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    // crop a render to its non-transparent bounds and fit it into S x S
    const norm = (c) => {
      const g = c.getContext('2d');
      const d = g.getImageData(0, 0, c.width, c.height).data;
      let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const o = cnv(S, S);
      if (x1 < 0) return o;
      const w = x1 - x0 + 1, h = y1 - y0 + 1, k = Math.min(S / w, S / h);
      o.getContext('2d').drawImage(c, x0, y0, w, h, (S - w * k) / 2, (S - h * k) / 2, w * k, h * k);
      return o;
    };
    const tmo = (pr, ms, what) => Promise.race([pr, new Promise((_, j) => setTimeout(() => j(new Error('timeout ' + what)), ms))]);
    const px = (c) => c.getContext('2d').getImageData(0, 0, S, S).data;
    const re = new RegExp(filter || '.');
    const todo = L.icons.filter((i, k) => srcs.includes(i.source) && re.test(i.file) && k % shards === shard);
    if (start >= todo.length) return null;
    for (const ic of todo.slice(start, start + BATCH)) {
      if (ic.imageOnly) continue;
      console.log('FID ' + ic.file);
      try {
        const img = new Image();
        await tmo(new Promise((r, j) => { img.onload = r; img.onerror = () => j(new Error('img load')); img.src = L.url(ic); }), 10000, 'img');
        const c1 = cnv(R, R);
        const k = Math.min(R / img.naturalWidth, R / img.naturalHeight);
        c1.getContext('2d').drawImage(img, 0, 0, img.naturalWidth * k, img.naturalHeight * k);
        const o = await tmo(L.toObject(ic, { size: R * 0.9 }), 10000, 'toObject');
        if (o.type === 'image') { out.push([ic.file, -2, 0, 0, 'runtime fallback']); continue; }
        const c2 = cnv(R, R);
        const sc = new fabric.StaticCanvas(c2, { width: R, height: R, enableRetinaScaling: false, renderOnAddRemove: false });
        o.set({ originX: 'center', originY: 'center', left: R / 2, top: R / 2 });
        sc.add(o);
        sc.renderAll();
        const A = px(norm(c1)), B = px(norm(c2));
        sc.dispose();
        let diff = 0, cov = 0, cdiff = 0, both = 0;
        for (let i = 0; i < S * S; i++) {
          const a = A[i * 4 + 3] > 40, bb = B[i * 4 + 3] > 40;
          if (a) cov++;
          if (a !== bb) diff++;
          if (a && bb) { both++; const j = i * 4; cdiff += Math.abs(A[j] - B[j]) + Math.abs(A[j + 1] - B[j + 1]) + Math.abs(A[j + 2] - B[j + 2]); }
        }
        out.push([ic.file, cov ? +(diff / cov).toFixed(3) : 0, both ? Math.round(cdiff / both) : 0, cov]);
      } catch (e) {
        out.push([ic.file, -1, -1, 0, String(e.message || e).slice(0, 120)]);
      }
    }
    return out;
  };
  const res = [];
  for (let start = 0; ; start += BATCH) {
    let part = await run(start, BATCH);
    if (part === 'crash') {
      // find the culprit one icon at a time
      part = [];
      for (let i = start; i < start + BATCH; i++) {
        const one = await run(i, 1);
        if (one === null) break;
        if (one === 'crash') { console.log('\nCRASH at index', i); part.push([last, -1, -1, 0, 'renderer crash']); console.log(last); }
        else part.push(...one);
      }
    }
    if (!part) break;
    res.push(...part);
    process.stdout.write(`${res.length} `);
  }
  fs.writeFileSync(`fidelity${shards > 1 ? '-' + shard : ''}.json`, JSON.stringify(res));
  const bad = res.filter((r) => r[1] === -1 || r[1] > 0.25 || r[2] > 120);
  console.log('checked', res.length, 'flagged', bad.length);
  await b.close();
})();
