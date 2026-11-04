const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const sharp = require('sharp');

// Preserve the corrected artwork's transparent negative space. A centered square
// removes only side margins, retaining the complete golden ring, branches, and
// roots. Never flatten or add a background to display/icon derivatives.
async function main() {
  const source = path.resolve('assets/branding/author-tree-transparent.png');
  const bytes = await fs.readFile(source);
  const expected = 'b1dfe0b320015e6ee4944226b7a4ee821c21304f3dced0a93139f4bf5f9d6e15';
  if (crypto.createHash('sha256').update(bytes).digest('hex') !== expected) {
    throw new Error('Approved logo checksum mismatch');
  }
  const metadata = await sharp(bytes).metadata();
  const edge = Math.min(metadata.width, metadata.height);
  const crop = {
    left: Math.floor((metadata.width - edge) / 2),
    top: Math.floor((metadata.height - edge) / 2),
    width: edge,
    height: edge,
  };
  await fs.mkdir('public/images', { recursive: true });
  await sharp(bytes).extract(crop).resize(256, 256).webp({ quality: 92 })
    .toFile('public/images/author-tree-clear-256.webp');
  for (const size of [32, 48, 180, 192, 512]) {
    await sharp(bytes).extract(crop).resize(size, size).png({ compressionLevel: 9 })
      .toFile(`public/images/author-tree-clear-${size}.png`);
  }
  console.log(JSON.stringify({ width: metadata.width, height: metadata.height, hasAlpha: metadata.hasAlpha, crop }));
}
main().catch(error => { console.error(error); process.exitCode = 1; });
