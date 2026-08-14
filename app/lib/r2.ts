import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { makeId } from './contentStore';

const MAX_FILE_SIZE = 10 * 1024 * 1024;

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

  if (!allowedTypes.includes(file.type)) {
    throw new Error('Nepodporovaný typ súboru.');
  }

  const extension = file.name.includes('.') ? file.name.split('.').pop() : 'bin';
  const safeExtension = (extension ?? 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
  const key = `${folder}/${makeId()}.${safeExtension || 'bin'}`;

  const arrayBuffer = await file.arrayBuffer();
  const body = Buffer.from(arrayBuffer);

  const client = getR2Client();
  const bucket = getBucket();

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: file.type,
    }),
  );

  return {
    key,
    url: `${getPublicBaseUrl()}/${key}`,
  };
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
