import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { makeId } from './contentStore';
import { optimizeImage } from './imageProcessing';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
/** Raw upload limit for photos; they are compressed before storage, so originals may be large. */
export const MAX_IMAGE_UPLOAD_SIZE = 25 * 1024 * 1024;
/** Object keys are random UUIDs and never overwritten, so CDN/browsers may cache them forever. */
const IMMUTABLE_CACHE_CONTROL = 'public, max-age=31536000, immutable';
const EXTENSION_CONTENT_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

function getR2Client(): S3Client {
  const endpoint = process.env.R2_ENDPOINT;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!endpoint || !accessKeyId || !secretAccessKey) {
    throw new Error('Missing R2 environment variables.');
  }

  return new S3Client({
    region: 'auto',
    endpoint,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });
}

function getBucket(): string {
  const bucket = process.env.R2_BUCKET;

  if (!bucket) {
    throw new Error('Missing R2_BUCKET environment variable.');
  }

  return bucket;
}

function getPublicBaseUrl(): string {
  const baseUrl = process.env.R2_PUBLIC_BASE_URL;

  if (!baseUrl) {
    throw new Error('Missing R2_PUBLIC_BASE_URL environment variable.');
  }

  return baseUrl.replace(/\/$/, '');
}

export async function uploadFileToR2(file: File, folder: string, allowedTypes: string[]): Promise<{ key: string; url: string }> {
  if (file.size === 0) {
    throw new Error('Súbor je prázdny.');
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error('Súbor je príliš veľký (max 10 MB).');
  }

  const extension = file.name.includes('.') ? file.name.split('.').pop() : 'bin';
  const safeExtension = (extension ?? 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
  // Some browsers/OSes (e.g. Windows without Office, Android) send .doc/.docx with an empty or
  // generic MIME type; fall back to the extension so valid documents are not rejected.
  const contentType = allowedTypes.includes(file.type)
    ? file.type
    : !file.type || file.type === 'application/octet-stream'
      ? EXTENSION_CONTENT_TYPES[safeExtension]
      : undefined;

  if (!contentType || !allowedTypes.includes(contentType)) {
    throw new Error('Nepodporovaný typ súboru.');
  }

  const key = `${folder}/${makeId()}.${safeExtension || 'bin'}`;

  const arrayBuffer = await file.arrayBuffer();
  const body = Buffer.from(arrayBuffer);

  return putObject(key, body, contentType);
}

async function putObject(key: string, body: Buffer, contentType: string): Promise<{ key: string; url: string }> {
  const client = getR2Client();
  const bucket = getBucket();
  const publicBaseUrl = getPublicBaseUrl();

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: IMMUTABLE_CACHE_CONTROL,
    }),
  );

  return {
    key,
    url: `${publicBaseUrl}/${key}`,
  };
}

/**
 * Uploads a photo after server-side compression (EXIF rotation, max 2560 px edge, WebP, metadata stripped).
 * The format is detected from the file contents, not the browser-reported MIME type.
 */
export async function uploadImageToR2(file: File, folder: string): Promise<{ key: string; url: string }> {
  if (file.size === 0) {
    throw new Error('Obrázok je prázdny.');
  }

  if (file.size > MAX_IMAGE_UPLOAD_SIZE) {
    throw new Error(`Obrázok „${file.name}“ je príliš veľký (max ${MAX_IMAGE_UPLOAD_SIZE / 1024 / 1024} MB).`);
  }

  const optimized = await optimizeImage(Buffer.from(await file.arrayBuffer()));
  return putObject(`${folder}/${makeId()}.${optimized.extension}`, optimized.buffer, optimized.contentType);
}

export async function deleteFileFromR2(key: string): Promise<void> {
  if (!key) {
    return;
  }

  const client = getR2Client();
  const bucket = getBucket();

  await client.send(
    new DeleteObjectCommand({
      Bucket: bucket,
      Key: key,
    }),
  );
}
