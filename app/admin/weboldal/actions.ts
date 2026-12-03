'use server';

import { revalidatePath } from 'next/cache';
import { isAdminLoggedIn } from '@/lib/adminAuth';
import { sanitizeOverrides } from '@/lib/cms/fields';
import { findSection, pageOf } from '@/lib/cms/schema';
import { discardDraftRow, listSectionRows, publishRow, saveDraftRow } from '@/lib/cms/store';

export type CmsResult = { ok?: string; error?: string; savedAt?: string; hasDraft?: boolean };

const denied: CmsResult = { error: 'Lejárt az admin belépés. Frissítsd az oldalt, és lépj be újra.' };
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? {}) === JSON.stringify(b ?? {});

function revalidateSite(sectionId: string) {
  const def = findSection(sectionId);
  const page = def && pageOf(def);
  // a közös részek (lábléc, elérhetőségek) minden oldalon megjelennek
  if (!page || page.group === 'kozos') revalidatePath('/', 'layout');
  else revalidatePath(page.path);
  revalidatePath('/admin/weboldal');
}

/** A szerkesztés közben automatikusan mentett piszkozat (csak az előnézetben látszik). */
export async function saveDraft(sectionId: string, values: unknown): Promise<CmsResult> {
  if (!(await isAdminLoggedIn())) return denied;
  const def = findSection(sectionId);
  if (!def) return { error: 'Ismeretlen szekció.' };
  try {
    const draft = sanitizeOverrides(def, values);
    const rows = await listSectionRows();
    const published = rows[sectionId]?.published ?? {};
    if (same(draft, published)) {
      // nincs eltérés a publikált változathoz képest: nincs szükség piszkozatra
      if (rows[sectionId]?.draft) await discardDraftRow(sectionId);
      return { savedAt: new Date().toISOString(), hasDraft: false };
    }
    await saveDraftRow(sectionId, draft);
    return { savedAt: new Date().toISOString(), hasDraft: true };
  } catch (e) {
    console.error('[weboldal] piszkozat mentése:', e);
    return { error: 'A piszkozatot nem sikerült menteni. Próbáld újra.' };
  }
}

/** A szekció jelenlegi állapotának publikálása: ettől kezdve a látogatók is ezt látják. */
export async function publishSection(sectionId: string, values: unknown): Promise<CmsResult> {
  if (!(await isAdminLoggedIn())) return denied;
  const def = findSection(sectionId);
  if (!def) return { error: 'Ismeretlen szekció.' };
  try {
    await publishRow(sectionId, sanitizeOverrides(def, values));
    revalidateSite(sectionId);
    return { ok: `„${def.title}” publikálva. A weboldalon már az új változat látszik.`, hasDraft: false };
  } catch (e) {
    console.error('[weboldal] publikálás:', e);
    return { error: 'A publikálás nem sikerült. Próbáld újra.' };
  }
}

/** A nem publikált módosítások eldobása (visszaáll a weboldalon látható változat). */
export async function discardDraft(sectionId: string): Promise<CmsResult> {
  if (!(await isAdminLoggedIn())) return denied;
  const def = findSection(sectionId);
  if (!def) return { error: 'Ismeretlen szekció.' };
  try {
    await discardDraftRow(sectionId);
    revalidatePath('/admin/weboldal');
    return { ok: 'A módosításokat elvetetted, a weboldalon látható változat maradt.', hasDraft: false };
  } catch (e) {
    console.error('[weboldal] piszkozat elvetése:', e);
    return { error: 'A művelet nem sikerült. Próbáld újra.' };
  }
}
