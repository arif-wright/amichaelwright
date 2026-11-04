const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const sharp = require('sharp');

// The approved RGBA artwork includes the ivory glow and partially transparent
// outer edges. Keep those original pixels: a centered square removes only the
// side margins, retaining the complete circular rim, branches, roots, and glow.
async function main() {
  const source = path.resolve('assets/branding/author-tree-original.png');
  const bytes = await fs.readFile(source);
  const expected = '741419dc19cdf23cb9a2023491483b7d47ec06129363103ded436d087cca4abc';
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
    .toFile('public/images/author-tree-256.webp');
  for (const size of [32, 48, 180, 192, 512]) {
    await sharp(bytes).extract(crop).resize(size, size).png({ compressionLevel: 9 })
      .toFile(`public/images/author-tree-${size}.png`);
  }
  console.log(JSON.stringify({ width: metadata.width, height: metadata.height, hasAlpha: metadata.hasAlpha, crop }));
}
main().catch(error => { console.error(error); process.exitCode = 1; });
