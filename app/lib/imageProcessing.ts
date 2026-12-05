import sharp from 'sharp';

/** Longest edge of a stored image. Large enough for fullscreen viewing on 4K/retina screens. */
export const MAX_IMAGE_EDGE = 2560;
/** WebP quality for stored images: visually lossless for photos at a fraction of the size. */
export const IMAGE_QUALITY = 82;
/** Formats we accept as input. HEIC/HEIF is not decodable by the bundled libvips build. */
const ACCEPTED_INPUT_FORMATS = new Set(['jpeg', 'png', 'webp', 'tiff', 'gif']);

export type OptimizedImage = {
  buffer: Buffer;
  contentType: 'image/webp';
  extension: 'webp';
  width: number;
  height: number;
};

export class ImageProcessingError extends Error {}

const HEIC_MESSAGE =
  'Formát HEIC nie je podporovaný. Uložte fotku ako JPEG (na iPhone: Nastavenia → Fotoaparát → Formáty → Najkompatibilnejší).';
const HEIC_BRANDS = new Set(['heic', 'heix', 'heim', 'heis', 'hevc', 'hevx', 'mif1', 'msf1']);

/** HEIC files start with an ISO-BMFF "ftyp" box; AVIF uses the same container with brand "avif". */
function isHeic(input: Buffer): boolean {
  if (input.length < 12 || input.toString('latin1', 4, 8) !== 'ftyp') return false;
  return HEIC_BRANDS.has(input.toString('latin1', 8, 12)) && !input.includes('avif', 8, 'latin1');
}

/**
 * Normalizes any uploaded photo into a web-ready WebP:
 * applies EXIF orientation, downsizes to MAX_IMAGE_EDGE (never upscales),
 * strips metadata (GPS etc.) and re-encodes.
 */
export async function optimizeImage(input: Buffer): Promise<OptimizedImage> {
  let format: string | undefined;
  let compression: string | undefined;

  if (isHeic(input)) throw new ImageProcessingError(HEIC_MESSAGE);

  try {
    ({ format, compression } = await sharp(input).metadata());
  } catch {
    throw new ImageProcessingError('Súbor nie je platný obrázok (podporované sú JPEG, PNG, WebP).');
  }

  // AVIF is reported as format "heif" with AV1 compression; HEIC (HEVC) cannot be decoded.
  const isAvif = format === 'heif' && compression === 'av1';
  if (!format || (!ACCEPTED_INPUT_FORMATS.has(format) && !isAvif)) {
    throw new ImageProcessingError(
      format === 'heif' ? HEIC_MESSAGE : 'Nepodporovaný formát obrázka (podporované sú JPEG, PNG, WebP).',
    );
  }

  try {
    const { data, info } = await sharp(input, { animated: false })
      .rotate()
      .resize({ width: MAX_IMAGE_EDGE, height: MAX_IMAGE_EDGE, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: IMAGE_QUALITY, effort: 4, smartSubsample: true })
      .toBuffer({ resolveWithObject: true });

    return { buffer: data, contentType: 'image/webp', extension: 'webp', width: info.width, height: info.height };
  } catch {
    throw new ImageProcessingError('Obrázok sa nepodarilo spracovať. Skúste ho uložiť ako JPEG a nahrať znova.');
  }
}
