import { note, sheet } from './workspace.js';

export const registration = navigator.serviceWorker?.register('./sw.js').catch(() => null);
export function offline(app) {
  sheet('Offline access', ({ body, action }) => {
    const status = note('');
    body.append(note('Use your browser’s Install app or Add to Home Screen option where available. The editor caches opened icons on this device. PhyloPic search requires a connection.'),
      note('Download the entire library for offline searches and templates. Allow about 250 MB plus browser storage overhead. Keep this tab open.'), status);
    registration?.then(r => { if (r) navigator.serviceWorker.ready.then(() => { status.textContent = 'Editor available offline.'; }); });
    if (!registration) status.textContent = 'Offline access needs HTTPS or localhost and service workers.';
    const cacheName = 'biosketcher-icons:' + new URL('./', location.href).href;
    const clear = action('Clear cached icons', async () => {
      await caches.delete(cacheName);
      status.textContent = 'Cached icons cleared.';
    });
    body.append(clear);
    action('Download icons', async () => {
      if (!await registration) throw new Error('Service workers are unavailable here.');
      await navigator.serviceWorker.ready;
      const cache = await caches.open(cacheName);
      const icons = app.lib.icons.slice();
      let done = 0, failed = 0;
      clear.disabled = true;
      async function worker() {
        while (icons.length) {
          const url = app.lib.url(icons.pop());
          try {
            if (!await cache.match(url)) await cache.add(url);
          } catch { failed++; }
          status.textContent = `${++done} / ${app.lib.icons.length} checked, ${failed} failed.`;
        }
      }
      await Promise.all(Array.from({ length: 6 }, worker));
      clear.disabled = false;
      if (failed) throw new Error('Check storage and connection, then retry.');
      status.textContent = 'All icons available offline.';
    }, true);
  });
}
