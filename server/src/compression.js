import sharp from 'sharp';

/**
 * Compression presets per endpoint. These mirror the client-side canvas
 * settings that the React app used before — each preset is intentionally
 * tuned for the kind of detection that screen does. Do not unify them
 * without understanding the detection trade-offs.
 *
 * The `quality` field is on the 0–1 scale (matching the original
 * canvas.toBlob() values) and is converted to sharp's 1–100 scale
 * inside `compressImage`.
 */
export const COMPRESSION_PRESETS = Object.freeze({
  singleImage: { maxDimension: 768, quality: 0.18, format: 'jpeg' },
  multiObject: { maxDimension: 512, quality: 0.7, format: 'webp' },
  foodWaste: { maxDimension: 768, quality: 0.18, format: 'jpeg' },
  recyclables: { maxDimension: 1024, quality: 0.4, format: 'jpeg' },
  // Higher quality than the other presets: small label text must stay readable.
  // `minDimension` (this preset only): a photo whose longest side is smaller is
  // enlarged to it first. On the client's 245 px catalogue photos the model
  // misread or skipped the family name; enlarged, it read them correctly.
  packaging: { maxDimension: 1024, minDimension: 768, quality: 0.6, format: 'jpeg' }
});

const FORMAT_MIME = {
  jpeg: 'image/jpeg',
  webp: 'image/webp'
};

const toSharpQuality = (quality) => {
  const value = Math.round(quality * 100);
  if (!Number.isFinite(value)) return 80;
  return Math.min(100, Math.max(1, value));
};

const isSmallerThan = async (buffer, dimension) => {
  const { width = 0, height = 0 } = await sharp(buffer).metadata();
  const longestSide = Math.max(width, height);
  return longestSide > 0 && longestSide < dimension;
};

/**
 * Compress an uploaded image buffer using one of the named presets.
 * Auto-rotates based on EXIF metadata so portrait photos from phones
 * arrive at the model in the correct orientation.
 */
export const compressImage = async (buffer, preset) => {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error('compressImage: empty image buffer');
  }
  if (!preset || typeof preset !== 'object') {
    throw new Error('compressImage: missing preset');
  }

  const { maxDimension, minDimension, quality, format } = preset;
  const mimeType = FORMAT_MIME[format];
  if (!mimeType) {
    throw new Error(`compressImage: unsupported format "${format}"`);
  }

  // Only presets that set `minDimension` enlarge small images; for all the
  // others the resize below is exactly what it was before.
  const enlarge = minDimension ? await isSmallerThan(buffer, minDimension) : false;
  const targetDimension = enlarge ? minDimension : maxDimension;

  const pipeline = sharp(buffer)
    .rotate()
    .resize(targetDimension, targetDimension, {
      fit: 'inside',
      withoutEnlargement: !enlarge
    });

  const sharpQuality = toSharpQuality(quality);
  const compressed = format === 'webp'
    ? await pipeline.webp({ quality: sharpQuality }).toBuffer()
    : await pipeline.jpeg({ quality: sharpQuality, mozjpeg: true }).toBuffer();

  return { buffer: compressed, mimeType };
};
