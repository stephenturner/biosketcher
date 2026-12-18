const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const TYPES = { '.webmanifest': 'application/manifest+json', '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };

function serve(handler) {
  return new Promise((resolve) => {
    const s = http.createServer((req, res) => {
      if (handler?.(req, res)) return;
      const name = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (!name.startsWith('/biosketcher/')) { res.writeHead(404); return res.end(); }
      const f = path.join(ROOT, name.slice('/biosketcher/'.length));
      if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    s.listen(0, '127.0.0.1', () => resolve(s));
  });
}

module.exports = { serve, ROOT };
