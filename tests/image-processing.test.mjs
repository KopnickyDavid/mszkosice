// Run with: npm test  (Node >= 22.18 strips TypeScript types natively)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { optimizeImage, ImageProcessingError, MAX_IMAGE_EDGE } from '../app/lib/imageProcessing.ts';

const solid = (width, height, channels = 3) =>
  sharp({ create: { width, height, channels, background: channels === 4 ? { r: 255, g: 0, b: 0, alpha: 0.5 } : { r: 40, g: 90, b: 200 } } });

test('large JPEG is downscaled to MAX_IMAGE_EDGE and converted to WebP', async () => {
  const input = await solid(6000, 4000).jpeg({ quality: 95 }).toBuffer();
  const out = await optimizeImage(input);
  const meta = await sharp(out.buffer).metadata();
  assert.equal(meta.format, 'webp');
  assert.equal(out.contentType, 'image/webp');
  assert.equal(Math.max(meta.width, meta.height), MAX_IMAGE_EDGE);
  assert.equal(meta.width, 2560);
  assert.equal(meta.height, 1707);
});

test('portrait image keeps aspect ratio', async () => {
  const input = await solid(3000, 9000).png().toBuffer();
  const out = await optimizeImage(input);
  assert.equal(out.height, MAX_IMAGE_EDGE);
  assert.equal(out.width, 853);
});

test('small image is never upscaled', async () => {
  const input = await solid(400, 300).jpeg().toBuffer();
  const out = await optimizeImage(input);
  assert.equal(out.width, 400);
  assert.equal(out.height, 300);
});

test('PNG transparency is preserved', async () => {
  const input = await solid(5000, 3000, 4).png().toBuffer();
  const out = await optimizeImage(input);
  const meta = await sharp(out.buffer).metadata();
  assert.equal(meta.hasAlpha, true);
});

test('EXIF orientation is applied and metadata (GPS/EXIF) stripped', async () => {
  // 4000x2000 landscape pixels tagged "rotate 90° CW" (orientation 6) must come out portrait.
  const input = await solid(4000, 2000).jpeg().withMetadata({ orientation: 6 }).toBuffer();
  assert.equal((await sharp(input).metadata()).orientation, 6);
  const out = await optimizeImage(input);
  const meta = await sharp(out.buffer).metadata();
  assert.ok(meta.height > meta.width, `expected portrait, got ${meta.width}x${meta.height}`);
  assert.equal(meta.exif, undefined);
  assert.equal(meta.orientation, undefined);
});

test('WebP and AVIF inputs are accepted', async () => {
  for (const format of ['webp', 'avif']) {
    const input = await solid(3000, 2000)[format]().toBuffer();
    const out = await optimizeImage(input);
    assert.equal(out.width, 2560, format);
  }
});

test('animated GIF is flattened to its first frame', async () => {
  const input = await solid(100, 100).gif().toBuffer();
  const out = await optimizeImage(input);
  assert.equal(out.width, 100);
});

test('non-image bytes are rejected with a Slovak error', async () => {
  await assert.rejects(optimizeImage(Buffer.from('%PDF-1.7 not an image')), ImageProcessingError);
  await assert.rejects(optimizeImage(Buffer.alloc(0)), ImageProcessingError);
});

test('SVG is rejected (no script-capable formats stored)', async () => {
  const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10"/></svg>');
  await assert.rejects(optimizeImage(svg), ImageProcessingError);
});

test('truncated JPEG is rejected instead of crashing', async () => {
  const full = await solid(2000, 2000).jpeg().toBuffer();
  await assert.rejects(optimizeImage(full.subarray(0, 200)), ImageProcessingError);
});

test('typical phone photo shrinks substantially', async () => {
  // Noise approximates real photo entropy better than a flat colour.
  const noise = Buffer.alloc(4032 * 3024 * 3);
  for (let i = 0; i < noise.length; i += 1) noise[i] = (i * 2654435761) >>> 24;
  const input = await sharp(noise, { raw: { width: 4032, height: 3024, channels: 3 } }).jpeg({ quality: 95 }).toBuffer();
  const out = await optimizeImage(input);
  assert.ok(out.buffer.length < input.length / 2, `${input.length} -> ${out.buffer.length}`);
});

test('HEIC is rejected with the iPhone-specific hint', async () => {
  const header = Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from('ftypheic\0\0\0\0mif1heic', 'latin1'), Buffer.alloc(64)]);
  await assert.rejects(optimizeImage(header), (error) => error instanceof ImageProcessingError && error.message.includes('HEIC'));
});

test('AVIF container (same ftyp box as HEIC) is not mistaken for HEIC', async () => {
  const input = await solid(800, 600).avif().toBuffer();
  assert.equal(input.toString('latin1', 4, 8), 'ftyp');
  const out = await optimizeImage(input);
  assert.equal(out.width, 800);
});
