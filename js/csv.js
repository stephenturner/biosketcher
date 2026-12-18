import { h } from './dom.js';
import { sheet, field, choice, note, input, row, button } from './workspace.js';
import { examples, fromCSV } from './data.js';

export function csv(app) {
  sheet('Illustration from CSV', ({ body, action, close }) => {
    const mode = choice(Object.entries(examples).map(([k, [title]]) => [k, title]));
    const file = input('', { type: 'file', accept: '.csv,text/csv' });
    const source = h('textarea', { class: 'code', rows: 10, spellcheck: 'false' });
    const help = note('');
    const sample = () => { source.value = examples[mode.value][1]; file.value = ''; };
    mode.onchange = () => {
      if (Object.values(examples).some(([, example]) => source.value === example)) sample();
      help.textContent = 'Required columns in any order · ' + examples[mode.value][1].split('\n')[0];
    };
    file.onchange = async () => { if (file.files[0]) source.value = await file.files[0].text(); };
    sample();
    mode.onchange();
    body.append(field('Illustration', mode), field('Load CSV', file), help, field('Data', source),
      row(button('Load example', sample), action('View figure code', () => {
        const spec = fromCSV(mode.value, source.value);
        close();
        app.codeDialog(spec);
      })), note('Building replaces the figure in one undo step. Review label placement and icon matches before export.'));
    action('Build figure', async () => { await app.buildFigure(fromCSV(mode.value, source.value)); close(); }, true);
  });
}
