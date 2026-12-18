import { h } from './dom.js';
import { sheet, field, note, row, choice, button, input } from './workspace.js';
import { diagrams, diagram, parseNewick } from './science.js';

export function scientific(app, initial = 'tree') {
  sheet('Scientific diagrams', ({ body, close, action }) => {
    const kind = choice(Object.entries(diagrams).map(([key, info]) => [key, info[0]]), initial);
    const file = input('', { type: 'file' });
    const source = h('textarea', { rows: 9, class: 'code', spellcheck: 'false' });
    const detail = note('');
    const option = input(''), extra = field('Options', option);
    const pictures = choice([['color', 'Color icons'], ['silhouette', 'Silhouettes'], ['none', 'Text only']]);
    const branch = input('#183753', { type: 'color' });
    const show = row(field('Matching leaf names', pictures), field('Branch color', branch));
    function example() {
      file.value = '';
      source.value = diagrams[kind.value][2];
    }
    kind.onchange = () => {
      if (!source.value || Object.values(diagrams).some(d => d[2] === source.value)) example();
      detail.textContent = diagrams[kind.value][1];
      option.value = '';
      show.hidden = kind.value !== 'tree';
      extra.hidden = !['bands', 'protein'].includes(kind.value);
      const title = kind.value === 'bands' ? 'Highlight bands (e.g. chr1:q1,chr1:p2)' : 'Protein length (optional)';
      extra.firstChild.textContent = title;
      option.setAttribute('aria-label', title);
    };
    kind.onchange();
    file.onchange = async () => { if (file.files[0]) source.value = await file.files[0].text(); };
    const recipe = () => scientificRecipe(app, kind.value, source.value, pictures.value, option.value, branch.value);
    body.append(field('Diagram', kind), detail, field('Load local file', file), field('Input', source), show, extra,
      row(button('Load example', example), action('View figure code', () => { const spec = recipe(); close(); app.codeDialog(spec); })),
      note('Build replaces the current canvas in one undo step. Check labels, branches and counts before publication.'));
    action('Build figure', async () => { await app.buildFigure(recipe()); close(); }, true);
  });
}

export function scientificRecipe(app, mode, data, match = 'color', value = '', branch = '#183753') {
  const icons = Object.create(null);
  if (mode === 'tree' && match !== 'none') {
    function visit(node) {
      if (node.children.length) return node.children.forEach(visit);
      const name = node.name.replace(/_/g, ' ').toLowerCase();
      const icon = app.lib.icons.find(i => i.file.startsWith('original/Organisms/') && (i.name.toLowerCase().split(' (')[0] === name || i.file === 'original/Organisms/' + name.replace(/ /g, '-') + '.svg'));
      if (icon) icons[node.name] = icon.file;
    }
    visit(parseNewick(data).root);
  }
  return diagram(mode, data, { icons, branch, silhouette: match === 'silhouette', length: mode === 'protein' && value, highlight: value });
}
