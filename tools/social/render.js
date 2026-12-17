// Renders tools/social/card.html to social.png at exactly 1200x630 (the Open Graph size).
// Needs Playwright with Chromium and the Inter font installed: node tools/social/render.js
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.join(__dirname, 'card.html'));
  await p.evaluate(() => Promise.all([...document.images].map((i) => i.complete || new Promise((r) => { i.onload = i.onerror = r; }))));
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(__dirname, '..', '..', 'social.png'), clip: { x: 0, y: 0, width: 1200, height: 630 } });
  await b.close();
})();
