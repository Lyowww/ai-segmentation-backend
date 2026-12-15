import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { compressImage, COMPRESSION_PRESETS } from './compression.js';

const makeImage = (width, height) =>
  sharp({ create: { width, height, channels: 3, background: '#7ac143' } }).jpeg().toBuffer();

const sizeOf = async (buffer) => {
  const { width, height } = await sharp(buffer).metadata();
  return [width, height];
};

test('the packaging preset enlarges a small photo to its minimum size', async () => {
  const { buffer, mimeType } = await compressImage(
    await makeImage(245, 180),
    COMPRESSION_PRESETS.packaging
  );

  assert.equal(mimeType, 'image/jpeg');
  assert.deepEqual(await sizeOf(buffer), [768, 564]);
});

test('the packaging preset leaves normal photos as before', async () => {
  const large = await compressImage(await makeImage(2000, 1000), COMPRESSION_PRESETS.packaging);
  assert.deepEqual(await sizeOf(large.buffer), [1024, 512]);

  const medium = await compressImage(await makeImage(900, 800), COMPRESSION_PRESETS.packaging);
  assert.deepEqual(await sizeOf(medium.buffer), [900, 800]);
});

test('the other presets never enlarge', async () => {
  for (const name of ['singleImage', 'multiObject', 'foodWaste', 'recyclables']) {
    const { buffer } = await compressImage(await makeImage(245, 180), COMPRESSION_PRESETS[name]);
    assert.deepEqual(await sizeOf(buffer), [245, 180], name);
  }
});
