import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { Pool, PoolClient } from 'pg';
import { ContentStore, DocumentItem, DocumentType, GalleryItem, NewsItem } from './types';

const dataFile = path.join(process.cwd(), 'data', 'content.json');
const initialSeedKey = 'initial-content-v1';

let pool: Pool | null = null;
let initialized = false;

function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error('Missing DATABASE_URL environment variable.');
  }

  if (!pool) {
    pool = new Pool({ connectionString });
  }

  return pool;
}

async function ensureSchema(client: PoolClient): Promise<void> {
  await client.query('BEGIN');

  try {
    // DDL is not safe when several Next.js workers initialize a brand-new DB simultaneously.
    await client.query('SELECT pg_advisory_xact_lock(60120260813)');
    await client.query(`
    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      file_url TEXT NOT NULL,
      file_key TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS news (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      content TEXT NOT NULL,
      published_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS news_images (
      id TEXT PRIMARY KEY,
      news_id TEXT NOT NULL REFERENCES news(id) ON DELETE CASCADE,
      image_url TEXT NOT NULL,
      image_key TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_cover BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS gallery (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      date TEXT NOT NULL,
      location TEXT NOT NULL,
      image_url TEXT NOT NULL,
      image_key TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS content_bootstrap_state (
      key TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}

async function runWithInit<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();

  try {
    if (!initialized) {
      await ensureSchema(client);
      await migrateFromJsonIfNeeded(client);
      initialized = true;
    }

    return await work(client);
  } finally {
    client.release();
  }
}

async function migrateFromJsonIfNeeded(client: PoolClient): Promise<void> {
  await client.query('BEGIN');

  try {
    // A transaction-scoped lock prevents two freshly deployed instances from seeding together.
    await client.query('SELECT pg_advisory_xact_lock(60120260814)');

    const seedState = await client.query<{ applied: boolean }>(
      'SELECT EXISTS(SELECT 1 FROM content_bootstrap_state WHERE key = $1) AS applied',
      [initialSeedKey],
    );

    if (seedState.rows[0].applied) {
      await client.query('COMMIT');
      return;
    }

  const counts = await client.query<{
    documents_count: string;
    news_count: string;
    gallery_count: string;
  }>(`
    SELECT
      (SELECT COUNT(*)::text FROM documents) AS documents_count,
      (SELECT COUNT(*)::text FROM news) AS news_count,
      (SELECT COUNT(*)::text FROM gallery) AS gallery_count;
  `);

  const hasData =
    Number.parseInt(counts.rows[0].documents_count, 10) > 0 ||
    Number.parseInt(counts.rows[0].news_count, 10) > 0 ||
    Number.parseInt(counts.rows[0].gallery_count, 10) > 0;

  if (hasData) {
    await client.query('INSERT INTO content_bootstrap_state (key) VALUES ($1)', [initialSeedKey]);
    await client.query('COMMIT');
    return;
  }

  let parsed: Partial<ContentStore> | null = null;

  try {
    const raw = await readFile(dataFile, 'utf8');
    parsed = JSON.parse(raw) as Partial<ContentStore>;
  } catch {
    await client.query('ROLLBACK');
    return;
  }

  if (!parsed) {
    await client.query('ROLLBACK');
    return;
  }

    for (const item of parsed.documents ?? []) {
      await client.query(
        `INSERT INTO documents (id, title, type, file_url, file_key, created_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (id) DO NOTHING`,
        [item.id || makeId(), item.title, item.type, item.fileUrl, item.fileKey, item.createdAt],
      );
    }

    const mergedNews = [...(parsed.news ?? []), ...(parsed.press ?? [])];

    for (const item of mergedNews) {
      const newsId = item.id || makeId();
      const candidateSlug = item.slug || slugify(item.title) || `novinka-${newsId}`;
      const uniqueSlug = await makeUniqueSlug(client, candidateSlug, newsId);

      await client.query(
        `INSERT INTO news (id, slug, title, summary, content, published_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (id) DO NOTHING`,
        [newsId, uniqueSlug, item.title, item.summary, item.content, item.publishedAt],
      );

      const imageUrls = item.images ?? [];
      const imageKeys = item.imageKeys ?? [];
      const coverIndex = item.coverImageIndex ?? 0;

      for (let index = 0; index < imageUrls.length; index += 1) {
        const imageUrl = imageUrls[index];
        const imageKey = imageKeys[index] ?? '';
        if (!imageUrl || !imageKey) {
          continue;
        }

        await client.query(
          `INSERT INTO news_images (id, news_id, image_url, image_key, sort_order, is_cover)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (id) DO NOTHING`,
          [makeId(), newsId, imageUrl, imageKey, index, index === coverIndex],
        );
      }
    }

    for (const item of parsed.gallery ?? []) {
      await client.query(
        `INSERT INTO gallery (id, title, description, date, location, image_url, image_key)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (id) DO NOTHING`,
        [item.id || makeId(), item.title, item.description, item.date, item.location, item.imageUrl, item.imageKey],
      );
    }

    await client.query('INSERT INTO content_bootstrap_state (key) VALUES ($1)', [initialSeedKey]);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}

async function makeUniqueSlug(client: PoolClient, baseSlug: string, fallbackSeed?: string): Promise<string> {
  const normalized = baseSlug || `novinka-${fallbackSeed ?? makeId()}`;
  let candidate = normalized;
  let attempt = 1;

  while (true) {
    const exists = await client.query<{ exists: boolean }>('SELECT EXISTS(SELECT 1 FROM news WHERE slug = $1)', [candidate]);
    if (!exists.rows[0].exists) {
      return candidate;
    }

    candidate = `${normalized}-${attempt}`;
    attempt += 1;
  }
}

async function insertNewsImages(
  client: PoolClient,
  newsId: string,
  images: Array<{ url: string; key: string }>,
  coverIndex: number,
): Promise<void> {
  for (let index = 0; index < images.length; index += 1) {
    const image = images[index];
    await client.query(
      `INSERT INTO news_images (id, news_id, image_url, image_key, sort_order, is_cover)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [makeId(), newsId, image.url, image.key, index, index === coverIndex],
    );
  }
}

export async function readStore(): Promise<ContentStore> {
  return runWithInit(async (client) => {
    const documentsResult = await client.query<{
      id: string;
      title: string;
      type: DocumentType;
      file_url: string;
      file_key: string;
      created_at: string;
    }>('SELECT id, title, type, file_url, file_key, created_at FROM documents ORDER BY created_at DESC');

    const newsResult = await client.query<{
      id: string;
      slug: string;
      title: string;
      summary: string;
      content: string;
      published_at: string;
    }>('SELECT id, slug, title, summary, content, published_at FROM news ORDER BY published_at DESC');

    const galleryResult = await client.query<{
      id: string;
      title: string;
      description: string;
      date: string;
      location: string;
      image_url: string;
      image_key: string;
    }>('SELECT id, title, description, date, location, image_url, image_key FROM gallery ORDER BY created_at DESC');

    const newsIds = newsResult.rows.map((row) => row.id);
    const imagesByNews = new Map<string, Array<{ url: string; key: string; isCover: boolean }>>();

    if (newsIds.length > 0) {
      const imagesResult = await client.query<{
        news_id: string;
        image_url: string;
        image_key: string;
        is_cover: boolean;
      }>(
        'SELECT news_id, image_url, image_key, is_cover FROM news_images WHERE news_id = ANY($1::text[]) ORDER BY sort_order ASC, created_at ASC',
        [newsIds],
      );

      for (const row of imagesResult.rows) {
        const list = imagesByNews.get(row.news_id) ?? [];
        list.push({ url: row.image_url, key: row.image_key, isCover: row.is_cover });
        imagesByNews.set(row.news_id, list);
      }
    }

    const documents: DocumentItem[] = documentsResult.rows.map((row) => ({
      id: row.id,
      title: row.title,
      type: row.type,
      fileUrl: row.file_url,
      fileKey: row.file_key,
      createdAt: row.created_at,
    }));

    const news: NewsItem[] = newsResult.rows.map((row) => {
      const images = imagesByNews.get(row.id) ?? [];
      const coverIndex = Math.max(0, images.findIndex((entry) => entry.isCover));

      return {
        id: row.id,
        slug: row.slug,
        title: row.title,
        summary: row.summary,
        content: row.content,
        images: images.map((entry) => entry.url),
        imageKeys: images.map((entry) => entry.key),
        coverImageIndex: images.length > 0 ? coverIndex : undefined,
        publishedAt: row.published_at,
      };
    });

    const gallery: GalleryItem[] = galleryResult.rows.map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      date: row.date,
      location: row.location,
      imageUrl: row.image_url,
      imageKey: row.image_key,
    }));

    return {
      documents,
      news,
      gallery,
    };
  });
}

export async function createDocumentRecord(input: {
  title: string;
  type: DocumentType;
  fileUrl: string;
  fileKey: string;
}): Promise<DocumentItem> {
  return runWithInit(async (client) => {
    const id = makeId();
    const createdAt = new Date().toISOString();

    await client.query(
      `INSERT INTO documents (id, title, type, file_url, file_key, created_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [id, input.title, input.type, input.fileUrl, input.fileKey, createdAt],
    );

    return {
      id,
      title: input.title,
      type: input.type,
      fileUrl: input.fileUrl,
      fileKey: input.fileKey,
      createdAt,
    };
  });
}

export async function getDocumentById(id: string): Promise<DocumentItem | null> {
  return runWithInit(async (client) => {
    const result = await client.query<{
      id: string;
      title: string;
      type: DocumentType;
      file_url: string;
      file_key: string;
      created_at: string;
    }>('SELECT id, title, type, file_url, file_key, created_at FROM documents WHERE id = $1 LIMIT 1', [id]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      title: row.title,
      type: row.type,
      fileUrl: row.file_url,
      fileKey: row.file_key,
      createdAt: row.created_at,
    };
  });
}

export async function deleteDocumentById(id: string): Promise<boolean> {
  return runWithInit(async (client) => {
    const result = await client.query('DELETE FROM documents WHERE id = $1', [id]);
    return (result.rowCount ?? 0) > 0;
  });
}

export async function createNewsRecord(input: {
  title: string;
  summary: string;
  content: string;
  images: Array<{ url: string; key: string }>;
  coverIndex: number;
  publishedAt?: string | undefined;
}): Promise<NewsItem> {
  return runWithInit(async (client) => {
    const id = makeId();
    const publishedAt = input.publishedAt ?? new Date().toISOString();
    const baseSlug = slugify(input.title) || 'novinka';
    const slug = await makeUniqueSlug(client, baseSlug, id);
    const safeCoverIndex = input.images.length > 0 ? Math.min(Math.max(0, input.coverIndex), input.images.length - 1) : 0;

    await client.query('BEGIN');

    try {
      await client.query(
        `INSERT INTO news (id, slug, title, summary, content, published_at)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [id, slug, input.title, input.summary, input.content, publishedAt],
      );

      await insertNewsImages(client, id, input.images, safeCoverIndex);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }

    return {
      id,
      slug,
      title: input.title,
      summary: input.summary,
      content: input.content,
      images: input.images.map((image) => image.url),
      imageKeys: input.images.map((image) => image.key),
      coverImageIndex: input.images.length > 0 ? safeCoverIndex : undefined,
      publishedAt,
    };
  });
}

export async function deleteNewsById(id: string): Promise<{ imageKeys: string[] } | null> {
  return runWithInit(async (client) => {
    await client.query('BEGIN');

    try {
      const imageResult = await client.query<{ image_key: string }>('SELECT image_key FROM news_images WHERE news_id = $1', [id]);
      const deleteNewsResult = await client.query('DELETE FROM news WHERE id = $1', [id]);

      if (deleteNewsResult.rowCount === 0) {
        await client.query('ROLLBACK');
        return null;
      }

      await client.query('COMMIT');
      return { imageKeys: imageResult.rows.map((row) => row.image_key) };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }
  });
}

export async function createGalleryRecord(input: {
  title: string;
  description: string;
  date: string;
  location: string;
  imageUrl: string;
  imageKey: string;
}): Promise<GalleryItem> {
  return runWithInit(async (client) => {
    const id = makeId();

    await client.query(
      `INSERT INTO gallery (id, title, description, date, location, image_url, image_key)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [id, input.title, input.description, input.date, input.location, input.imageUrl, input.imageKey],
    );

    return {
      id,
      title: input.title,
      description: input.description,
      date: input.date,
      location: input.location,
      imageUrl: input.imageUrl,
      imageKey: input.imageKey,
    };
  });
}

export async function getGalleryById(id: string): Promise<GalleryItem | null> {
  return runWithInit(async (client) => {
    const result = await client.query<{
      id: string;
      title: string;
      description: string;
      date: string;
      location: string;
      image_url: string;
      image_key: string;
    }>('SELECT id, title, description, date, location, image_url, image_key FROM gallery WHERE id = $1 LIMIT 1', [id]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      date: row.date,
      location: row.location,
      imageUrl: row.image_url,
      imageKey: row.image_key,
    };
  });
}

export async function deleteGalleryById(id: string): Promise<boolean> {
  return runWithInit(async (client) => {
    const result = await client.query('DELETE FROM gallery WHERE id = $1', [id]);
    return (result.rowCount ?? 0) > 0;
  });
}

export async function writeStore(store: ContentStore): Promise<void> {
  await runWithInit(async (client) => {
    await client.query('BEGIN');

    try {
      await client.query('TRUNCATE TABLE news_images, news, documents, gallery');

      for (const document of store.documents) {
        await client.query(
          `INSERT INTO documents (id, title, type, file_url, file_key, created_at)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [document.id, document.title, document.type, document.fileUrl, document.fileKey, document.createdAt],
        );
      }

      for (const news of store.news) {
        await client.query(
          `INSERT INTO news (id, slug, title, summary, content, published_at)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [news.id, news.slug, news.title, news.summary, news.content, news.publishedAt],
        );

        const imageUrls = news.images ?? [];
        const imageKeys = news.imageKeys ?? [];
        const coverIndex = news.coverImageIndex ?? 0;

        await insertNewsImages(
          client,
          news.id,
          imageUrls.map((url, index) => ({ url, key: imageKeys[index] ?? '' })).filter((image) => image.url && image.key),
          coverIndex,
        );
      }

      for (const galleryItem of store.gallery) {
        await client.query(
          `INSERT INTO gallery (id, title, description, date, location, image_url, image_key)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            galleryItem.id,
            galleryItem.title,
            galleryItem.description,
            galleryItem.date,
            galleryItem.location,
            galleryItem.imageUrl,
            galleryItem.imageKey,
          ],
        );
      }

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }
  });
}

export function makeId(): string {
  return randomUUID();
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
