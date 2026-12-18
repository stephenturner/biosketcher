import { $, $$, h, dialog } from './dom.js';
import { button, select, note } from './workspace.js';

export function welcome() {
  dialog((body, close) => {
    const links = [
      ['Browse examples', 'Explore editable figures and try a layout.', () => {
        $('[data-tab=templates]').click();
        const filter = $('#panel-templates select');
        filter.value = 'interactive examples';
        filter.dispatchEvent(new Event('change'));
      }],
      ['Arrange plots', 'Import plots and label a panel grid.', () => $('[data-cmd=panels]').click()],
      ['Draw from data', 'Try example datasets or paste a table.', () => $('[data-cmd=csv]').click()],
      ['Scientific diagrams', 'Open a tree, annotation file or study flowchart.', () => $('[data-cmd=science]').click()],
    ];
    body.append(h('h2', {}, 'Start a figure'), note('Click an icon to insert it. Use the properties panel to change colors and the Layers list to select objects.'));
    for (const [name, desc, run] of links)
      body.append(h('div', { class: 'record' }, button(name, () => { close(); run(); }), h('span', {}, desc)));
    body.append(note('Use Ctrl or Command + K to search commands. Press F6 to move between tools, library, canvas, properties and layers. Projects stay on this device.'),
      h('div', { class: 'actions' }, button('Start drawing', close, true)));
  });
}

export function navigation(app) {
  const { editor } = app, c = editor.canvas;
  const surface = c.upperCanvasEl;
  const intro = h('div', { class: 'start-here' },
    button('Get started', welcome),
    button('Try an example', () => app.cmd('science')));
  $('#stage').append(intro);
  const updateIntro = () => { intro.hidden = !!c.size() || editor.mode !== 'select'; };
  editor.addEventListener('changed', updateIntro);
  editor.addEventListener('artboard', updateIntro);
  new MutationObserver(updateIntro).observe($('.tools'), { subtree: true, attributes: true, attributeFilter: ['class'] });
  updateIntro();
  surface.tabIndex = 0;
  surface.setAttribute('role', 'group');
  surface.setAttribute('aria-label', 'Drawing area. Page Up and Page Down select layers. Arrow keys move the selection. Enter edits text.');
  const status = h('span', { class: 'sr', role: 'status' });
  document.body.append(status);
  editor.addEventListener('selection', () => {
    const sel = editor.selected();
    status.textContent = sel.length === 1 ? 'Selected ' + (sel[0].name || sel[0].text || sel[0].type) : sel.length + ' objects selected';
  });
  const tabs = $$('.tab');
  function sync() {
    for (const t of tabs) {
      const active = t.classList.contains('active');
      t.tabIndex = active ? 0 : -1;
      t.setAttribute('aria-selected', String(active));
    }
    for (const b of $$('.menu > button')) b.setAttribute('aria-expanded', String(b.parentNode.classList.contains('open')));
    for (const b of $$('.tool')) b.setAttribute('aria-pressed', String(b.classList.contains('active')));
  }
  const observer = new MutationObserver(sync);
  for (const el of $$('.tool, .menu, .tab')) observer.observe(el, { attributes: true, attributeFilter: ['class'] });
  for (const t of tabs) {
    const id = t.dataset.tab;
    t.id = 'tab-' + id;
    t.setAttribute('role', 'tab');
    t.setAttribute('aria-controls', 'panel-' + id);
    const panel = $('#panel-' + id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', t.id);
  }
  sync();
  const toggle = (side, show) => {
    document.body.classList.toggle('show-' + side, show);
    $('#toggle-' + side).setAttribute('aria-expanded', String(show));
  };
  for (const side of ['left', 'right']) {
    $('#toggle-' + side).onclick = () => {
      toggle(side === 'left' ? 'right' : 'left', false);
      toggle(side, !document.body.classList.contains('show-' + side));
    };
  }
  const closePanels = () => { toggle('left', false); toggle('right', false); };
  $('#stage').addEventListener('pointerdown', closePanels);
  $('.sidebar.left').addEventListener('click', e => { if (e.target.closest('.cell, .tile, .textstyle') && !e.target.closest('.fav')) closePanels(); });
  for (const t of tabs) t.addEventListener('click', () => { if (matchMedia('(max-width: 1050px)').matches) toggle('left', true); });

  document.addEventListener('keydown', e => {
    if ($('#dialog').open || c.getActiveObject()?.isEditing) return;
    const key = e.key, target = e.target, menu = target.closest('.menu');
    const stop = () => { e.preventDefault(); e.stopPropagation(); };
    if (key === 'F6') {
      stop();
      const areas = ['.topbar', '.sidebar.left', '#stage', '#props', '.layers'];
      const current = areas.findIndex(s => target.closest(s));
      const next = (current + (e.shiftKey ? (current < 0 ? 0 : -1) : 1) + areas.length) % areas.length;
      closePanels();
      if (matchMedia('(max-width: 1050px)').matches && (next === 1 || next > 2)) toggle(next === 1 ? 'left' : 'right', true);
      const el = $(areas[next]);
      el.tabIndex = -1;
      const candidates = el.querySelectorAll('button:not(.drawer), input, .upper-canvas, select, [tabindex="0"]');
      const first = [...candidates].find(node => !node.disabled && node.tabIndex >= 0 && node.getClientRects().length);
      (first || el).focus();
    } else if (key === 'Escape' && ($('.menu.open') || document.body.matches('.show-left,.show-right'))) {
      stop();
      const open = $('.menu.open');
      open?.classList.remove('open');
      closePanels();
      (open?.firstElementChild || surface).focus();
    } else if (menu && ['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key)) {
      stop();
      menu.classList.add('open');
      const list = $$('.dropdown button,.dropdown input', menu);
      const i = list.indexOf(target);
      list[key === 'Home' ? 0 : key === 'End' || (i < 0 && key === 'ArrowUp') ? list.length - 1 : (i + (key === 'ArrowUp' ? -1 : 1) + list.length) % list.length].focus();
    } else if (tabs.includes(target) && ['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key)) {
      stop();
      const t = tabs[key === 'Home' ? 0 : key === 'End' ? tabs.length - 1 : (tabs.indexOf(target) + (key === 'ArrowUp' ? -1 : 1) + tabs.length) % tabs.length];
      t.click(); t.focus();
    } else if (target === surface && ['PageUp', 'PageDown'].includes(key)) {
      stop();
      const list = c.getObjects().filter(o => o.visible && o.selectable);
      const i = list.indexOf(c.getActiveObject());
      if (list.length) select(editor, [list[(i + (key === 'PageDown' ? 1 : i < 0 ? 0 : -1) + list.length) % list.length]]);
    } else if (target === surface && key === 'Enter' && c.getActiveObject()?.enterEditing) {
      stop(); c.getActiveObject().enterEditing();
    }
  }, true);
  for (const menu of $$('.menu')) menu.addEventListener('focusout', e => {
    if (!menu.contains(e.relatedTarget)) menu.classList.remove('open');
  });
  // One finger stays with Fabric. Two fingers pan and zoom about their midpoint.
  let pinch;
  function gesture(e) {
    if (e.touches.length !== 2) { pinch = null; return; }
    e.preventDefault();
    e.stopImmediatePropagation();
    const [a, b] = e.touches, rect = surface.getBoundingClientRect();
    const x = (a.clientX + b.clientX) / 2 - rect.left, y = (a.clientY + b.clientY) / 2 - rect.top;
    const distance = Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY));
    if (!pinch) pinch = { distance, x, y, v: c.viewportTransform.slice() };
    const v = pinch.v, z = Math.max(.05, Math.min(20, v[0] * distance / pinch.distance));
    c.setViewportTransform([z, 0, 0, z, x - (pinch.x - v[4]) * z / v[0], y - (pinch.y - v[5]) * z / v[0]]);
    editor._emit('zoom');
  }
  for (const name of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) surface.addEventListener(name, gesture, { passive: false, capture: true });
}
