import assert from 'node:assert/strict';
import { examples, parseCSV, fromCSV } from '../js/data.js';

assert.deepEqual(parseCSV('\ufeffLABEL,value\r\n"a,""b""\r\nc",2\r\n'), [{ label: 'a,"b"\nc', value: '2' }]);
assert.deepEqual(parseCSV('a,b\nx,\n\n'), [{ a: 'x', b: '' }]);
for (const s of ['a,a\n1,2', 'a\nx,y', 'a,b\n"x,y', 'a,b\n"x"y,2', 'a\n', ',b\n1,2']) assert.throws(() => parseCSV(s));
for (const [kind, [, csv]] of Object.entries(examples)) {
  const spec = fromCSV(kind, csv);
  assert.deepEqual(spec, fromCSV(kind, csv));
  assert.ok(spec.objects.every(o => Number.isFinite(o.x) && Number.isFinite(o.y)));
  assert.equal(new Set(spec.objects.map(o => o.id)).size, spec.objects.length);
}
const plate = fromCSV('plate', 'value,well\n0,h12');
assert.equal(plate.objects.filter(o => o.shape === 'ellipse').length, 96);
assert.equal(plate.objects.at(-1).text, '0');
assert.equal(fromCSV('counts', examples.counts[1]).objects.filter(o => o.icon).length, 8);
const icons = fromCSV('icons', examples.icons[1]).objects;
assert.equal(icons[1].size / icons[0].size, 2);
assert.equal(fromCSV('pathway', examples.pathway[1]).connections.length, 2);
assert.equal(fromCSV('intervals', 'label,start,end\na,0,5\nb,5,20').objects[1].width, 250);
for (const [mode, line] of [
  ['plate', 'A13,1'], ['plate', 'a1,1\nA1,0'], ['plate', 'B1,NaN'], ['pathway', 'x,'],
  ['timeline', 'x,Infinity'], ['counts', 'x,mouse,1.5'], ['counts', 'x,mouse,200'],
  ['icons', 'x,mouse,-1'], ['intervals', 'x,1,1'],
]) assert.throws(() => fromCSV(mode, examples[mode][1].split('\n')[0] + '\n' + line));
console.log('CSV parsing, validation and all six mappings passed');
