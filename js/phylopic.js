/* global fabric */
// Live search of PhyloPic (https://www.phylopic.org) silhouettes through its public API.
// Runs in the browser, so it needs network access to api.phylopic.org and images.phylopic.org.
import { h, $, toast } from './dom.js';
import { svgToObject } from './library.js';

const API = 'https://api.phylopic.org';
const HDR = { Accept: 'application/vnd.phylopic.v2+json' };
let build = null;

async function getJSON(url) {
  const r = await fetch(url, { headers: HDR });
  if (!r.ok) throw new Error(`PhyloPic answered ${r.status}`);
  return r.json();
}

async function ensureBuild() {
  if (build) return build;
  const d = await getJSON(API + '/');
  build = d.build;
  return build;
}

function licenseKey(href = '') {
  if (/publicdomain\/zero/.test(href)) return 'cc0';
  if (/publicdomain\/mark/.test(href)) return 'pd';
  if (/by-sa\/3/.test(href)) return 'cc-by-sa-3.0';
  if (/by-sa\/4/.test(href)) return 'cc-by-sa-4.0';
  if (/by\/3/.test(href)) return 'cc-by-3.0';
  if (/by\/4/.test(href)) return 'cc-by-4.0';
  if (/by-nc/.test(href)) return 'nc';
  return 'cc-by-4.0';
}

async function search(q) {
  const b = await ensureBuild();
  const name = q.trim().toLowerCase().replace(/\s+/g, ' ');
  // autocomplete gives normalised clade names; use the best few
  const ac = await getJSON(`${API}/autocomplete?build=${b}&query=${encodeURIComponent(name)}`).catch(() => ({ matches: [] }));
  const names = (ac.matches || []).slice(0, 4);
  if (!names.length) names.push(name);
  const images = [];
  const seen = new Set();
  for (const nm of names) {
    const nodes = await getJSON(`${API}/nodes?build=${b}&filter_name=${encodeURIComponent(nm)}&page=0`).catch(() => null);
    const node = nodes?._links?.items?.[0];
    if (!node) continue;
    const uuid = node.href.split('/').pop().split('?')[0];
    const imgs = await getJSON(`${API}/images?build=${b}&filter_clade=${uuid}&embed_items=true&page=0`).catch(() => null);
    for (const it of imgs?._embedded?.items || []) {
      if (seen.has(it.uuid)) continue;
      seen.add(it.uuid);
      images.push(it);
    }
    if (images.length > 40) break;
  }
  return images;
}

export function initPhyloPicPanel(app) {
  const p = $('#panel-phylopic');
  p.classList.add('scroll');
  p.appendChild(h('h3', {}, 'PhyloPic silhouettes'));
  p.appendChild(h('p', { class: 'note' }, 'Search over 10,000 organism silhouettes by common or scientific name (e.g. "mus musculus", "drosophila", "arabidopsis", "homo"). Results load live from phylopic.org; non-commercial (NC) images are hidden.'));
  const inp = h('input', { type: 'search', placeholder: 'Search a taxon…' });
  const go = h('button', { class: 'btn', style: { marginTop: '6px' } }, 'Search PhyloPic');
  const status = h('div', { class: 'note' });
  const grid = h('div', { class: 'grid', style: { padding: 0, overflow: 'visible' } });
  p.append(inp, go, status, grid);

  async function run() {
    const q = inp.value.trim();
    if (!q) return;
    grid.innerHTML = '';
    status.textContent = 'Searching…';
    try {
      const items = await search(q);
      const ok = items.filter((it) => licenseKey(it._links?.license?.href) !== 'nc' && it._links?.vectorFile?.href);
      status.textContent = ok.length ? `${ok.length} silhouettes` : 'No silhouettes found. Try a scientific name.';
      for (const it of ok) {
        const thumb = (it._links.thumbnailFiles || [])[0]?.href || it._links.vectorFile.href;
        const node = it._links.specificNode?.title || q;
        const contrib = it._links.contributor?.title || it.attribution || 'PhyloPic contributor';
        const lic = licenseKey(it._links.license.href);
        const data = { svg: it._links.vectorFile.href, name: node, author: it.attribution || contrib, license: lic, url: `https://www.phylopic.org/images/${it.uuid}` };
        const cell = h('button', { class: 'cell', draggable: 'true', title: `${node}\n${data.author}\n${app.lib.licenses[lic]?.name || lic}` }, h('img', { src: thumb, loading: 'lazy', alt: node }));
        cell.addEventListener('click', () => app.insertPhyloPic(data));
        cell.addEventListener('dragstart', (e) => e.dataTransfer.setData('application/x-biosketcher-phylopic', JSON.stringify(data)));
        grid.appendChild(cell);
      }
    } catch (e) {
      console.error(e);
      status.textContent = 'Could not reach PhyloPic (' + e.message + '). Check your connection, or download SVGs from phylopic.org and drop them on the canvas.';
    }
  }
  go.addEventListener('click', run);
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') run(); });

  app.insertPhyloPic = async (data, at = null) => {
    try {
      const r = await fetch(data.svg);
      const svg = await r.text();
      const o = await svgToObject(svg, 160);
      o.meta = { kind: 'phylopic', name: data.name, source: 'phylopic', license: data.license, author: data.author, url: data.url };
      o.name = data.name;
      app.editor.add(o, { center: !at, at });
    } catch (e) {
      toast('Could not load silhouette: ' + e.message);
    }
  };
}
