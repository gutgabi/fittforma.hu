import 'server-only';
import { cache } from 'react';
import { headers } from 'next/headers';
import { readJSON, writeJSON } from '@/lib/dataStore';
import { isDatabaseConfigured, query } from '@/lib/db';
import { isAdminLoggedIn } from '@/lib/adminAuth';
import { mergeValues, type SectionDef, type SectionValues } from '@/lib/cms/fields';

/**
 * A szekciók tartalma. Szekciónként két változat:
 *  - published: ami a látogatóknak megjelenik
 *  - draft: az admin piszkozata, csak az előnézetben látszik, amíg nem publikálja
 * Mindkettő csak az alapértéktől (a kódban lévő eredeti szövegtől) eltérő mezőket tárolja.
 */
export interface SectionRow {
  id: string;
  draft: Record<string, unknown> | null;
  published: Record<string, unknown> | null;
  updatedAt: string | null;
  publishedAt: string | null;
}

const FILE_KEY = 'weboldal-szekciok';

export const PREVIEW_HEADER = 'x-ff-elonezet';

async function readAllRows(): Promise<Record<string, SectionRow>> {
  if (isDatabaseConfigured()) {
    const rows = await query<{
      id: string;
      draft: Record<string, unknown> | null;
      published: Record<string, unknown> | null;
      updated_at: Date | null;
      published_at: Date | null;
    }>('select id, draft, published, updated_at, published_at from ff_sections');
    return Object.fromEntries(
      rows.map((r) => [
        r.id,
        {
          id: r.id,
          draft: r.draft,
          published: r.published,
          updatedAt: r.updated_at?.toISOString() ?? null,
          publishedAt: r.published_at?.toISOString() ?? null
        }
      ])
    );
  }
  return readJSON<Record<string, SectionRow>>(FILE_KEY, {});
}

/** Egy kérésen belül csak egyszer olvassuk be (React cache). */
const loadRows = cache(async (): Promise<Record<string, SectionRow>> => {
  try {
    return await readAllRows();
  } catch (e) {
    // ha az adatbázis épp nem érhető el, az oldal az eredeti szövegekkel jelenik meg
    console.error('[weboldal-szekciók] betöltési hiba:', e);
    return {};
  }
});

/** Előnézeti mód: az admin szerkesztő iframe-je ?elonezet=1 paraméterrel kéri az oldalt, és be van lépve adminként. */
export const isPreview = cache(async (): Promise<boolean> => {
  try {
    if ((await headers()).get(PREVIEW_HEADER) !== '1') return false;
    return await isAdminLoggedIn();
  } catch {
    return false;
  }
});

/** A szekció aktuális tartalma (előnézetben a piszkozattal). */
export async function getSection<S extends SectionDef>(def: S): Promise<SectionValues<S>> {
  const [rows, preview] = await Promise.all([loadRows(), isPreview()]);
  const row = rows[def.id];
  const overrides = preview && row?.draft ? row.draft : row?.published;
  return mergeValues(def, overrides);
}

export async function getSections<T extends Record<string, SectionDef>>(defs: T): Promise<{ [K in keyof T]: SectionValues<T[K]> }> {
  const entries = await Promise.all(Object.entries(defs).map(async ([k, d]) => [k, await getSection(d)] as const));
  return Object.fromEntries(entries) as { [K in keyof T]: SectionValues<T[K]> };
}

/* ------------------------------------------------------------------ */
/* Admin műveletek                                                     */
/* ------------------------------------------------------------------ */

export async function listSectionRows(): Promise<Record<string, SectionRow>> {
  return readAllRows();
}

export async function saveDraftRow(id: string, draft: Record<string, unknown>) {
  const now = new Date().toISOString();
  if (isDatabaseConfigured()) {
    await query(
      `insert into ff_sections (id, draft, updated_at) values ($1, $2::jsonb, $3)
       on conflict (id) do update set draft = excluded.draft, updated_at = excluded.updated_at`,
      [id, JSON.stringify(draft), now]
    );
    return;
  }
  const all = await readAllRows();
  all[id] = { id, published: all[id]?.published ?? null, publishedAt: all[id]?.publishedAt ?? null, draft, updatedAt: now };
  await writeJSON(FILE_KEY, all);
}

/** A piszkozat lesz a publikált tartalom. */
export async function publishRow(id: string, draft: Record<string, unknown>) {
  const now = new Date().toISOString();
  if (isDatabaseConfigured()) {
    await query(
      `insert into ff_sections (id, draft, published, updated_at, published_at) values ($1, null, $2::jsonb, $3, $3)
       on conflict (id) do update set draft = null, published = excluded.published, updated_at = excluded.updated_at, published_at = excluded.published_at`,
      [id, JSON.stringify(draft), now]
    );
    return;
  }
  const all = await readAllRows();
  all[id] = { id, draft: null, published: draft, updatedAt: now, publishedAt: now };
  await writeJSON(FILE_KEY, all);
}

export async function discardDraftRow(id: string) {
  if (isDatabaseConfigured()) {
    await query('update ff_sections set draft = null where id = $1', [id]);
    return;
  }
  const all = await readAllRows();
  if (all[id]) {
    all[id].draft = null;
    await writeJSON(FILE_KEY, all);
  }
}
