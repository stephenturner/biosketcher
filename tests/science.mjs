import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { diagram, diagrams, parseNewick } from '../js/science.js';
import { migrateProject } from '../js/project.js';
import { examples, fromCSV } from '../js/data.js';

const load = name => JSON.parse(fs.readFileSync(new URL('../' + name, import.meta.url)));
const schema = load('figure.schema.json');
const recipes = [...load('gallery/index.json').map(item => item.figure)];
for (const name of ['ai-guide', 'data-and-code']) {
  const doc = fs.readFileSync(new URL('../docs/' + name + '.md', import.meta.url), 'utf8');
  for (const example of doc.matchAll(/```json\n([\s\S]*?)\n```/g)) recipes.push(JSON.parse(example[1]));
}
for (const [mode, [, csv]] of Object.entries(examples)) recipes.push(fromCSV(mode, csv));
for (const [mode, [, , sample]] of Object.entries(diagrams)) {
  const r = diagram(mode, sample);
  assert.deepEqual(r, diagram(mode, sample));
  assert.ok(r.objects.every(o => o.points ? o.points.every(p => p.every(Number.isFinite)) : Number.isFinite(o.x) && Number.isFinite(o.y)));
  recipes.push(r);
}
if (process.argv.includes('--schema')) {
  const Ajv = createRequire(import.meta.url)('ajv/dist/2020');
  const validate = new Ajv({ strictRequired: false }).compile(schema);
  for (const recipe of recipes) assert.equal(validate(recipe), true, JSON.stringify(validate.errors));
  for (const invalid of [{}, {objects: []}, {objects: [{id: 'a', text: 'bad', icon: 'bad'}]}, {objects: [{id:'a',points:[[0,0]]}]}]) assert.equal(validate(invalid), false);
}
const tree = parseNewick("('A, B':1.2e-3,'O''Brien':0.2)root;");
assert.equal(tree.leaves, 2);
assert.equal(tree.root.children[0].name, 'A, B');
assert.equal(tree.root.children[1].name, "O'Brien");
assert.equal(tree.root.children[0].length, .0012);
const gff = 'chr1\t.\texon\t101\t150\t.\t-\t.\tParent=tx\nchr1\t.\texon\t251\t300\t.\t-\t.\tParent=tx';
const bed = 'chr1\t100\t300\ttx\t0\t-\t100\t300\t0\t2\t50,50,\t0,150,';
assert.deepEqual(diagram('genes', gff), diagram('genes', bed));
const protein = diagram('protein','Domain\t1\t20', {length:100});
assert.equal(protein.objects.find(o => o.shape).width, 183);
const bands = diagram('bands', diagrams.bands[2], {highlight:'chr1:q1'});
assert.equal(bands.objects.filter(o => o.strokeWidth === 5).length, 1);
const plasmid = diagram('circular', diagrams.circular[2] + '\nORIGIN\nignored');
assert.ok(!JSON.stringify(plasmid).includes('ignored'));
assert.equal(plasmid.objects.filter(o => o.points).length, 2);
assert.deepEqual(diagram('venn', diagrams.venn[2]), diagram('venn', diagrams.venn[2] + '\nA,one'));
assert.equal(diagram('upset', diagrams.upset[2]).objects.filter(o=>o.shape === 'rect').length, 4);
assert.equal(diagram('consort', diagrams.consort[2]).connections.length, 6);
for (const [type, bad] of [
  ['circular', 'LOCUS a 100 bp\nFEATURES\n     gene    1..200'],
  ['circular', 'LOCUS a 100 bp\nFEATURES\n     gene    join(1..10,20..40)'],
  ['tree', '(a,b); (a,b);'], ['tree', '(a:-1,b);'], ['tree', '(a:1,b);'],
  ['genes', 'chr1\t0\t1\nchr2\t5\t6'], ['genes', bed.replace('50,50,','50,')],
  ['protein','A\t0\t9'], ['bands','chr1\t0\t50\tx\t???'],
  ['pedigree','F a b 0 1 1\nF b a 0 1 1'], ['pedigree','F a b 0 1 1'],
  ['prisma','id,label,count,parent\na,Screened,9,a'], ['venn','set,item\nA,one'],
]) assert.throws(() => diagram(type, bad), type);
for (const mode of ['venn', 'upset']) {
  assert.deepEqual(diagram(mode, 'A: one, two\nB: two, three\nC: one, two, four'), diagram(mode, diagrams.venn[2]));
  assert.throws(() => diagram(mode, 'A: one, two\nB two, three'));
  assert.throws(() => diagram(mode, 'A: one,\nB: two'));
}
const v1 = {version:1,canvas:{objects:[{type:'circle'},{type:'text',uid:'X'}]}, description:'historic'};
const current = migrateProject(v1);
assert.equal(current.version, 2);
assert.equal(current.artboard.alt, 'historic');
assert.equal(current.canvas.objects[1].uid, 'X');
assert.ok(!v1.canvas.objects[0].uid);
assert.deepEqual(migrateProject(current), current);
const collision = migrateProject({objects:[{type:'rect'}, {type:'rect', uid:'legacy-0'}, {type:'rect',uid:'legacy-0'}]});
assert.equal(collision.canvas.objects[1].uid, 'legacy-0');
assert.equal(new Set(collision.canvas.objects.map(o => o.uid)).size, 3);
assert.equal(migrateProject({version:'5.3.0',objects:[]}).version, 2);
for (const bad of [null,{version:9,canvas:{objects:[]}}, {canvas:{objects:[{type:'image',src:'https://example.org/x'}]}}, {canvas:{objects:[]},artboard:{width:-1}}]) assert.throws(() => migrateProject(bad));
const lib = load('library/index.json');
const cc0 = lib.icons.filter(o=>lib.sourceKeys[o[1]] === 'maki' || lib.sourceKeys[o[1]] === 'healthicons');
assert.equal(cc0.length, 1767);
for (const row of cc0) {
  assert.ok(row[4] && lib.licenseKeys[row[3]] === 'cc0');
  assert.ok(fs.existsSync(new URL('../library/' + row[5], import.meta.url)));
}
console.log('Scientific diagrams, format validation, project migrations and CC0 metadata passed');
