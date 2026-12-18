// Compose standard Fabric text and lines so the result exports as vectors.
import { sheet, field, input, number, row, choice, note } from './workspace.js';
import { FONTS } from './panels.js';

export function curved(text, style, sweep) {
  const glyphs = Array.from(text, ch => new fabric.Text(ch, { ...style, originX: 'center', originY: 'center' }));
  const length = glyphs.reduce((sum, g) => sum + g.width, 0);
  const radius = sweep ? length / (sweep * Math.PI / 180) : Infinity;
  let x = -length / 2;
  for (const g of glyphs) {
    const a = (x + g.width / 2) / radius;
    g.set({ left: sweep ? radius * Math.sin(a) : x + g.width / 2, top: sweep ? radius * (1 - Math.cos(a)) : 0, angle: a * 180 / Math.PI });
    x += g.width;
  }
  return glyphs;
}

export function equation(text, style) {
  let pos = 0;
  function sequence(size, depth) {
    if (depth > 6) throw new Error('Use fewer nested terms.');
    const parts = [];
    let x = 0;
    function term(scale) {
      if (text[pos++] !== '{') throw new Error('Put each term in braces.');
      const group = sequence(scale, depth + 1);
      if (text[pos++] !== '}') throw new Error('Missing closing brace.');
      return group;
    }
    while (pos < text.length && text[pos] !== '}') {
      let node, y = 0;
      if (text.startsWith('\\frac', pos)) {
        pos += 5;
        const a = term(size * .8), b = term(size * .8);
        const width = Math.max(a.width, b.width) + size * .25;
        a.set({ left: (width - a.width) / 2, top: -a.height - 2 });
        b.set({ left: (width - b.width) / 2, top: 2 });
        node = new fabric.Group([a, b, new fabric.Line([0, 0, width, 0], { stroke: style.fill, strokeWidth: size / 20 })]);
      } else if ('^_'.includes(text[pos])) {
        y = text[pos++] === '^' ? -.44 * size : .3 * size;
        node = term(size * .66);
      } else {
        const literal = /^[^{}^_\\]+/.exec(text.slice(pos))?.[0];
        if (!literal) throw new Error('Use Unicode symbols and supported equation syntax.');
        pos += literal.length;
        node = new fabric.Text(literal, { ...style, fontSize: size });
      }
      node.set({ left: x, top: y, originY: 'center' });
      parts.push(node);
      x += node.width;
    }
    if (!parts.length) throw new Error('Enter a nonempty term.');
    return new fabric.Group(parts);
  }
  const result = sequence(style.fontSize, 0);
  if (pos !== text.length) throw new Error('Unexpected closing brace.');
  return result;
}

export function lettering(app, math) {
  const title = math ? 'Equation' : 'Curved text';
  const old = app.editor.canvas.getActiveObject();
  const source = old?.lettering?.math === math ? old.lettering : null;
  sheet(title, ({ body, action, close }) => {
    const content = input(source?.text ?? (math ? 'v = \\frac{V_{max} [S]}{K_{m} + [S]}' : 'Cell membrane'), { maxlength: 240, required: true });
    const font = choice(FONTS, source?.fontFamily || (math ? 'Georgia, serif' : FONTS[0]));
    const size = number(source?.fontSize ?? 32, 6, 300);
    const color = input(source?.fill || '#1e2b3a', { type: 'color' });
    const sweep = number(source?.sweep ?? 120, -360, 360);
    body.append(field(title, content), note(math ? 'Use x^{2}, H_{2}O, \\frac{a}{b} and symbols like α, ∑ or ±.' : 'Negative angles bend down. Use 360° for a circle.'),
      row(field('Font', font), field('Size', size), field('Color', color), !math && field('Arc (°)', sweep)));
    action(source ? 'Update' : 'Insert', () => {
      const text = content.value.trim();
      if (!text) throw new Error('Enter some text.');
      const style = { fontFamily: font.value, fontSize: +size.value, fill: color.value };
      const group = math ? equation(text, style) : new fabric.Group(curved(text, style, +sweep.value));
      group.lettering = { math, text, ...style, sweep: +sweep.value };
      group.name = title + ' · ' + text;
      if (source) app.replaceObject(old, group, false);
      else app.editor.add(group, { center: true });
      close();
    }, true);
  });
}
