// Smoke test installed browsers on macOS. Safari requires Remote Automation.
const { spawn } = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { serve } = require('./server.js');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const test = async () => {
  const win = window;
  while (!win.__ready) await new Promise(r => setTimeout(r, 150));
  const { app } = win;
  await app.loadTemplate('signaling');
  const e = app.editor, saved = e.toJSON();
  await e.loadJSON(saved);
  const { toSVG, toPNG, toPDF } = await import('./js/export.js');
  const pass = e.canvas.size() > 4 && toSVG(e).length > 2000 && toPNG(e).length > 2000 && (await toPDF(e)).size > 1000;
  if (!pass) throw new Error('Template, round trip or export failed');
  const { diagram, diagrams } = await import('./js/science.js');
  const { lessonSVG, powerpoint } = await import('./js/teaching.js');
  for (const [mode, [, , sample]] of Object.entries(diagrams)) {
    await app.buildFigure(diagram(mode, sample));
    if (!lessonSVG(app).includes('data-frame')) throw new Error('Diagram failed ' + mode);
  }
  if ((await powerpoint(app)).size < 1000) throw new Error('PowerPoint failed');
  return 'PASS ' + navigator.userAgent;
};
(async () => {
  let finish;
  const result = new Promise(resolve => { finish = resolve; });
  const server = await serve((req, res) => {
    if (req.url.startsWith('/result?')) {
      finish(decodeURIComponent(req.url.slice(8)));
      res.end('ok');
    } else if (req.url === '/biosketcher/smoke.html') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
      res.end(html.replace('</body>', `<script>
      (${test.toString()})().catch(String).then(async r=>{ await fetch('/result?'+encodeURIComponent(r)); document.body.textContent=r+' · You can close this test tab.'; })</script></body>`));
    } else return false;
    return true;
  });
  const url = 'http://127.0.0.1:' + server.address().port + '/biosketcher/smoke.html';
  let child, session;
  const driver = 'http://127.0.0.1:47653/session';
  const post = async (address, data) => {
    const response = await fetch(address, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    const { value } = await response.json();
    if (value?.error) throw new Error(value.message);
    return value;
  };
  try {
    if (process.argv.includes('--safari-tab')) {
      child = spawn('open', ['-g', '-a', 'Safari', url]);
    } else if (process.argv.includes('--safari')) {
      child = spawn('safaridriver', ['-p', '47653'], { stdio: 'inherit' });
      await wait(1500);
      session = (await post(driver, { capabilities: { alwaysMatch: { browserName: 'Safari' } } })).sessionId;
      await post(driver + '/' + session + '/url', { url });
    } else {
      const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'biosketcher-firefox-'));
      child = spawn('/Applications/Firefox.app/Contents/MacOS/firefox', ['-headless', '-no-remote', '-profile', profile, url], { stdio: 'inherit' });
    }
    const message = await Promise.race([result, wait(40000).then(() => 'Timed out')]);
    console.log(message);
    if (!message.startsWith('PASS ')) process.exitCode = 1;
  } finally {
    if (session) await fetch(driver + '/' + session, { method: 'DELETE' });
    child?.kill();
    server.close();
    server.closeAllConnections();
  }
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => process.exit(process.exitCode || 0));
