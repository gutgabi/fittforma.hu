'use server';

import { revalidatePath } from 'next/cache';
import { isAdminLoggedIn } from '@/lib/adminAuth';
import {
  addMonths,
  createMember,
  deleteMember,
  getMember,
  hashPassword,
  setAccessMany,
  todayHu,
  updateMember
} from '@/lib/members';

export type AdminResult = { ok?: string; error?: string };

async function guard(): Promise<AdminResult | null> {
  return (await isAdminLoggedIn()) ? null : { error: 'Lejárt az admin belépés. Frissítsd az oldalt, és lépj be újra.' };
}

const done = (ok: string): AdminResult => {
  revalidatePath('/admin');
  return { ok };
};

const fail = (e: unknown): AdminResult => {
  console.error('[admin]', e);
  return { error: e instanceof Error && e.message.startsWith('Ezzel az e-mail') ? e.message : 'A művelet nem sikerült. Próbáld újra.' };
};

const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);
const huDate = (d: string) => `${d.replaceAll('-', '. ')}.`;
const isId = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

/**
 * Videótár-hozzáférés megadása vagy visszavonása egy felhasználónak.
 * until: a hozzáférés utolsó napja (ÉÉÉÉ-HH-NN), vagy üres = nincs lejárat.
 */
export async function setAccess(id: string, access: boolean, until = ''): Promise<AdminResult> {
  const denied = await guard();
  if (denied) return denied;
  if (!isId(id)) return { error: 'Ismeretlen felhasználó.' };
  if (until && !isDate(until)) return { error: 'Érvénytelen dátum.' };
  if (access && until && until < todayHu()) return { error: 'A lejárat nem lehet a múltban.' };
  try {
    const m = await updateMember(id, {
      videoAccess: access,
      accessUntil: access && until ? until : null,
      accessChangedAt: new Date().toISOString()
    });
    if (!m) return { error: 'A felhasználó nem található.' };
    if (!access) return done(`${m.name}: a Videótár-hozzáférés visszavonva.`);
    return done(`${m.name}: hozzáfér a Videótárhoz${until ? ` ${huDate(until)}-ig` : ' (lejárat nélkül)'}.`);
  } catch (e) {
    return fail(e);
  }
}

/** Hozzáférés meghosszabbítása n hónappal: ha még érvényes, a lejárattól, különben a mai naptól. */
export async function extendAccess(id: string, months: number): Promise<AdminResult> {
  const denied = await guard();
  if (denied) return denied;
  if (!isId(id) || !Number.isInteger(months) || months < 1 || months > 36) return { error: 'Érvénytelen kérés.' };
  const m = await getMember(id).catch(() => null);
  if (!m) return { error: 'A felhasználó nem található.' };
  const today = todayHu();
  const base = m.videoAccess && m.accessUntil && m.accessUntil >= today ? m.accessUntil : today;
  return setAccess(id, true, addMonths(base, months));
}

/** Több kijelölt felhasználó egyszerre. */
export async function setAccessBulk(ids: string[], access: boolean, until = ''): Promise<AdminResult> {
  const denied = await guard();
  if (denied) return denied;
  const clean = ids.filter(isId);
  if (clean.length === 0) return { error: 'Nincs kijelölt felhasználó.' };
  if (until && !isDate(until)) return { error: 'Érvénytelen dátum.' };
  try {
    const n = await setAccessMany(clean, access, until || null);
    return done(access ? `${n} felhasználó hozzáférést kapott a Videótárhoz.` : `${n} felhasználótól visszavontad a hozzáférést.`);
  } catch (e) {
    return fail(e);
  }
}

export async function setBlocked(id: string, blocked: boolean): Promise<AdminResult> {
  const denied = await guard();
  if (denied) return denied;
  if (!isId(id)) return { error: 'Ismeretlen felhasználó.' };
  try {
    const m = await updateMember(id, { blocked });
    if (!m) return { error: 'A felhasználó nem található.' };
    return done(blocked ? `${m.name} fiókja letiltva, nem tud belépni.` : `${m.name} fiókja újra engedélyezve.`);
  } catch (e) {
    return fail(e);
  }
}

export async function saveMemberDetails(id: string, data: { name: string; email: string; phone: string; note: string }): Promise<AdminResult> {
  const denied = await guard();
  if (denied) return denied;
  if (!isId(id)) return { error: 'Ismeretlen felhasználó.' };
  if (!data.name.trim()) return { error: 'A név nem lehet üres.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) return { error: 'Érvénytelen e-mail cím.' };
  try {
    const m = await updateMember(id, {
      name: data.name.trim(),
      email: data.email,
      phone: data.phone.trim() || undefined,
      note: data.note.trim() || undefined
    });
    if (!m) return { error: 'A felhasználó nem található.' };
    return done('Az adatok mentve.');
  } catch (e) {
    return fail(e);
  }
}

export async function setMemberPassword(id: string, password: string): Promise<AdminResult> {
  const denied = await guard();
  if (denied) return denied;
  if (!isId(id)) return { error: 'Ismeretlen felhasználó.' };
  if (password.length < 8) return { error: 'A jelszó legalább 8 karakter legyen.' };
  try {
    const m = await updateMember(id, { passwordHash: hashPassword(password) });
    if (!m) return { error: 'A felhasználó nem található.' };
    return done(`${m.name} új jelszava beállítva.`);
  } catch (e) {
    return fail(e);
  }
}

export async function removeMember(id: string): Promise<AdminResult> {
  const denied = await guard();
  if (denied) return denied;
  if (!isId(id)) return { error: 'Ismeretlen felhasználó.' };
  try {
    const m = await getMember(id);
    await deleteMember(id);
    return done(`${m?.name || 'A felhasználó'} fiókja törölve.`);
  } catch (e) {
    return fail(e);
  }
}

export async function addMember(data: { name: string; email: string; phone: string; password: string; access: boolean; until: string }): Promise<AdminResult> {
  const denied = await guard();
  if (denied) return denied;
  if (!data.name.trim()) return { error: 'Add meg a nevet.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) return { error: 'Érvénytelen e-mail cím.' };
  if (data.password.length < 8) return { error: 'A jelszó legalább 8 karakter legyen.' };
  if (data.until && !isDate(data.until)) return { error: 'Érvénytelen lejárati dátum.' };
  try {
    const m = await createMember({
      name: data.name,
      email: data.email,
      phone: data.phone,
      password: data.password,
      videoAccess: data.access,
      accessUntil: data.until || null
    });
    return done(`${m.name} felvéve${m.videoAccess ? ', Videótár-hozzáféréssel' : ''}.`);
  } catch (e) {
    return fail(e);
  }
}
