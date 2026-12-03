import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { safeEqual, sign } from '@/lib/demoAuth';

/**
 * Az admin felület (regisztrált felhasználók és Videótár-hozzáférések) saját belépése.
 * A felhasználónév és a jelszó a Railway környezeti változóiból jön: ADMIN_USER (alapértelmezés: gabi) és ADMIN_PASSWORD.
 * Élesben ADMIN_PASSWORD nélkül az admin belépés le van tiltva; helyi fejlesztéskor a jelszó „admin”.
 */
const ADMIN_COOKIE = 'ff_admin_belepes';
const MAX_AGE = 8 * 3600;

const adminUser = () => (process.env.ADMIN_USER || 'gabi').trim().toLowerCase();
const adminPassword = () => process.env.ADMIN_PASSWORD || (process.env.NODE_ENV === 'production' ? '' : 'admin');

export const isAdminLoginConfigured = () => adminPassword().length > 0;

export function checkAdminCredentials(user: string, password: string) {
  const pw = adminPassword();
  if (!pw) return false;
  const okUser = safeEqual(user.trim().toLowerCase(), adminUser());
  const okPass = safeEqual(password, pw);
  return okUser && okPass;
}

export async function setAdminSession() {
  const expires = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `admin.${expires}`;
  (await cookies()).set(ADMIN_COOKIE, `${payload}.${sign(`ff-admin:${payload}`)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE
  });
}

export async function clearAdminSession() {
  (await cookies()).delete(ADMIN_COOKIE);
}

export async function isAdminLoggedIn(): Promise<boolean> {
  if (!isAdminLoginConfigured()) return false;
  const raw = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!raw) return false;
  const parts = raw.split('.');
  if (parts.length !== 3) return false;
  const [who, exp, sig] = parts;
  if (who !== 'admin' || Number(exp) * 1000 < Date.now()) return false;
  return safeEqual(sig, sign(`ff-admin:${who}.${exp}`));
}

export async function requireAdminSession() {
  if (!(await isAdminLoggedIn())) redirect('/admin-belepes');
}
