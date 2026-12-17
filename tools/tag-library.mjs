#!/usr/bin/env node
// Cleans icon names and adds search metadata to library/index.json.
//
//   node tools/tag-library.mjs          # rewrite library/index.json in place
//
// build-library.mjs calls tagLibrary() itself, so this CLI is only needed after editing
// tools/thesaurus.mjs or the name fixes below. What it does:
//   1. fixes misspelled and run-together words in upstream icon names (NAME_FIXES, colour words)
//   2. tags each icon with thesaurus concepts found in its name or upstream tags
//   3. assigns topics from the source category and from those concepts
// Display names change; file paths never do.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { words, tokens } from '../js/textsearch.js';
import { TOPICS, CATEGORY_TOPICS, CONCEPTS } from './thesaurus.mjs';

// Misspellings and run-together words found by spell-checking upstream names. Keys are
// lowercase whole words; values replace them (capitalised to match when the word starts the name).
export const NAME_FIXES = {
  // misspellings
  actine: 'actin', ampulle: 'ampoule', anclystoma: 'ancylostoma', asexsual: 'asexual',
  assymetrical: 'asymmetrical', behin: 'behind', bilharzie: 'bilharzia', blastcyst: 'blastocyst',
  caloriemeter: 'calorimeter', carot: 'carrot', catapillar: 'caterpillar', celegans: 'C. elegans',
  chlamydomona: 'Chlamydomonas', choleocystitis: 'cholecystitis', compartement: 'compartment',
  cros: 'cross', crossection: 'cross section', crosssection: 'cross section', cultuure: 'culture',
  quipment: 'equipment', cysticerus: 'cysticercus', defferrentiation: 'differentiation',
  detailled: 'detailed', drosal: 'dorsal', ehystolica: 'histolytica', throphozoite: 'trophozoite',
  embolsim: 'embolism', embyronated: 'embryonated', emtpycell: 'empty cell', emptycell: 'empty cell',
  endoplasmatic: 'endoplasmic', epithel: 'epithelium', eptihel: 'epithelium', fertlized: 'fertilized',
  fluoresent: 'fluorescent', glas: 'glass', gobelet: 'goblet', hematopoesis: 'hematopoiesis',
  hematopoetic: 'hematopoietic', hepatits: 'hepatitis', incompent: 'incompetent',
  insufficeny: 'insufficiency', insufficency: 'insufficiency',
  ligt: 'light', miracidum: 'miracidium', myracidum: 'miracidium', myeclium: 'mycelium',
  mitochondrium: 'mitochondrion', nucleid: 'nucleic', octogonal: 'octagonal',
  paraesophagal: 'paraesophageal', phlebetis: 'phlebitis', platetelet: 'platelet', positve: 'positive',
  radition: 'radiation', recyling: 'recycling', relesase: 'release', respiartory: 'respiratory',
  rodtococcus: 'Rhodococcus', sarcoplasmatic: 'sarcoplasmic', serveral: 'several', shor: 'short',
  skelton: 'skeleton', spoted: 'spotted', sporocyt: 'sporocyst', squamos: 'squamous',
  straigh: 'straight', stratiedifed: 'stratified', submaxiallry: 'submaxillary', tabacco: 'tobacco',
  thuna: 'tuna', transkription: 'transcription', uracile: 'uracil', vene: 'vein',
  vestibulsospinal: 'vestibulospinal', crohns: "Crohn's", schrodingers: "Schrödinger's",
  insitu: 'in situ', leucin: 'leucine',
  // run-together words
  bloodconcentration: 'blood concentration', buechnerfunnel: 'Büchner funnel',
  calciumsensing: 'calcium sensing', cleanbench: 'clean bench', clubrod: 'club rod',
  colorcalling: 'color calling', dilutionseries: 'dilution series', dyetray: 'dye tray',
  earthcolor: 'earth color', earthmoss: 'earth moss', embryoearly: 'embryo early',
  embryolate: 'embryo late', gasbubbles: 'gas bubbles', glassslide: 'glass slide',
  glassslideflat: 'glass slide flat', guineapig: 'guinea pig', halfcircle: 'half circle',
  ionchannel: 'ion channel', labbook: 'lab book', labcoat: 'lab coat', lowerbody: 'lower body',
  markedsilkworm: 'marked silkworm', measuringcylinder: 'measuring cylinder',
  mousekidney: 'mouse kidney', nolid: 'no lid', notext: 'no text', nucleardivision: 'nuclear division',
  pacbiosequencer: 'PacBio sequencer', protectivegown: 'protective gown', quarteroval: 'quarter oval',
  roundsquished: 'round squished', boxyoval: 'boxy oval', serverroom: 'server room',
  singlecell: 'single cell', spraybottle: 'spray bottle', squarerounded: 'square rounded',
  stirringplate: 'stirring plate', telsontail: 'telson tail', thermalcycler: 'thermal cycler',
  twosides: 'two sides', waterbottle: 'water bottle', withcirclelabel: 'with circle label',
  withlabels: 'with labels', withrectanglelabel: 'with rectangle label', darkbg: 'dark background',
  lightbg: 'light background', redbloodcell: 'red blood cell', testtube: 'test tube',
  genomesequencer: 'genome sequencer', fruitfly: 'fruit fly', seastar: 'sea star',
  screwcap: 'screw cap', postembryo: 'post-embryo', blackeyes: 'black eyes',
  stackedbar: 'stacked bar',
};
// "submaxiallry glad" is the only place "glad" means gland
const PHRASE_FIXES = [[/\bsubmaxillary glad\b/i, 'submaxillary gland']];

// Colour compounds such as "lightblue" or "orangelightgreen" are split into words.
const COLOR_PARTS = ['light', 'dark', 'darker', 'bright', 'medium', 'blue', 'red', 'green', 'yellow',
  'purple', 'pink', 'orange', 'gray', 'grey', 'magenta', 'white', 'black', 'brown', 'cap'];
function splitColor(w) {
  // dynamic programming over the colour vocabulary; null unless the whole word splits into 2+ parts
  const best = [[]];
  for (let i = 1; i <= w.length; i++) {
    for (const p of COLOR_PARTS) {
      if (i >= p.length && best[i - p.length] && w.slice(i - p.length, i) === p) {
        const cand = [...best[i - p.length], p];
        if (!best[i] || cand.length < best[i].length) best[i] = cand;
      }
    }
  }
  const r = best[w.length];
  return r && r.length > 1 ? r.join(' ') : null;
}

// Brand names written in camelCase that must not be split
const KEEP_CAMEL = /^(PyTorch|TensorFlow|PacBio|MiSeq|NextSeq|NovaSeq|HiSeq|GitHub|JavaScript|CytoFlex|NanoDrop|iPSC|mRNA|tRNA|rRNA|miRNA|siRNA|lncRNA|scRNA|sgRNA|gRNA|DNase|RNase|qPCR|McDonald)$/;

export function fixName(name) {
  let s = name;
  // split camelCase display names into words, except brand names
  s = s.replace(/[A-Za-z]+/g, (w) => {
    if (KEEP_CAMEL.test(w)) return w;
    const parts = w.replace(/([a-z])([A-Z])/g, '$1 $2').split(' ');
    return parts.every((p) => p.length >= 3) ? parts.join(' ') : w;
  });
  s = s.replace(/[A-Za-z]+/g, (w) => {
    const lw = w.toLowerCase();
    let to = NAME_FIXES[lw] ?? splitColor(lw);
    if (to == null || to === lw) return w;
    if (w[0] === w[0].toUpperCase() && w[0] !== w[0].toLowerCase()) to = to[0].toUpperCase() + to.slice(1);
    return to;
  });
  for (const [re, to] of PHRASE_FIXES) s = s.replace(re, to);
  s = s.replace(/\b([a-z]{3,})(\d+)\b/g, '$1 $2'); // "sequencer9" -> "sequencer 9"
  return s.replace(/\s+/g, ' ').trim();
}

export function parseConcepts(text = CONCEPTS) {
  const topicKeys = Object.keys(TOPICS);
  const out = [];
  // match: terms that tag an icon when found; tags: words the icon gets
  const push = (topics, match, tags, not) => out.push({ topics, terms: tags, not, seqs: match.map((t) => tokens(t)).filter((x) => x.length) });
  for (const line of text.split('\n')) {
    const m = /^([A-Z,]+):\s*(.+)$/.exec(line.trim());
    if (!m) continue;
    const topics = m[1].split(',').map((t) => { const k = topicKeys.indexOf(t); if (k < 0) throw new Error('unknown topic ' + t); return k; });
    let body = m[2];
    const not = new Set();
    body = body.replace(/\s-([a-z0-9]+)/g, (_, w) => { tokens(w).forEach((t) => not.add(t)); return ''; });
    const [left, right] = body.split('|');
    const items = left.split(',').map((x) => x.trim()).filter(Boolean);
    if (right === undefined) {
      const terms = items.flatMap((x) => x.split('/').map((y) => y.trim()));
      push(topics, terms, terms, not);
    } else {
      const parents = right.split(',').map((x) => x.trim()).filter(Boolean);
      for (const it of items) {
        const syn = it.split('/').map((y) => y.trim()).filter(Boolean);
        push(topics, syn, [...syn, ...parents], not);
      }
      // parent words are a hierarchy (rodent, mammal, animal), not synonyms: one concept each
      for (const pw of parents) push(topics, [pw], [pw], not);
    }
  }
  return out;
}

const hasSeq = (hay, seq) => {
  outer: for (let i = 0; i + seq.length <= hay.length; i++) {
    for (let k = 0; k < seq.length; k++) if (hay[i + k] !== seq[k]) continue outer;
    return true;
  }
  return false;
};

// index: the object build-library.mjs writes. Icons are arrays in index.fields order.
export function tagLibrary(index) {
  const concepts = parseConcepts();
  const topicKeys = Object.keys(TOPICS);
  const OTHER = topicKeys.indexOf('OTHER');
  const F = (n) => index.fields.indexOf(n);
  const iName = F('name'), iCat = F('category'), iTags = F('tags');
  let fixed = 0;
  for (const ic of index.icons) {
    const nn = fixName(ic[iName]);
    if (nn !== ic[iName]) { fixed++; ic[iName] = nn; }
    // whole-word sequences to search for concept terms: the name, and each upstream tag
    const seqs = [tokens(ic[iName]), ...String(ic[iTags] || '').split(',').map(tokens)];
    const all = new Set(seqs.flat());
    const found = [];
    concepts.forEach((c, ci) => {
      if ([...c.not].some((t) => all.has(t))) return;
      if (c.seqs.some((s) => seqs.some((h) => hasSeq(h, s)))) found.push(ci);
    });
    const topics = new Set();
    for (const t of String(CATEGORY_TOPICS[ic[iCat]] || '').split(',').filter(Boolean)) topics.add(topicKeys.indexOf(t));
    for (const ci of found) for (const t of concepts[ci].topics) topics.add(t);
    if (!topics.size) topics.add(OTHER);
    ic[F('concepts') < 0 ? 8 : F('concepts')] = found.join(' ');
    ic[F('topics') < 0 ? 9 : F('topics')] = [...topics].sort((a, b) => a - b).join(' ');
  }
  if (F('concepts') < 0) index.fields[8] = 'concepts';
  if (F('topics') < 0) index.fields[9] = 'topics';
  for (const ic of index.icons) { if (ic[7] === undefined) ic[7] = 0; }
  index.topics = topicKeys.map((k) => TOPICS[k]);
  index.concepts = concepts.map((c) => c.terms);
  return { fixed, concepts: concepts.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'library', 'index.json');
  const index = JSON.parse(fs.readFileSync(file, 'utf8'));
  const r = tagLibrary(index);
  fs.writeFileSync(file, JSON.stringify(index));
  const untagged = index.icons.filter((ic) => !ic[8]).length;
  console.log(`names fixed: ${r.fixed}, concepts: ${r.concepts}, icons with no concept: ${untagged} of ${index.icons.length}`);
}
