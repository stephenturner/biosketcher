// Search regression checks. Runs the app's own search code in Node against library/index.json.
//   node tests/search.mjs
// Each case: query, then a word that must appear in the name of one of the top 6 results.
// Optional third value: the most results allowed (catches matching that is too loose).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
globalThis.fetch = async (u) => ({ ok: true, json: async () => JSON.parse(fs.readFileSync(path.join(root, u), 'utf8')) });
const { Library } = await import('../js/library.js');
const lib = new Library('library/');
await lib.ready;

const CASES = [
  ['mice', 'mouse'], ['mouse', 'mouse'], ['rat', 'rat', 40], ['ant', 'ant', 10],
  ['T cell', 't cell', 20], ['red blood cell', 'blood'], ['erythrocyte', 'erythrocyte'], ['rbc', 'blood'],
  ['tumour', 'tumor'], ['mitochondria', 'mitochondri'], ['bacteria', 'bacteri'], ['glia', 'astrocyte'],
  ['rodent', 'rat'], ['insect', 'insect'], ['primate', 'monkey'], ['lymphocyte', 'lymphocyte'],
  ['petri dishes', 'petri'], ['96 well plate', 'well'], ['t75', 'flask'], ['pytorch', 'pytorch'],
  ['virus', 'virus', 150], ['covid', 'coronavirus'], ['cytoskeleton', 'microtubule'],
  ['amino acid', 'amino'], ['western blot', 'blot'], ['zebrafish', 'zebrafish'],
  ['animal shelter', 'animal shelter'], ['ambulance', 'ambulance'], ['drinking water', 'drinking water'],
  // misspellings and run-together words are corrected
  ['mitocondria', 'mitochondri'], ['pipete', 'pipette'], ['centrifugue', 'centrifuge'], ['testtube', 'test tube'],
];

let fail = 0;
for (const [q, want, max] of CASES) {
  const r = lib.search(q);
  const top = r.slice(0, 6).map((i) => i.name.toLowerCase());
  const ok = top.some((n) => n.includes(want)) && (!max || r.length <= max);
  if (!ok) fail++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${q.padEnd(16)} ${String(r.length).padStart(4)}${r.corrected ? ' → ' + r.corrected : ''} | ${top.slice(0, 3).join('; ')}`);
}
// every icon has a topic, and names have no leftover known typos
const noTopic = lib.icons.filter((i) => !i.topics.length).length;
if (noTopic) { fail++; console.log(`FAIL ${noTopic} icons have no topic`); }
const typos = lib.icons.filter((i) => /platetelet|respiartory|mitochondrium|endoplasmatic|lightblue/i.test(i.name));
if (typos.length) { fail++; console.log('FAIL names still misspelled:', typos.slice(0, 5).map((i) => i.name)); }
console.log(fail ? `\n${fail} failed` : '\nall passed');
process.exit(fail ? 1 : 0);
