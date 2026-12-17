// Shared text handling for icon search. The library build (tools/tag-library.mjs) and the
// browser both use these functions, so an icon's words and a typed query are reduced the same way.

const IRREGULAR = {
  mice: 'mouse', lice: 'louse', teeth: 'tooth', feet: 'foot', geese: 'goose', children: 'child',
  men: 'man', women: 'woman', people: 'person', leaves: 'leaf', knives: 'knife', halves: 'half',
  lives: 'life', wolves: 'wolf', calves: 'calf', bacteria: 'bacterium', mitochondria: 'mitochondrion',
  nuclei: 'nucleus', fungi: 'fungus', cocci: 'coccus', bacilli: 'bacillus', larvae: 'larva',
  pupae: 'pupa', algae: 'alga', vertebrae: 'vertebra', cilia: 'cilium', flagella: 'flagellum',
  pili: 'pilus', fimbriae: 'fimbria', villi: 'villus', alveoli: 'alveolus', bronchi: 'bronchus',
  stimuli: 'stimulus', ganglia: 'ganglion', stomata: 'stoma', protozoa: 'protozoan', taxa: 'taxon',
  ova: 'ovum', spermatozoa: 'spermatozoon', matrices: 'matrix', indices: 'index', vertices: 'vertex',
  analyses: 'analysis', axes: 'axis', hypotheses: 'hypothesis', viruses: 'virus', phyla: 'phylum',
  genera: 'genus', criteria: 'criterion', loci: 'locus', foci: 'focus', radii: 'radius',
  lumina: 'lumen', testes: 'testis', media: 'medium', tomatoes: 'tomato', potatoes: 'potato',
  mosquitoes: 'mosquito', heroes: 'hero', echoes: 'echo', embryos: 'embryo', thrombi: 'thrombus',
  emboli: 'embolus', nephra: 'nephron', sera: 'serum', septa: 'septum', atria: 'atrium',
  data: 'data', glasses: 'glass', mitoses: 'mitosis', meioses: 'meiosis', diagnoses: 'diagnosis',
};
// British spellings folded to American ones
const BRITISH = [
  [/^tumour/, 'tumor'], [/^colour/, 'color'], [/^behaviour/, 'behavior'], [/^haem/, 'hem'],
  [/aemia/, 'emia'], [/^anaem/, 'anem'], [/^oesoph/, 'esoph'], [/^oestr/, 'estr'], [/^foet/, 'fet'],
  [/^paed/, 'ped'], [/^sulph/, 'sulf'], [/^centre/, 'center'], [/^fibre/, 'fiber'], [/^litre/, 'liter'],
  [/^grey/, 'gray'], [/^aluminium/, 'aluminum'], [/^oxidis/, 'oxidiz'], [/^ionis/, 'ioniz'],
  [/^signall/, 'signal'], [/^leucocyte/, 'leukocyte'], [/^neurone/, 'neuron'], [/^mould/, 'mold'],
];
const KEEP = new Set(['species', 'series', 'diabetes', 'herpes', 'rabies', 'scabies', 'measles', 'mumps',
  'lens', 'iris', 'pancreas', 'news', 'gas', 'bus', 'yes', 'this', 'has', 'was', 'its', 'atlas',
  'canvas', 'christmas', 'sars', 'aids', 'cells']);

export function stem(t) {
  if (IRREGULAR[t]) return IRREGULAR[t];
  for (const [re, to] of BRITISH) if (re.test(t)) { t = t.replace(re, to); break; }
  if (t === 'cells') return 'cell';
  if (t.length <= 3 || KEEP.has(t)) return t;
  if (/(ss|us|is|ics|as)$/.test(t)) return t;
  if (/ies$/.test(t) && t.length > 4) return t.slice(0, -3) + 'y';
  if (/(aches|iches)$/.test(t)) return t.slice(0, -1);
  if (/(sses|xes|ches|shes)$/.test(t)) return t.slice(0, -2);
  if (/s$/.test(t)) t = t.slice(0, -1);
  return IRREGULAR[t] || t;
}

// Split text into lowercase words: camelCase, underscores, punctuation and trailing
// numbers ("genomesequencer9") are word breaks. Short letter+digit codes such as cd4,
// t75 or hek293 are kept whole.
export function words(s) {
  const out = [];
  const raw = [];
  for (const chunk of String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').split(/[^A-Za-z0-9]+/)) {
    if (!chunk) continue;
    const parts = chunk.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2').toLowerCase().split(' ');
    // camelCase: keep the whole word too, so "pytorch" finds "PyTorch"
    if (parts.length > 1) raw.push(chunk.toLowerCase());
    raw.push(...parts);
  }
  for (const w of raw) {
    if (!w) continue;
    const m = /^([a-z]{3,})(\d+)$/.exec(w);
    if (m) { out.push(m[1]); continue; }
    out.push(w);
  }
  return out;
}

export const tokens = (s) => words(s).map(stem);

// Damerau-Levenshtein distance, capped: returns max+1 once the distance is known to exceed max.
export function editDistance(a, b, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d = [];
  for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      rowMin = Math.min(rowMin, d[i][j]);
    }
    if (rowMin > max) return max + 1;
  }
  return d[a.length][b.length];
}
