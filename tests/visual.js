const fs = require('node:fs');
const path = require('node:path');
const { ROOT } = require('./server.js');

// Compare the rendered figure to the reviewed, checked-in gallery preview.
// Downsample before measuring ink differences to tolerate platform antialiasing.
module.exports = async function visual(p, check, id, actual) {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error('Invalid preview slug.');
  if (process.argv.includes('--previews')) {
    fs.writeFileSync(path.join(ROOT, 'gallery', id + '.png'), Buffer.from(actual.split(',')[1], 'base64'));
    return;
  }
  const diff = await p.evaluate(async ({ id, actual }) => {
    async function pixels(url) {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = 110;
      canvas.height = Math.ceil(image.height / 4);
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    }
    const a = await pixels(actual), b = await pixels('gallery/' + id + '.png');
    if (a.length !== b.length) return 1;
    let ink = 0, delta = 0;
    for (let i = 0; i < a.length; i++) {
      ink += 255 - b[i];
      delta += Math.abs(a[i] - b[i]);
    }
    return ink ? delta / ink : 1;
  }, { id, actual });
  check('visual ' + id, diff < .20, diff.toFixed(3));
};
