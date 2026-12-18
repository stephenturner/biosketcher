// Keep every upgrade pure so validation cannot partially overwrite the open project.
export const PROJECT_VERSION = 2;
export function migrateProject(input) {
  if (!input || typeof input !== 'object') throw new Error('Expected a project object.');
  const raw = !input.canvas && Array.isArray(input.objects);
  const version = raw ? 0 : input.version ?? 1;
  if (!Number.isInteger(version) || version < 0 || version > PROJECT_VERSION)
    throw new Error('Unsupported project version. Open it in a newer BioSketcher.');
  if (input.app && input.app !== 'BioSketcher') throw new Error('This file belongs to another application.');
  const canvas = raw ? input : input.canvas;
  const artboard = { width: 1200, height: 800, background: '#ffffff', ...input.artboard };
  if (![artboard.width, artboard.height].every(n => Number.isFinite(n) && n > 0 && n <= 100000))
    throw new Error('Invalid figure dimensions.');
  if (version < 2) {
    artboard.alt ??= input.description || '';
    if (input.printWidthMM > 0) artboard.mm ??= input.printWidthMM;
  }
  const ids = new Set();
  function validate(objects) {
    if (!Array.isArray(objects)) throw new Error('Expected a list of drawing objects.');
    for (const o of objects) {
      if (!o || typeof o.type !== 'string' || !/^[a-z][a-z-]*$/i.test(o.type)) throw new Error('Invalid drawing object.');
      if (o.type === 'group') validate(o.objects);
      if (o.type === 'image' && !/^data:image\//i.test(o.src)) throw new Error('Images must be embedded in the project.');
      if (o.clipPath) validate([o.clipPath]);
      if (['connector', 'polymer'].includes(o.type) && (!Array.isArray(o.pts) || o.pts.length < 2)) throw new Error('Invalid path points.');
    }
  }
  validate(canvas?.objects);
  const reserved = new Set(canvas.objects.map(o => o.uid));
  const objects = canvas.objects.map((o, i) => {
    if (o.uid && !ids.has(o.uid)) { ids.add(o.uid); return o; }
    let uid = 'legacy-' + i;
    while (ids.has(uid) || reserved.has(uid)) uid += '-';
    ids.add(uid);
    return { ...o, uid };
  });
  return { app: 'BioSketcher', version: PROJECT_VERSION, title: input.title, artboard, canvas: { objects } };
}
