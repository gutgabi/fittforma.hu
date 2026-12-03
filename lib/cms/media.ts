import 'server-only';
import { randomUUID } from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';
import { isDatabaseConfigured, query } from '@/lib/db';

/**
 * Az admin felületen feltöltött képek. Railway-en a Postgres adatbázisban tároljuk őket
 * (így újratelepítéskor sem vesznek el), helyi fejlesztéskor a .data/media mappában.
 * Kiszolgálás: /media/<azonosító>
 */
export interface MediaItem {
  id: string;
  name: string;
  url: string;
  size: number;
  width: number | null;
  height: number | null;
  createdAt: string;
  builtIn?: boolean;
}

export const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

const LOCAL_DIR = path.join(process.env.DATA_DIR || path.join(process.cwd(), '.data'), 'media');

export async function saveMedia(input: { name: string; mime: string; data: Buffer; width?: number | null; height?: number | null }): Promise<MediaItem> {
  const id = randomUUID();
  const name = input.name.slice(0, 200) || 'kep';
  const meta = { id, name, mime: input.mime, size: input.data.length, width: input.width ?? null, height: input.height ?? null, createdAt: new Date().toISOString() };
  if (isDatabaseConfigured()) {
    await query(
      'insert into ff_media (id, name, mime, size, width, height, data, created_at) values ($1, $2, $3, $4, $5, $6, $7, $8)',
      [id, name, input.mime, meta.size, meta.width, meta.height, input.data, meta.createdAt]
    );
  } else {
    await fs.mkdir(LOCAL_DIR, { recursive: true });
    await fs.writeFile(path.join(LOCAL_DIR, id), input.data);
    await fs.writeFile(path.join(LOCAL_DIR, `${id}.json`), JSON.stringify(meta));
  }
  return { ...meta, url: `/media/${id}` };
}

export async function getMedia(id: string): Promise<{ mime: string; data: Buffer } | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  if (isDatabaseConfigured()) {
    const rows = await query<{ mime: string; data: Buffer }>('select mime, data from ff_media where id = $1', [id]);
    return rows[0] || null;
  }
  try {
    const meta = JSON.parse(await fs.readFile(path.join(LOCAL_DIR, `${id}.json`), 'utf8'));
    return { mime: meta.mime, data: await fs.readFile(path.join(LOCAL_DIR, id)) };
  } catch {
    return null;
  }
}

export async function listUploadedMedia(): Promise<MediaItem[]> {
  if (isDatabaseConfigured()) {
    const rows = await query<{ id: string; name: string; size: number; width: number | null; height: number | null; created_at: Date }>(
      'select id::text, name, size, width, height, created_at from ff_media order by created_at desc limit 500'
    );
    return rows.map((r) => ({ id: r.id, name: r.name, size: r.size, width: r.width, height: r.height, createdAt: r.created_at.toISOString(), url: `/media/${r.id}` }));
  }
  try {
    const files = (await fs.readdir(LOCAL_DIR)).filter((f) => f.endsWith('.json'));
    const metas = await Promise.all(files.map(async (f) => JSON.parse(await fs.readFile(path.join(LOCAL_DIR, f), 'utf8'))));
    return metas
      .map((m) => ({ ...m, url: `/media/${m.id}` }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
}

export async function deleteMedia(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  if (isDatabaseConfigured()) {
    await query('delete from ff_media where id = $1', [id]);
    return;
  }
  await fs.rm(path.join(LOCAL_DIR, id), { force: true });
  await fs.rm(path.join(LOCAL_DIR, `${id}.json`), { force: true });
}

/** A weboldallal együtt feltöltött képek (public/assets/images). */
export async function listBuiltInImages(): Promise<MediaItem[]> {
  try {
    const dir = path.join(process.cwd(), 'public', 'assets', 'images');
    const files = (await fs.readdir(dir)).filter((f) => /\.(jpe?g|png|webp|gif|avif)$/i.test(f) && !/^icon-|favicon/i.test(f));
    return files.sort().map((f) => ({
      id: f,
      name: f,
      url: `/assets/images/${f}`,
      size: 0,
      width: null,
      height: null,
      createdAt: '',
      builtIn: true
    }));
  } catch {
    return [];
  }
}
