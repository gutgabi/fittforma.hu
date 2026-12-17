import 'server-only';
import { createHash } from 'crypto';
import { env } from '@/lib/config';
import type { Video } from '@/lib/types';
import { categorizeVideo, cleanVideoTitle, normalize } from '@/lib/videoCategories';

/**
 * Bunny Stream lejátszó URL. Ha a BUNNY_TOKEN_KEY be van állítva (Bunny: Stream > Security >
 * Embed view token authentication), a link néhány óráig érvényes tokent kap, így nem osztható meg tartósan.
 */
export function bunnyEmbedUrl(videoId: string, ttlSeconds = 4 * 3600, autoplay = false): string | null {
  if (!env.bunnyLibraryId || !videoId) return null;
  const base = `https://iframe.mediadelivery.net/embed/${env.bunnyLibraryId}/${videoId}`;
  const params = `autoplay=${autoplay}&preload=true&responsive=true`;
  if (!env.bunnyTokenKey) return `${base}?${params}`;
  const expires = Math.floor(Date.now() / 1000) + ttlSeconds;
  const token = createHash('sha256').update(env.bunnyTokenKey + videoId + expires).digest('hex');
  return `${base}?token=${token}&expires=${expires}&${params}`;
}

/** A Bunny Stream API be van-e állítva (API-kulcs és videótár-azonosító). */
export const isBunnyConfigured = () => Boolean(env.bunnyApiKey && env.bunnyLibraryId);

export class BunnyError extends Error {
  constructor(message: string, public status = 502) {
    super(message);
  }
}

interface BunnyVideoItem {
  guid: string;
  title: string;
  length: number;
  status: number;
  dateUploaded: string;
  collectionId: string | null;
  thumbnailFileName: string | null;
  description: string | null;
}

interface BunnyList<T> {
  totalItems: number;
  currentPage: number;
  itemsPerPage: number;
  items: T[];
}

/** Bunny státuszkód: 4 = feldolgozva, lejátszható. A még kódolás alatt álló videókat nem mutatjuk. */
const STATUS_FINISHED = 4;
const API = 'https://video.bunnycdn.com';
// Ennyi másodpercig cache-eljük a Bunny válaszát a szerveren (új feltöltés legkésőbb ennyi idő múlva látszik).
const REVALIDATE_SECONDS = 300;

async function bunnyGet<T>(path: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      headers: { AccessKey: env.bunnyApiKey, accept: 'application/json' },
      next: { revalidate: REVALIDATE_SECONDS, tags: ['bunny-videos'] },
      signal: AbortSignal.timeout(15000)
    });
  } catch {
    throw new BunnyError('A videótár szolgáltatás most nem érhető el.', 503);
  }
  if (res.status === 401 || res.status === 403) throw new BunnyError('Hibás vagy hiányzó Bunny API-kulcs.', 500);
  if (!res.ok) throw new BunnyError(`A videótár szolgáltatás hibát jelzett (${res.status}).`, 502);
  return (await res.json()) as T;
}

/** Az összes oldal lekérése (oldalanként 100 elem). */
async function listAll<T>(path: string): Promise<T[]> {
  const out: T[] = [];
  for (let page = 1; page <= 50; page++) {
    const sep = path.includes('?') ? '&' : '?';
    const data = await bunnyGet<BunnyList<T>>(`${path}${sep}page=${page}&itemsPerPage=100`);
    out.push(...data.items);
    if (out.length >= data.totalItems || data.items.length === 0) break;
  }
  return out;
}

function thumbnailUrl(v: BunnyVideoItem): string | null {
  if (!env.bunnyCdnHostname || !v.thumbnailFileName) return null;
  return `https://${env.bunnyCdnHostname}/${v.guid}/${v.thumbnailFileName}`;
}

function toVideo(v: BunnyVideoItem, collections: Map<string, string>): Video {
  const collectionName = v.collectionId ? collections.get(v.collectionId) || null : null;
  return {
    id: v.guid,
    title: cleanVideoTitle(v.title),
    category_id: categorizeVideo({ title: v.title, collectionName, lengthSeconds: v.length }),
    duration_min: Math.max(1, Math.round(v.length / 60)),
    level: null,
    equipment: null,
    recorded_at: v.dateUploaded || null,
    bunny_video_id: v.guid,
    thumbnail_url: thumbnailUrl(v),
    thumb_position: 'center',
    short_desc: null,
    description: v.description || null,
    chapters: [],
    is_published: true,
    is_featured: false
  };
}

/** A videótár összes lejátszható videója a Bunny Streamből, kategóriába sorolva, legújabb elöl. */
export async function getBunnyVideos(): Promise<Video[]> {
  if (!isBunnyConfigured()) throw new BunnyError('A Bunny Stream nincs beállítva.', 500);
  const lib = encodeURIComponent(env.bunnyLibraryId);
  const [items, collections] = await Promise.all([
    listAll<BunnyVideoItem>(`/library/${lib}/videos?orderBy=date`),
    listAll<{ guid: string; name: string }>(`/library/${lib}/collections`).catch(() => [])
  ]);
  const names = new Map(collections.map((c) => [c.guid, c.name]));
  // Minden lejátszható videó megjelenik; a gyűjtemény nélküliek az „Egyéb” kategóriába kerülnek.
  // A még feldolgozás alatt álló videók a kódolás végeztével automatikusan megjelennek.
  const videos = items
    .filter((v) => v.status === STATUS_FINISHED)
    .map((v) => toVideo(v, names))
    .sort((a, b) => (b.recorded_at || '').localeCompare(a.recorded_at || ''));
  return dedupe(videos);
}

/**
 * Ugyanaz a videó többször is fel lehet töltve (pl. a „Receptek” és a „Fittforma klub” gyűjteménybe is).
 * Ha egy cím a Receptek vagy a Motiváció kategóriában már szerepel, máshol nem mutatjuk újra,
 * és egy kategórián belül sem jelenik meg kétszer ugyanaz a cím.
 */
function dedupe(videos: Video[]): Video[] {
  const key = (t: string) => normalize(t).replace(/\s+/g, '');
  const priority = new Set(['cat-receptek', 'cat-motivacio']);
  const owned = new Map<string, string>();
  for (const v of videos) if (v.category_id && priority.has(v.category_id) && !owned.has(key(v.title))) owned.set(key(v.title), v.category_id);
  const seen = new Set<string>();
  return videos.filter((v) => {
    const k = key(v.title);
    const owner = owned.get(k);
    if (owner && v.category_id !== owner) return false;
    const sk = `${v.category_id}|${k}`;
    if (seen.has(sk)) return false;
    seen.add(sk);
    return true;
  });
}

/** Egy videó a Bunny Streamből azonosító (GUID) alapján, vagy null. */
export async function getBunnyVideo(guid: string): Promise<Video | null> {
  if (!isBunnyConfigured() || !/^[0-9a-f-]{36}$/i.test(guid)) return null;
  try {
    const videos = await getBunnyVideos();
    return videos.find((v) => v.id === guid) || null;
  } catch {
    return null;
  }
}
