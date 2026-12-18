// CSV -> figure specification. Keep parsing and geometry independent of the DOM.
export const examples = {
  plate: ['Well plate heatmap', 'well,value\nA1,0.1\nA2,0.4\nA3,0.9\nB2,0.65\nB3,0.2'],
  pathway: ['Pathway values', 'label,value\nSignal,1.2\nReceptor,-0.8\nTarget,0.5'],
  timeline: ['Timeline', 'label,time\nStart,0\nReview,5\nFollow-up,14'],
  icons: ['Scaled icons', 'label,icon,value\nGroup A,mouse,4\nGroup B,mouse,16\nGroup C,mouse,9'],
  counts: ['Cohort pictogram', 'label,icon,value\nGroup A,mouse,5\nGroup B,mouse,3'],
  intervals: ['Genomic intervals', 'label,start,end\nExon 1,100,220\nExon 2,380,470\nExon 3,520,750'],
};

export function parseCSV(source) {
  const rows = [];
  let row = [], field = '', quoted = false, closed = false;
  const text = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  for (let i = 0; i <= text.length; i++) {
    const ch = text[i] ?? '\n';
    if (quoted) {
      if (ch !== '"') field += ch;
      else if (text[i + 1] === '"') { field += ch; i++; }
      else { quoted = false; closed = true; }
    } else if (ch === ',' || ch === '\n') {
      row.push(field.trim());
      field = '';
      closed = false;
      if (ch === '\n') {
        if (row.some(Boolean)) rows.push(row);
        row = [];
      }
    } else if (ch === '"' && !field && !closed) quoted = true;
    else if (closed || ch === '"') throw new Error('Unexpected text or quote in record ' + (rows.length + 1));
    else field += ch;
  }
  if (quoted) throw new Error('Unclosed quoted field.');
  const header = rows.shift()?.map(s => s.toLowerCase());
  if (!header || header.includes('') || new Set(header).size !== header.length) throw new Error('Use unique, nonempty column names.');
  if (!rows.length || rows.length > 96) throw new Error('Provide 1 to 96 rows.');
  return rows.map((values, i) => {
    if (values.length !== header.length) throw new Error('Wrong column count in record ' + (i + 2));
    return Object.fromEntries(header.map((key, j) => [key, values[j]]));
  });
}

function ramp(t) {
  const a = [237, 248, 251], b = [0, 77, 119];
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

export function fromCSV(mode, source) {
  const rows = parseCSV(source);
  const [title, example] = examples[mode];
  const keys = example.split('\n')[0].split(',');
  rows.forEach((r, i) => {
    for (const key of keys) {
      if (!r[key]) throw new Error(`Missing ${key} in record ${i + 2}.`);
      if (['time', 'value', 'start', 'end'].includes(key)) {
        if (!Number.isFinite(+r[key]) || Math.abs(+r[key]) > 1e15) throw new Error(`Invalid ${key} in record ${i + 2}.`);
        r[key] = +r[key];
      }
    }
  });
  const objects = [], connections = [];
  const add = obj => objects.push({ id: 'n' + objects.length, ...obj });
  const text = (value, x, y, color = '#183753', size = 20) => add({ text: String(value), x, y, fill: color, fontSize: size });
  const rect = (x, y, width, height, fill) => add({ shape: 'rect', x, y, width, height, fill });
  const n = rows.length;
  let width = 1200, height = 480;
  const values = rows.map(r => r.value ?? r.time ?? r.start);
  const min = Math.min(...values), max = Math.max(...values);
  const norm = v => max === min ? .5 : (v - min) / (max - min);
  if (mode === 'plate' || mode === 'pathway') {
    for (let i = 0; i < 20; i++) rect(447 + i * 16, 53, 16, 26, ramp(i / 19));
    text(min, 370, 53);
    text(max, 830, 53);
    if (mode === 'plate') {
      height = 830;
      const wells = new Map();
      for (const r of rows) {
        const key = r.well.toUpperCase();
        if (!/^[A-H]([1-9]|1[0-2])$/.test(key) || wells.has(key)) throw new Error('Use unique wells A1 through H12. Check ' + key);
        wells.set(key, r.value);
      }
      for (let j = 0; j < 12; j++) text(j + 1, 166 + j * 82, 117);
      for (let i = 0; i < 8; i++) {
        const letter = 'ABCDEFGH'[i], y = 177 + i * 82;
        text(letter, 86, y);
        for (let j = 0; j < 12; j++) {
          const v = wells.get(letter + (j + 1)), x = 166 + j * 82;
          add({ shape: 'ellipse', width: 72, height: 72, x, y, fill: v == null ? '#ffffff' : ramp(norm(v)), stroke: '#8095a8' });
          if (v != null) text(v, x, y, norm(v) > .55 ? '#ffffff' : '#142235', 16);
        }
      }
    } else {
      if (n > 40) throw new Error('Use up to 40 pathway nodes.');
      width = Math.max(width, 230 * n);
      rows.forEach((r, i) => {
        const x = width / n * (i + .5);
        add({ id: 'step' + i, shape: 'rect', width: 155, height: 84, fill: ramp(norm(r.value)), x, y: 230 });
        text(r.value, x, 230, norm(r.value) > .55 ? '#ffffff' : '#142235', 24);
        text(r.label, x, 318);
        if (i) connections.push('step' + (i - 1) + ' -> step' + i);
      });
    }
  } else if (mode === 'counts') {
    if (rows.some(r => !Number.isInteger(r.value) || r.value < 0) || values.reduce((a, b) => a + b, 0) > 150)
      throw new Error('Use nonnegative whole counts totaling at most 150.');
    let y = 80;
    for (const r of rows) {
      text(r.label + ' (' + r.value + ')', 136, y);
      for (let i = 0; i < r.value; i++) add({ icon: r.icon, x: 300 + (i % 10) * 88, y: y + Math.floor(i / 10) * 84, size: 70 });
      y += Math.max(1, Math.ceil(r.value / 10)) * 84 + 24;
    }
    height = y;
  } else if (mode === 'icons') {
    if (min <= 0 || n > 40) throw new Error('Use up to 40 positive values.');
    width = Math.max(width, n * 240);
    rows.forEach((r, i) => add({ icon: r.icon, size: 192 * Math.sqrt(r.value / max), label: r.label + ' (' + r.value + ')', x: width * (i + .5) / n, y: 205 }));
  } else if (mode === 'timeline') {
    rect(600, 240, 960, 4, '#456782');
    rows.forEach((r, i) => {
      const x = 120 + norm(r.time) * 960;
      add({ shape: 'ellipse', width: 24, height: 24, x, y: 240, fill: '#0072b2' });
      text(r.label + ' · ' + r.time, x, i % 2 ? 304 : 176);
    });
  } else {
    if (rows.some(r => r.end <= r.start)) throw new Error('Each end must exceed its start.');
    const k = 1000 / (Math.max(...rows.map(r => r.end)) - min);
    height = 110 * n + 60;
    rows.forEach((r, i) => {
      const y = 85 + 110 * i, x = 100 + (r.start - min) * k;
      rect(600, y, 1000, 3, '#bad1e4');
      rect(x + (r.end - r.start) * k / 2, y, (r.end - r.start) * k, 30, '#0072b2');
      text(r.label + ' · ' + r.start + '–' + r.end, 600, y - 38);
    });
  }
  return { title, width, height, objects, connections };
}
