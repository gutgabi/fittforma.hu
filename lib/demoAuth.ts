import 'server-only';
import { createHash, createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { env } from '@/lib/config';

/**
 * A weboldalon regisztrált felhasználók belépése (Videótár).
 * A munkamenet aláírt, csak a szerver által olvasható (httpOnly) sütiben él, és a felhasználó azonosítóját tárolja.
 * Hogy a felhasználó mit láthat, azt minden kérésnél az adatbázisból nézzük meg (lib/videoAccess.ts),
 * így ha az admin elveszi a hozzáférést, az azonnal érvényes.
 */
export const DEMO_COOKIE = 'ff_fiok_belepes';
// A belépés legfeljebb 12 óráig érvényes, és a böngésző bezárásakor megszűnik (munkamenet-süti).
const MAX_AGE = 12 * 3600;

/**
 * Az aláíráshoz használt titok. Élesben állítsd be a SESSION_SECRET változót (egy hosszú, véletlen szöveg);
 * ha nincs megadva, a titkos kulcsokból (Bunny API-kulcs, admin jelszó) képezzük.
 */
export const sessionSecret = () =>
  process.env.SESSION_SECRET ||
  process.env.VIDEOTAR_SESSION_SECRET ||
  createHash('sha256')
    .update(`ff-session:${env.bunnyApiKey || 'helyi'}:${process.env.ADMIN_PASSWORD || ''}:${process.env.DATABASE_URL || ''}`)
    .digest('hex');

export function sign(value: string) {
  return createHmac('sha256', sessionSecret()).update(value).digest('hex');
}

export function safeEqual(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

/** Belépteti a felhasználót (azonosító alapján). */
export async function setDemoSession(subject: string) {
  const expires = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `${subject}.${expires}`;
  (await cookies()).set(DEMO_COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/'
  });
}

export async function clearDemoSession() {
  (await cookies()).delete(DEMO_COOKIE);
}

/** A belépett felhasználó azonosítója, vagy null, ha nincs érvényes belépés. */
export async function getSessionSubject(): Promise<string | null> {
  const raw = (await cookies()).get(DEMO_COOKIE)?.value;
  if (!raw) return null;
  const parts = raw.split('.');
  if (parts.length !== 3) return null;
  const [subject, exp, sig] = parts;
  if (!subject || !exp || !sig || Number(exp) * 1000 < Date.now()) return null;
  return safeEqual(sig, sign(`${subject}.${exp}`)) ? subject : null;
}

export async function isDemoLoggedIn(): Promise<boolean> {
  return (await getSessionSubject()) !== null;
}
