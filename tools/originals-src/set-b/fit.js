// usage: node fit.js stage1 [stage2...]  -> writes final svgs + contact sheet html
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = '/home/user/biosketcher/library/original';
(async () => {
  const names = process.argv.slice(2);
  let icons = [];
  for (const n of names) icons = icons.concat(JSON.parse(fs.readFileSync(path.join(__dirname, 'stage', n + '.json'))));
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent('<html><body></body></html>');
  const boxes = await page.evaluate((bodies) => bodies.map(b => {
    const d = document.createElement('div');
    d.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="-200 -200 800 800"><g>${b}</g></svg>`;
    document.body.appendChild(d);
    const bb = d.querySelector('svg > g').getBBox();
    d.remove();
    return [bb.x, bb.y, bb.width, bb.height];
  }), icons.map(i => i.body));
  for (let k = 0; k < icons.length; k++) {
    const [x, y, w, h] = boxes[k];
    const pad = Math.max(w, h) * 0.04 + 2.5;
    const W = Math.ceil(w + 2 * pad), H = Math.ceil(h + 2 * pad);
    const tx = +(pad - x + (W - w - 2 * pad) / 2).toFixed(2), ty = +(pad - y + (H - h - 2 * pad) / 2).toFixed(2);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><g transform="translate(${tx} ${ty})">${icons[k].body}</g></svg>\n`;
    const fp = path.join(OUT, icons[k].file);
    fs.mkdirSync(path.dirname(fp), { recursive: true });
    fs.writeFileSync(fp, svg);
  }
  const cells = icons.map(i => `<div class="c"><div class="i"><img src="file://${OUT}/${i.file}"></div><div class="n">${i.name}</div></div>`).join('');
  const sheet = `<html><body style="margin:0;font:11px sans-serif;background:#fff"><style>.g{display:grid;grid-template-columns:repeat(8,150px);gap:4px;padding:6px}.c{border:1px solid #ddd;text-align:center}.i{height:124px;display:flex;align-items:center;justify-content:center}.i img{max-width:120px;max-height:120px}.n{height:28px}.s img{max-width:48px;max-height:48px}</style><div class="g">${cells}</div><div class="g">${icons.map(i=>`<div class="c s"><img src="file://${OUT}/${i.file}"></div>`).join('')}</div></body></html>`;
  const hp = path.join(__dirname, 'sheet-' + names.join('-') + '.html');
  fs.writeFileSync(hp, sheet);
  await page.setViewportSize({ width: 1250, height: 800 });
  await page.goto('file://' + hp);
  await page.waitForTimeout(300);
  await page.screenshot({ path: hp.replace('.html', '.png'), fullPage: true });
  await browser.close();
  console.log('wrote', icons.length);
})();
