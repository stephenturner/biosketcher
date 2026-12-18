// Convert supplied annotations and summary tables to editable figure recipes.
// No sequence, genotype or statistical inference is performed here.
import { parseCSV } from './data.js';

export const diagrams = {
  circular: ['Circular plasmid map', 'GenBank feature annotations', 'LOCUS       Example 4000 bp circular\nFEATURES             Location/Qualifiers\n     misc_feature    200..1100\n                     /label="Region A"\n     misc_feature    complement(2100..2900)\n                     /label="Region B"\n//'],
  linear: ['Linear plasmid map', 'GenBank feature annotations'],
  tree: ['Phylogenetic tree', 'Newick with optional branch lengths', '((Mouse:0.3,Rat:0.4):0.4,(Frog:0.5,Zebrafish:0.7):0.3);'],
  genes: ['Gene structure', 'BED3–6, BED12 or GFF3 exon rows for one chromosome', 'chr1\t100\t220\tTranscript A\t0\t+\nchr1\t400\t500\tTranscript A\t0\t+\nchr1\t100\t260\tTranscript B\t0\t+\nchr1\t320\t500\tTranscript B\t0\t+'],
  protein: ['Protein domains', 'TSV with name, start, end, optional color. One-based inclusive positions.', 'name\tstart\tend\tcolor\nDomain A\t12\t90\t#0072b2\nDomain B\t143\t240\t#009e73\nDomain C\t270\t305\t#cc79a7'],
  bands: ['Chromosome ideograms', 'Cytoband TSV with chromosome, start, end, band and stain', 'chr1\t0\t200\tp2\tgpos75\nchr1\t200\t340\tp1\tgneg\nchr1\t340\t400\tp11\tacen\nchr1\t400\t460\tq11\tacen\nchr1\t460\t700\tq1\tgpos50\nchr1\t700\t850\tq2\tgneg'],
  pedigree: ['Pedigree', 'PED columns for one family. Additional genotype columns are ignored.', 'F1 A 0 0 1 1\nF1 B 0 0 2 2\nF1 C A B 2 1\nF1 D A B 1 2'],
  consort: ['CONSORT flowchart', 'CSV columns id, label, count, parent. Leave parent empty for the first stage.', 'id,label,count,parent\nstart,Assessed,160,\nrandom,Randomized,120,start\nexcluded,Excluded,40,start\na,Group A,60,random\nb,Group B,60,random\nx,Analyzed A,58,a\ny,Analyzed B,57,b'],
  prisma: ['PRISMA flowchart', 'CSV columns id, label, count, parent. Use one row per stage.', 'id,label,count,parent\nstart,Records identified,240,\ns,Screened,200,start\nd,Duplicates,40,start\nr,Reports assessed,50,s\ne,Excluded,150,s\ni,Studies included,20,r\nf,Reports excluded,30,r'],
  venn: ['Venn diagram', 'Use two or three sets. Paste set,item CSV or one list per line like A: one, two.', 'set,item\nA,one\nA,two\nB,two\nB,three\nC,one\nC,two\nC,four'],
  upset: ['UpSet plot', 'Use two to eight sets. Paste set,item CSV or one list per line like A: one, two.'],
};
diagrams.linear[2] = diagrams.circular[2];
diagrams.upset[2] = diagrams.venn[2];

function requireValue(test, message) {
  if (!test) throw new Error(message);
}
function integer(value, min = 0) {
  requireValue(/^\d+$/.test(value) && +value >= min && Number.isSafeInteger(+value), 'Expected an integer at least ' + min + '. Check “' + value + '”.');
  return +value;
}
const palette = ['#0072b2', '#009e73', '#bb5566', '#8756a4', '#bb6700', '#357e91'];
const ink = '#183753';
const records = source => source.trim().split(/\r?\n/).filter(line => line.trim() && !/^\s*(#|track |browser )/.test(line));

function page(title, height, width = 1200) {
  const objects = [], connections = [];
  const add = o => objects.push({ id: 'p' + objects.length, ...o });
  const text = (text, x, y, fontSize = 22, fill = ink, w) =>
    add({ text: String(text), x, y, fontSize, fill, ...(w && { width: w }) });
  const rect = (x, y, width, height, fill, opt = {}) => add({ shape: 'rect', x, y, width, height, fill, ...opt });
  const circle = (x, y, d, fill, opt = {}) => rect(x, y, d, d, fill, { shape: 'ellipse', ...opt });
  const line = (points, stroke = ink, strokeWidth = 3) => add({ points, stroke, strokeWidth });
  text(title, width / 2, 46, 30);
  return { text, rect, circle, line, add, connections, result: { title, width, height, objects, connections } };
}

export function parseNewick(source) {
  const s = source.trim();
  let i = 0, leaves = 0;
  const skip = () => { while (/\s/.test(s[i] || '')) i++; };
  function read(depth) {
    requireValue(depth < 80, 'Tree is too deeply nested.');
    skip();
    const children = [];
    if (s[i] === '(') {
      do { i++; children.push(read(depth + 1)); skip(); } while (s[i] === ',');
      requireValue(s[i++] === ')' && children.length >= 2, 'Check parentheses and sister branches.');
    }
    skip();
    const token = /^(?:'((?:[^']|'')*)'|([^,():;\[\]\s]+))/.exec(s.slice(i));
    const name = token ? (token[1] ?? token[2]).replace(/''/g, "'") : '';
    if (token) i += token[0].length;
    requireValue(name || children.length, 'Expected a leaf name near character ' + (i + 1));
    skip();
    let length;
    if (s[i] === ':') {
      i++; skip();
      const n = /^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i.exec(s.slice(i));
      requireValue(n && Number.isFinite(+n[0]), 'Expected a nonnegative branch length.');
      length = +n[0]; i += n[0].length;
    }
    return { name, length, children, row: children.length ? (children[0].row + children.at(-1).row) / 2 : leaves++ };
  }
  const root = read(0);
  skip();
  requireValue(s.slice(i) === ';' && leaves >= 2 && leaves <= 60, 'Provide one semicolon-terminated tree with 2 to 60 leaves.');
  return { root, leaves };
}

function tree(source, options) {
  const { root, leaves } = parseNewick(source);
  const color = options.branch || ink;
  const p = page('Phylogenetic tree', 140 + leaves * 85);
  let max = 0, lengths = 0, branches = 0;
  function measure(n, depth) {
    n.depth = depth;
    max = Math.max(max, depth);
    for (const child of n.children) {
      branches++;
      if (child.length != null) lengths++;
      measure(child, depth + (child.length ?? 1));
    }
  }
  measure(root, 0);
  requireValue(!lengths || lengths === branches, 'Supply branch lengths for all branches or omit all of them.');
  requireValue(max > 0 && Number.isFinite(max), 'Check branch lengths.');
  const x = n => 80 + 720 * n.depth / max, y = n => 120 + 85 * n.row;
  function draw(n) {
    if (!n.children.length) {
      if (x(n) < 798) p.line([[x(n), y(n)], [800, y(n)]], '#bdccd9', 1);
      const match = options.icons?.[n.name];
      if (match) p.add({ icon: match, ...(options.silhouette && { silhouette: color }), x: 860, y: y(n), size: 65 });
      p.text(n.name.replace(/_/g, ' '), 1030, y(n), 22, ink, 240);
      return;
    }
    p.line([[x(n), y(n.children[0])], [x(n), y(n.children.at(-1))]], color);
    for (const child of n.children) {
      if (x(child) !== x(n)) p.line([[x(n), y(child)], [x(child), y(child)]], color);
      draw(child);
    }
    if (n.name) p.text(n.name, x(n) + 22, y(n) - 16, 16);
  }
  draw(root);
  if (lengths) {
    p.line([[80, p.result.height - 46], [224, p.result.height - 46]]);
    p.text(Number((max / 5).toPrecision(4)), 152, p.result.height - 22, 17);
  }
  return p.result;
}

function plasmid(source, circular) {
  const header = /^LOCUS\s+(\S+)\s+(\d+)\s+bp\b/im.exec(source);
  requireValue(header, 'Expected a GenBank LOCUS line with a length in bp.');
  const length = integer(header[2], 1);
  const section = source.split(/^FEATURES\b/m)[1]?.split(/^(?:ORIGIN|CONTIG|\/\/)/m)[0];
  requireValue(section, 'Missing FEATURES section.');
  const features = [];
  for (const block of section.split(/\n(?= {5}\S)/).slice(1)) {
    const match = /^\s*(\S+)\s+([^\n]+)/.exec(block);
    if (!match || match[1] === 'source') continue;
    const location = /^(complement\()?(\d+)\.\.(\d+)(\))?$/.exec(match[2].trim());
    requireValue(location && !!location[1] === !!location[4], 'Use contiguous feature ranges or complement ranges. Compound locations are unsupported.');
    const start = integer(location[2], 1) - 1, end = integer(location[3], 1);
    requireValue(end > start && end <= length, 'Feature outside the record.');
    const name = /\/(?:label|gene|product)="?([^"\n]+)/.exec(block)?.[1] || match[1];
    features.push({ name, start, end, reverse: !!location[1] });
  }
  requireValue(features.length && features.length <= 48, 'Use a record with 1 to 48 labeled features.');
  const p = page(header[1] + ' · ' + length + ' bp', circular ? Math.max(740, 140 + 54 * features.length) : 190 + features.length * 78);
  const toXY = (v, r) => [350 + Math.sin(v * Math.PI * 2 / length) * r, 402 - Math.cos(v * Math.PI * 2 / length) * r];
  if (circular) {
    p.circle(350, 402, 514, '#ffffff', { stroke: '#90a6b8', strokeWidth: 4 });
    p.text(length + ' bp', 350, 402, 28);
  } else {
    p.line([[100, 109], [1100, 109]]);
    p.text('1', 100, 83, 15); p.text(length, 1100, 83, 15);
  }
  features.forEach(({ name, start, end, reverse }, i) => {
    const color = palette[i % palette.length], label = (i + 1) + ' · ' + name + '   ' + (start + 1) + '–' + end + (reverse ? ' (−)' : ' (+)');
    if (circular) {
      const count = Math.ceil((end - start) / length * 150);
      const r = 254 - (i % 3) * 25;
      p.line(Array.from({ length: count + 1 }, (_, j) => toXY(start + (end - start) * j / count, r)), color, 17);
      p.text(i + 1, ...toXY((start + end) / 2, r + 20), 16, color);
      p.rect(694, 132 + 54 * i, 12, 27, color);
      p.text(label, 938, 132 + 54 * i, 18, ink, 444);
    } else {
      const y = 155 + i * 78;
      p.text(label, 600, y, 18);
      p.rect(100 + 500 * (start + end) / length, y + 26, Math.max(1, 1000 * (end - start) / length), 20, color);
    }
  });
  return p.result;
}

function tracks(source, mode, options) {
  const groups = new Map(), all = [];
  function add(group, start, end, label, color, strand) {
    requireValue(group && start >= 0 && start < end, 'Check the track name and start and end positions.');
    if (!groups.has(group)) groups.set(group, []);
    const record = { start, end, label, color, strand };
    groups.get(group).push(record);
    all.push(record);
  }
  let chromosome;
  for (const line of records(source.split('##FASTA')[0])) {
    const f = line.split('\t').map(x => x.trim());
    const [id, a, b, name, stain] = f;
    if (mode === 'protein') {
      if (id.toLowerCase() === 'name' && a === 'start') continue;
      add('Protein', integer(a, 1) - 1, integer(b, 1), id, name || palette[all.length % 6]);
    } else if (mode === 'bands') {
      const colors = { gneg: '#ffffff', gpos25: '#d3dce5', gpos50: '#94a5b8', gpos75: '#53687e', gpos100: ink, acen: '#bd5566', stalk: '#78bba8', gvar: '#adc6da' };
      requireValue(Object.hasOwn(colors, stain), 'Unsupported band stain ' + stain);
      add(id, integer(a), integer(b), name, colors[stain]);
    } else {
      chromosome ??= id;
      requireValue(chromosome === id, 'Use a single chromosome.');
      if (f.length === 9 && !/^\d+$/.test(a)) {
        if (b !== 'exon') continue;
        const parents = /(?:^|;)Parent=([^;]+)/.exec(f[8])?.[1] || /(?:^|;)ID=([^;]+)/.exec(f[8])?.[1];
        requireValue(parents, 'GFF3 exons need Parent or ID.');
        for (const key of parents.split(',')) add(key, integer(name, 1) - 1, integer(stain, 1), '', '', f[6]);
      } else if (f.length === 12) {
        const start = integer(a), end = integer(b), n = integer(f[9], 1);
        const sizes = f[10].replace(/,$/, '').split(','), offsets = f[11].replace(/,$/, '').split(',');
        requireValue(n === sizes.length && n === offsets.length, 'BED block counts disagree.');
        sizes.forEach((v, i) => {
          const x = start + integer(offsets[i]), y = x + integer(v, 1);
          requireValue(y <= end, 'BED block extends beyond the transcript.');
          add(name, x, y, '', '', f[5]);
        });
      } else {
        requireValue(f.length >= 3 && f.length <= 6, 'Use BED3–6, BED12 or GFF3.');
        add(name || id, integer(a), integer(b), '', '', f[5]);
      }
    }
  }
  requireValue(all.length && all.length <= 155, 'Use 1 to 155 intervals.');
  const min = mode === 'genes' ? Math.min(...all.map(o => o.start)) : 0;
  const max = Math.max(...all.map(o => o.end));
  const end = options.length ? integer(options.length, max) : max;
  const x = v => 225 + 915 * (v - min) / (end - min);
  const p = page(diagrams[mode][0] + (chromosome ? ' · ' + chromosome : ''), 180 + groups.size * 116);
  p.text(min + (mode === 'protein' ? 1 : 0), 225, 98, 17);
  p.text(end, 1135, 98, 17);
  let i = 0;
  for (const [group, list] of groups) {
    const y = 150 + 116 * i;
    const strand = list[0].strand;
    p.text(group + (strand === '+' ? ' →' : strand === '-' ? ' ←' : ''), 111, y, 21, ink, 196);
    const left = mode === 'genes' ? x(Math.min(...list.map(o => o.start))) : x(0);
    const right = mode === 'protein' ? x(end) : x(Math.max(...list.map(o => o.end)));
    p.line([[left, y], [right, y]], '#63778e', 4);
    for (const item of list) {
      const mid = (x(item.start) + x(item.end)) / 2;
      const highlight = options.highlight && options.highlight.split(',').map(s => s.trim()).includes(group + ':' + item.label);
      p.rect(mid, y, Math.max(.25, x(item.end) - x(item.start)), 42, item.color || palette[i % 6],
        { stroke: highlight ? '#d55e00' : ink, strokeWidth: highlight ? 5 : 1 });
      if (item.label && (mode !== 'bands' || highlight || x(item.end) - x(item.start) > 44)) p.text(item.label, mid, y + 42, 17);
    }
    i++;
  }
  return p.result;
}

function family(source) {
  const persons = new Map();
  let familyID;
  for (const line of records(source)) {
    const [fid, id, father, mother, sex, affected] = line.trim().split(/\s+/);
    familyID ??= fid;
    requireValue(fid === familyID && id !== '0' && !persons.has(id) && ['0','1','2'].includes(sex) && ['0','-9','1','2'].includes(affected), 'Use one family, unique IDs, sex 0/1/2 and phenotype −9/0/1/2.');
    persons.set(id, { id, sex, affected, parents: [father, mother].filter(x => x !== '0') });
  }
  requireValue(persons.size && persons.size <= 60, 'Use 1 to 60 people.');
  function generation(person) {
    requireValue(person && !person.visiting, 'Check parent IDs and cycles.');
    if (person.level != null) return person.level;
    person.visiting = true;
    person.level = Math.max(0, ...person.parents.map(id => 1 + generation(persons.get(id))));
    person.visiting = false;
    return person.level;
  }
  const levels = [];
  for (const person of persons.values()) (levels[generation(person)] ??= []).push(person);
  const width = Math.max(850, ...levels.map(level => level.length * 145));
  const p = page('Family ' + familyID, 180 + levels.length * 166, width);
  levels.forEach((level, i) => {
    level.sort((a, b) => a.parents.join().localeCompare(b.parents.join()));
    level.forEach((o, j) => { o.x = (j + .5) * width / level.length; o.y = 130 + i * 166; });
  });
  const unions = new Map();
  for (const o of persons.values()) {
    if (!o.parents.length) continue;
    const key = JSON.stringify(o.parents);
    if (!unions.has(key)) unions.set(key, []);
    unions.get(key).push(o);
  }
  for (const [key, children] of unions) {
    const parents = JSON.parse(key).map(id => persons.get(id));
    const [a, b = a] = parents;
    const x = (a.x + b.x) / 2, y = Math.max(a.y, b.y), split = children[0].y - 66;
    if (a !== b) p.line([[a.x, a.y], [a.x, y], [b.x, y], [b.x, b.y]]);
    p.line([[x, y], [x, split]]);
    for (const child of children) p.line([[x, split], [child.x, split], [child.x, child.y]]);
  }
  for (const o of persons.values()) {
    const opts = { stroke: ink, strokeWidth: 3 };
    const fill = o.affected === '2' ? ink : '#ffffff';
    if (o.sex === '2') p.circle(o.x, o.y, 60, fill, opts);
    else p.rect(o.x, o.y, 52, 52, fill, { ...opts, angle: o.sex === '0' ? 45 : 0 });
    if (['0','-9'].includes(o.affected)) p.text('?', o.x, o.y);
    p.text(o.id, o.x, o.y + 56, 20);
  }
  p.text('Square · male      Circle · female      Diamond · unknown      Filled · affected      ? · unknown phenotype', width / 2, p.result.height - 40, 16);
  return p.result;
}

function flow(mode, source) {
  const rows = parseCSV(source), byID = new Map();
  for (const r of rows) {
    requireValue(/^[a-zA-Z0-9_.-]+$/.test(r.id || '') && r.label && r.parent != null && !byID.has(r.id), 'Check id, label, count and parent columns and unique IDs.');
    integer(r.count);
    byID.set(r.id, { ...r, children: [] });
  }
  const roots = [];
  for (const node of byID.values()) {
    if (!node.parent) roots.push(node);
    else {
      const parent = byID.get(node.parent);
      requireValue(parent, 'Unknown parent ' + node.parent);
      parent.children.push(node);
    }
  }
  let column = 0, levels = 0, seen = 0;
  function position(n, level) {
    levels = Math.max(level, levels);
    seen++;
    n.y = 150 + 170 * level;
    for (const child of n.children) position(child, level + 1);
    n.x = n.children.length ? (n.children[0].x + n.children.at(-1).x) / 2 : 180 + column++ * 360;
  }
  roots.forEach(root => position(root, 0));
  requireValue(seen === rows.length && roots.length === 1 && column <= 32 && levels <= 65, 'Use one root, no cycles and at most 32 final branches and 66 levels.');
  const p = page(diagrams[mode][0], 260 + levels * 170, Math.max(720, column * 360));
  for (const node of byID.values()) {
    const x = node.x + (column === 1 ? 180 : 0), y = node.y;
    const id = 'stage-' + node.id;
    p.rect(x, y, 304, 102, node.parent ? '#e6f2f9' : '#174e73', { id, stroke: '#36779a', strokeWidth: 2 });
    p.text(node.label + '\n(n = ' + node.count + ')', x, y, 20, node.parent ? ink : '#ffffff', 280);
    if (node.parent) p.connections.push({ from: 'stage-' + node.parent, to: id, route: 'down' });
  }
  return p.result;
}

function* memberships(source) {
  if (!/^[^,:\r\n]+:/.test(source.trim())) {
    yield* parseCSV(source);
    return;
  }
  for (const line of source.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const colon = line.indexOf(':');
    requireValue(colon > 0, 'Start each list with a set name and a colon.');
    const set = line.slice(0, colon).trim();
    for (const item of line.slice(colon + 1).split(',')) yield { set, item: item.trim() };
  }
}

function sets(mode, source) {
  const names = [], members = new Map();
  for (const { set, item } of memberships(source)) {
    requireValue(set && item, 'Each row needs set and item.');
    if (!names.includes(set)) names.push(set);
    requireValue(names.length <= 8, 'Use up to eight sets.');
    members.set(item, (members.get(item) || 0) | (1 << names.indexOf(set)));
  }
  const n = names.length;
  requireValue(n >= 2 && n <= (mode === 'venn' ? 3 : 8), 'Venn uses two or three sets. UpSet uses two through eight.');
  const counts = new Map();
  for (const key of members.values()) counts.set(key, (counts.get(key) || 0) + 1);
  if (mode === 'venn') {
    const p = page('Set intersections', n === 2 ? 660 : 820);
    [[475, 345], [725, 345], [600, 550]].slice(0, n).forEach(([x, y], i) => {
      p.circle(x, y, 418, palette[i], { opacity: .32, stroke: palette[i], strokeWidth: 4 });
      p.text(names[i], [352, 848, 600][i], i === 2 ? 786 : 113, 27, palette[i]);
    });
    const cells = n === 2 ? [[391, 345], [809, 345], [600, 345]] :
      [[384, 326], [816, 326], [600, 267], [600, 626], [487, 468], [713, 468], [600, 411]];
    cells.forEach(([x, y], i) => p.text(counts.get(i + 1) || 0, x, y, 32));
    return p.result;
  }
  const cols = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  requireValue(cols.length <= 32, 'Use at most 32 distinct intersections.');
  const p = page('Exclusive intersections', 397 + 62 * n, 302 + 88 * cols.length);
  names.forEach((name, i) => p.text(name, 118, 383 + i * 62, 21, ink, 210));
  for (const [j, [mask, count]] of cols.entries()) {
    const x = 270 + j * 88, height = 193 * count / cols[0][1];
    p.rect(x, 316 - height / 2, 52, height, palette[0]);
    p.text(count, x, 294 - height);
    const ys = names.map((_, i) => 383 + 62 * i);
    const dots = ys.filter((_, i) => mask & (1 << i));
    if (dots.length > 1) p.line([[x, dots[0]], [x, dots.at(-1)]], ink, 4);
    ys.forEach(y => p.circle(x, y, 23, dots.includes(y) ? ink : '#d7e2eb'));
  }
  return p.result;
}

export function diagram(mode, source, options = {}) {
  requireValue(typeof source === 'string' && source.trim() && source.length <= 2000000, 'Provide a nonempty input under two million characters.');
  if (mode === 'tree') return tree(source, options);
  if (mode === 'circular' || mode === 'linear') return plasmid(source, mode === 'circular');
  if (['genes', 'protein', 'bands'].includes(mode)) return tracks(source, mode, options);
  if (mode === 'pedigree') return family(source);
  if (mode === 'consort' || mode === 'prisma') return flow(mode, source);
  if (mode === 'venn' || mode === 'upset') return sets(mode, source);
  throw new Error('Unknown diagram type.');
}
