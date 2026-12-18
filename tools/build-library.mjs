#!/usr/bin/env node
// Builds library/index.json and optimized SVG copies from the open icon sources.
//
// Usage:
//   node tools/build-library.mjs --bioicons <path to bioicons clone> \
//        --healthicons <healthicons dir> --maki <@mapbox/maki dir> --iconify <node_modules dir>
//
// Needs `svgo`, `@iconify/utils` and the @iconify-json packs listed below to be
// resolvable from the --iconify directory. Original (project-drawn) icons in
// library/original are indexed from their manifest-*.json files.

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { tagLibrary } from './tag-library.mjs';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, v, i, a) => (v.startsWith('--') ? acc.concat([[v.slice(2), a[i + 1]]]) : acc), [])
);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const LIB = path.join(ROOT, 'library');
const req = createRequire(path.join(path.resolve(args.iconify || '.'), 'x.js'));
const { optimize } = req('svgo');
const { iconToSVG, iconToHTML, replaceIDs, getIconData } = req('@iconify/utils');

const LICENSES = {
  'cc0': { name: 'CC0 1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/', attribution: false },
  'pd': { name: 'Public domain', url: 'https://creativecommons.org/publicdomain/mark/1.0/', attribution: false },
  'cc-by-3.0': { name: 'CC BY 3.0', url: 'https://creativecommons.org/licenses/by/3.0/', attribution: true },
  'cc-by-4.0': { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/', attribution: true },
  'cc-by-sa-3.0': { name: 'CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0/', attribution: true, sharealike: true },
  'cc-by-sa-4.0': { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/', attribution: true, sharealike: true },
  'mit': { name: 'MIT', url: 'https://opensource.org/licenses/MIT', attribution: true },
  'bsd': { name: 'BSD', url: 'https://opensource.org/licenses/BSD-3-Clause', attribution: true },
  'apache-2.0': { name: 'Apache 2.0', url: 'https://www.apache.org/licenses/LICENSE-2.0', attribution: true },
};

const SOURCES = {
  original: { name: 'BioSketcher originals', url: 'https://github.com/', note: 'Drawn for this project, CC0' },
  bioicons: { name: 'Bioicons', url: 'https://bioicons.com', note: 'Includes Servier Medical Art and DBCLS TogoTV icons' },
  healthicons: { name: 'Health Icons', url: 'https://healthicons.org' },
  'medical-icon': { name: 'Medical Icons (Samuel Frémont)', url: 'https://github.com/samcome/webfont-medical-icons' },
  'game-icons': { name: 'Game-icons.net', url: 'https://game-icons.net' },
  'fluent-emoji': { name: 'Fluent Emoji (Microsoft)', url: 'https://github.com/microsoft/fluentui-emoji' },
  openmoji: { name: 'OpenMoji', url: 'https://openmoji.org' },
  maki: { name: 'Maki', url: 'https://github.com/mapbox/maki' },
};

const licIdx = Object.keys(LICENSES);
const srcIdx = Object.keys(SOURCES);
const icons = []; // [name, source, category, license, author, file, tags]
// Refresh CC0 packs without requiring unrelated upstream checkouts.
if (args.extend) {
  const old = JSON.parse(fs.readFileSync(path.join(LIB, 'index.json'), 'utf8'));
  Object.assign(SOURCES, old.sources);
  for (const row of old.icons) {
    const source = old.sourceKeys[row[1]];
    if (['original', 'healthicons', 'maki'].includes(source)) continue;
    if (!srcIdx.includes(source)) throw new Error('Unknown source ' + source);
    icons.push([row[0], srcIdx.indexOf(source), row[2], licIdx.indexOf(old.licenseKeys[row[3]]), ...row.slice(4, 7)]);
  }
}
let bytesIn = 0, bytesOut = 0, failed = 0;

function slug(s) {
  return String(s).normalize('NFKD').replace(/[^\w.-]+/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
}

function svgoOpt(svg, prefix) {
  // Inline every CSS rule (the editor recolours via fill/stroke attributes), then drop leftovers.
  let out = optimize(svg, {
    multipass: svg.length < 300000,
    floatPrecision: 2,
    plugins: [
      { name: 'preset-default', params: { overrides: { cleanupIds: { minify: true }, inlineStyles: { onlyMatchedOnce: false } } } },
      'convertStyleToAttrs',
      { name: 'prefixIds', params: { prefix, delim: '-' } },
      'removeScripts',
      { name: 'removeAttrs', params: { attrs: ['data-.*'] } },
    ],
  }).data;
  if (!/<style/.test(out)) out = out.replace(/\sclass="[^"]*"/g, '');
  return out;
}

function ensureViewBox(svg) {
  if (/viewBox=/i.test(svg)) return svg;
  const w = /<svg[^>]*\swidth="([\d.]+)/.exec(svg), h = /<svg[^>]*\sheight="([\d.]+)/.exec(svg);
  if (w && h) return svg.replace('<svg', `<svg viewBox="0 0 ${w[1]} ${h[1]}"`);
  return svg;
}

// Illustrator and draw.io exports wrap content in <switch> with a <foreignObject> first and an SVG
// fallback after it. Fabric can't draw foreignObject, but any foreignObject taints a canvas the SVG is drawn on, so drop both.
function preclean(svg) {
  return svg
    .replace(/<foreignObject\b[^>]*\/>/g, '')
    .replace(/<foreignObject\b[\s\S]*?<\/foreignObject>/g, '')
    .replace(/<\/?switch\b[^>]*>/g, '');
}

function writeIcon(rel, svg, prefix) {
  const out = path.join(LIB, rel);
  svg = preclean(svg);
  if (!args.force && fs.existsSync(out)) { bytesIn += svg.length; bytesOut += fs.statSync(out).size; return true; }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  bytesIn += svg.length;
  let o;
  try { o = svgoOpt(svg, prefix); } catch (e) { failed++; return false; } // malformed upstream file: leave it out
  o = ensureViewBox(o);
  bytesOut += o.length;
  fs.writeFileSync(out, o);
  return true;
}

function add(name, source, category, license, author, file, tags = []) {
  icons.push([name, srcIdx.indexOf(source), category, licIdx.indexOf(license), author || '', file, tags.join(', ')]);
}

const pretty = (s) => s.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();

// ---- Originals (already clean; only indexed + lightly optimized copies are kept in place)
for (const m of fs.readdirSync(path.join(LIB, 'original')).filter((f) => /^manifest-.*\.json$/.test(f))) {
  for (const e of JSON.parse(fs.readFileSync(path.join(LIB, 'original', m), 'utf8'))) {
    const p = path.join(LIB, 'original', e.file);
    if (!fs.existsSync(p)) continue;
    add(e.name, 'original', pretty(e.category), 'cc0', 'BioSketcher', 'original/' + e.file, e.tags || []);
  }
}

// ---- Bioicons
if (args.bioicons && !args.extend) {
  const base = path.join(args.bioicons, 'static/icons');
  const list = JSON.parse(fs.readFileSync(path.join(base, 'icons.json'), 'utf8'));
  const authors = JSON.parse(fs.readFileSync(path.join(base, 'authors.json'), 'utf8'));
  SOURCES.bioicons.authors = authors;
  const licMap = { 'cc-0': 'cc0', 'cc-by-3.0': 'cc-by-3.0', 'cc-by-4.0': 'cc-by-4.0', 'cc-by-sa-3.0': 'cc-by-sa-3.0', 'cc-by-sa-4.0': 'cc-by-sa-4.0', mit: 'mit', bsd: 'bsd' };
  let n = 0;
  for (const e of list) {
    const src = path.join(base, e.license, e.category, e.author, e.name + '.svg');
    if (!fs.existsSync(src) || fs.statSync(src).size === 0) continue; // a few upstream files are empty
    const rel = `bioicons/${slug(e.category)}/${slug(e.name)}__${slug(e.author)}.svg`;
    if (!writeIcon(rel, fs.readFileSync(src, 'utf8'), 'b' + n.toString(36))) continue;
    add(pretty(e.name), 'bioicons', pretty(e.category), licMap[e.license], e.author.replace(/[_-]+/g, ' '), rel, []);
    if (++n % 250 === 0) console.log('bioicons', n, new Date().toISOString());
  }
}

// ---- Health Icons (CC0). currentColor is replaced with a default ink colour so icons can be recoloured.
if (args.healthicons) {
  const base = path.join(args.healthicons, 'public/icons');
  const meta = JSON.parse(fs.readFileSync(path.join(base, 'meta-data.json'), 'utf8'));

  for (const e of meta) {
    for (const style of ['filled', 'outline']) {
      const src = path.join(base, 'svg', style, e.path + '.svg');
      if (!fs.existsSync(src)) continue;
      const svg = fs.readFileSync(src, 'utf8').replace(/currentColor/g, '#33475b');
      const rel = `healthicons/${style}/${e.path}.svg`;
      if (!writeIcon(rel, svg, 'health-' + slug(e.path) + '-' + style)) continue;
      const tags = (e.tags || []).filter((t) => !t.includes(':'));
      add(`${e.title}${style === 'outline' ? ' (outline)' : ''}`, 'healthicons', 'Health ' + pretty(e.category), 'cc0', 'Health Icons', rel, tags);
    }
  }
}

// Map symbols for field surveys, public health and study locations.
if (args.maki) {
  const dir = path.join(args.maki, 'icons');
  for (const file of fs.readdirSync(dir).sort()) {
    if (!file.endsWith('.svg')) continue;
    const name = path.basename(file, '.svg');
    const rel = 'maki/' + file;
    if (writeIcon(rel, fs.readFileSync(path.join(dir, file), 'utf8'), 'maki-' + name))
      add(pretty(name), 'maki', 'Map symbols', 'cc0', 'Mapbox', rel, ['cartography']);
  }
}
if (args.extend) {
  if (!args.maki || !args.healthicons) throw new Error('Supply both CC0 packs with --extend true.');
  const old = JSON.parse(fs.readFileSync(path.join(LIB, 'index.json'), 'utf8'));
  const order = new Map(old.icons.map((row, i) => [row[5], i]));
  // Retain existing search tags when using an older release of an upstream pack.
  for (const row of icons) {
    const original = old.icons[order.get(row[5])];
    if (original) row.splice(0, 7, ...original.slice(0, 7));
  }
  const paths = new Set(icons.map(row => row[5]));
  for (const file of order.keys()) if (!paths.has(file)) throw new Error('Missing existing icon ' + file);
  icons.sort((a, b) => (order.get(a[5]) ?? Infinity) - (order.get(b[5]) ?? Infinity));
}

// ---- Iconify packs: curated science-relevant subsets
if (args.iconify && !args.extend) {
  const TOK = new Set(`dna rna virus bacteria bacterium microbe microscope test tube flask vial pipette syringe pill pills capsule
    medical medicine heart lungs lung liver kidney kidneys stomach brain neuron skull bone bones tooth eye ear blood vein drop droplet
    chemical chemistry potion petri lab scientist beaker mushroom spore spores fungus plant leaf leaves sprout seedling seed flower
    mouse rat fish frog fly mosquito tick worm bee bird insect spider butterfly snail beetle chromosome helix biohazard radioactive
    toxic poison stethoscope bandage scalpel thermometer hospital ambulance organ muscle intestine intestines bowel pancreas uterus womb
    sperm embryo fetus nerve cancer tumor lymph immune antibody protein enzyme tissue anatomy anatomical cow pig
    sheep goat chicken monkey dog cat rabbit horse bat whale shark jellyfish octopus crab shrimp coral algae cactus wheat corn rice
    grain dropper magnet crystal lens telescope computer laptop database server cloud chart graph network gear robot globe earth
    rooster hen chick hamster mole hedgehog zebra lizard snake turtle crocodile dinosaur seal dolphin squid lobster oyster ladybug
    cricket cockroach scorpion microbes cells cell molecule atom vaccine injection xray x-ray dissection coronavirus hepatitis ebola
    bloodcell nucleus amoeba tadpole koala panda elephant mammoth deer giraffe camel llama kangaroo herb clover tulip rose sunflower
    seedling evergreen deciduous palm cactus genome genetics infection allergy pathology radiology laboratory pharmacy`.split(/\s+/));
  const BAN = /(tone|skin|wrestl|juggl|playing|dancer|wheelchair|walking|running|kneeling|standing|swimming|surfing|rowing|cartwheel|holding|couple|family|bunny|fairy|angel|superhero|genie|merperson|dagger|blade|jaws|battle|-bot|bot-|skull|tentacle|freeze|bleeding|claw|tattoo|pirate|ninja|santa|sword|gun|knife|axe|helmet|armor|shield|castle|crown|skull-crossed|alien|zombie|demon|devil|blood-splat|bloody|dead|death|killer|weapon|bow|arrow-|grenade|bomb|fight|punch|boxing|horror|ghost|monster|vampire|witch|cards|dice|chess|game|football|soccer|basketball|baseball|golf|tennis|beer|wine|cocktail|cigarette|smoking|face-with|kiss|sad|angry|cry|laugh|smil|grin|wink|flag|clock|hourglass|police|religion|church|cross-mark|fire-|mage|wizard|potion-ball|orc|troll|goblin|elf|dwarf|magic|spell|rune|curse|soul|spirit)/;
  const packs = [
    ['game-icons', 'game-icons', 'cc-by-3.0', 'Game-icons.net contributors'],
    ['fluent-emoji-flat', 'fluent-emoji', 'mit', 'Microsoft'],
    ['openmoji', 'openmoji', 'cc-by-sa-4.0', 'OpenMoji'],
    ['medical-icon', 'medical-icon', 'mit', 'Samuel Frémont'],
  ];
  for (const [pk, source, lic, author] of packs) {
    const data = req(`@iconify-json/${pk}/icons.json`);
    let n = 0;
    for (const name of Object.keys(data.icons)) {
      const toks = name.split('-');
      if (pk !== 'medical-icon') {
        if (!toks.some((t) => TOK.has(t))) continue;
        if (BAN.test(name)) continue;
      }
      const icon = getIconData(data, name);
      if (!icon) continue;
      const r = iconToSVG(icon, { height: 'auto' });
      let body = r.body;
      if (pk === 'game-icons' || pk === 'medical-icon') body = body.replace(/currentColor/g, '#33475b');
      const svg = iconToHTML(replaceIDs(body, pk[0] + n.toString(36)), { ...r.attributes, xmlns: 'http://www.w3.org/2000/svg' });
      const rel = `${source}/${name}.svg`;
      writeIcon(rel, svg, pk.slice(0, 2) + n.toString(36));
      const cat = { 'game-icons': 'Silhouettes', 'fluent-emoji': 'Emoji (color)', openmoji: 'Emoji (OpenMoji)', 'medical-icon': 'Medical symbols' }[source];
      add(pretty(name), source, cat, lic, author, rel, []);
      n++;
    }
    console.log(pk, n);
  }
}

// Icons the canvas engine cannot draw faithfully (found by tools/check-fidelity.js) are
// flagged so the editor places them as embedded SVG images instead of editable vectors.
const fbFile = path.join(LIB, 'fallback.json');
const fb = new Set(fs.existsSync(fbFile) ? JSON.parse(fs.readFileSync(fbFile, 'utf8')) : []);
let nFallback = 0;
for (const ic of icons) {
  // masks, filters and patterns are not supported by the canvas parser
  if (fb.has(ic[5]) || /<(mask|filter|pattern)[\s>]/.test(fs.readFileSync(path.join(LIB, ic[5]), 'utf8'))) { ic[7] = 1; nFallback++; }
}
console.log('image-only icons:', nFallback);

for (const ic of icons) if (ic[7] === undefined) ic[7] = 0;
const index = { version: 2, built: new Date().toISOString().slice(0, 10), licenses: LICENSES, licenseKeys: licIdx, sources: SOURCES, sourceKeys: srcIdx, fields: ['name', 'source', 'category', 'license', 'author', 'file', 'tags', 'imageOnly'], icons };
// fix names, add thesaurus concepts and topics (see tools/tag-library.mjs)
const tagged = tagLibrary(index);
console.log('names fixed:', tagged.fixed, 'concepts:', tagged.concepts);
fs.writeFileSync(path.join(LIB, 'index.json'), JSON.stringify(index));
console.log(`icons: ${icons.length}, svgo failures: ${failed}, ${(bytesIn / 1e6).toFixed(1)} MB -> ${(bytesOut / 1e6).toFixed(1)} MB`);
