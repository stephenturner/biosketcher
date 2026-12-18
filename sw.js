// Scope cache names to this GitHub Pages project. Only cache static app assets.
const root = self.registration.scope;
const shell = 'biosketcher-shell:' + root;
const library = 'biosketcher-icons:' + root;
const assets = [
  'index.html', 'css/app.css', 'manifest.webmanifest', 'favicon.svg', 'icon-192.png', 'icon-512.png',
  'vendor/jszip.min.js', 'vendor/pptxgen.min.js', 'vendor/fabric.min.js', 'vendor/jspdf.umd.min.js', 'vendor/svg2pdf.umd.min.js', 'library/index.json',
  'gallery/index.json', 'figure.schema.json', 'docs/ai-guide.md',
  ...['tree', 'genes', 'circular', 'linear', 'bands', 'protein', 'pedigree', 'consort', 'prisma', 'venn', 'upset'].map(id => 'gallery/diagram-' + id + '.png'),
  ...['rnaseq', 'signaling', 'crispr', 'virus', 'tcell', 'timeline', 'screen', 'scrna', 'cell', 'layout', 'field-notes'].map(id => 'gallery/' + id + '.png'),
  ...['science', 'diagrams', 'teaching', 'navigation', 'project', 'assembly', 'print', 'csv', 'data', 'spec', 'access', 'app', 'dom', 'editor', 'export', 'library', 'panels', 'pathobjects', 'phylopic', 'props',
    'templates', 'textsearch', 'workspace', 'collection', 'lettering', 'quick', 'offline'].map(name => 'js/' + name + '.js')
].map(name => root + name);

self.addEventListener('install', event => event.waitUntil(caches.open(shell).then(cache => cache.addAll(assets))));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(root)) return;
  const url = new URL(request.url);
  url.search = '';
  const key = url.href === root ? root + 'index.html' : url.href;
  const icon = key.startsWith(root + 'library/') && key.endsWith('.svg');
  if (!icon && !assets.includes(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(icon ? library : shell);
    if (icon) {
      const hit = await cache.match(key);
      if (hit) return hit;
    }
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(key, response.clone()).catch(() => {});
      return response;
    } catch (e) {
      const saved = await cache.match(key);
      if (saved) return saved;
      // A missing thumbnail should never become an inserted icon or a cache entry.
      if (icon && request.destination === 'image') {
        const placeholder = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80"><text x="50" y="45" text-anchor="middle" fill="#516579" font-family="sans-serif">Offline</text></svg>';
        return new Response(placeholder, { headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'no-store' } });
      }
      return Response.error();
    }
  })());
});
