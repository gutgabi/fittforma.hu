import 'server-only';
import { promises as fs } from 'fs';
import path from 'path';

/**
 * Egyszerű kulcs–érték tár JSON-adatokhoz.
 * A Netlify-on a Netlify Blobs tárhelyet használja (nem kell hozzá külön adatbázis vagy beállítás),
 * helyi fejlesztéskor a projekt .data mappájába ír.
 */
const STORE_NAME = 'fittforma';
// DATA_DIR: tartós mappa (pl. Railway Volume). Ha nincs megadva, a projekt .data mappája.
const LOCAL_DIR = process.env.DATA_DIR || path.join(process.cwd(), '.data');

type BlobStore = {
  get: (key: string, opts: { type: 'json' }) => Promise<unknown>;
  setJSON: (key: string, value: unknown) => Promise<unknown>;
};

let blobStore: BlobStore | null | undefined;

async function getBlobStore(): Promise<BlobStore | null> {
  if (blobStore !== undefined) return blobStore;
  try {
    const { getStore } = await import('@netlify/blobs');
    const store = getStore({ name: STORE_NAME, consistency: 'strong' }) as unknown as BlobStore;
    // Próbaolvasás: Netlify-on kívül (helyi gépen) itt hibát kapunk, ekkor a helyi mappát használjuk.
    await store.get('__ping', { type: 'json' });
    blobStore = store;
  } catch (err) {
    if (process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT) {
      console.error('[dataStore] A Netlify Blobs nem érhető el:', err);
    }
    blobStore = null;
  }
  return blobStore;
}

export async function readJSON<T>(key: string, fallback: T): Promise<T> {
  const store = await getBlobStore();
  if (store) {
    const value = await store.get(key, { type: 'json' });
    return (value as T) ?? fallback;
  }
  try {
    const raw = await fs.readFile(path.join(LOCAL_DIR, `${key}.json`), 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function writeJSON(key: string, value: unknown): Promise<void> {
  const store = await getBlobStore();
  if (store) {
    await store.setJSON(key, value);
    return;
  }
  await fs.mkdir(LOCAL_DIR, { recursive: true });
  await fs.writeFile(path.join(LOCAL_DIR, `${key}.json`), JSON.stringify(value, null, 2), 'utf8');
}
