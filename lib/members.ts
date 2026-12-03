import 'server-only';
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'crypto';
import { readJSON, writeJSON } from '@/lib/dataStore';
import { isDatabaseConfigured, query } from '@/lib/db';

/**
 * A weboldalon regisztrált felhasználók.
 * Bárki regisztrálhat, de a teljes Videótárat csak az láthatja, akinek az admin felületen
 * hozzáférést adtak (video_access = igaz, és ha van lejárat, az még nem telt el).
 *
 * Tárolás: Railway Postgres (DATABASE_URL). Ha nincs adatbázis bekötve (helyi fejlesztés),
 * a .data mappába (vagy a DATA_DIR-be) írt JSON fájl a tároló.
 */
export interface Member {
  id: string;
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  createdAt: string;
  lastLoginAt?: string;
  /** az admin megadta-e a Videótár-hozzáférést */
  videoAccess: boolean;
  /** a hozzáférés utolsó érvényes napja (ÉÉÉÉ-HH-NN); üres = nincs lejárat */
  accessUntil: string | null;
  /** mikor állították utoljára a hozzáférést */
  accessChangedAt?: string;
  /** letiltott felhasználó be sem léphet */
  blocked: boolean;
  /** csak az admin látja */
  note?: string;
}

export type PublicMember = Omit<Member, 'passwordHash'>;

export interface VideotarSettings {
  /** az ingyenes csomag bemutató videói részenként (mozgas / motivacio / receptek → Bunny videó GUID) */
  previewIds: Record<string, string>;
}

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const test = scryptSync(password, salt, 64);
  const known = Buffer.from(hash, 'hex');
  return known.length === test.length && timingSafeEqual(known, test);
}

/** Mai nap budapesti idő szerint, ÉÉÉÉ-HH-NN formában. */
export function todayHu(): string {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Budapest' }).format(new Date());
}

/** Dátum + n hónap (ÉÉÉÉ-HH-NN). A hónap végén a hónap utolsó napjára igazít. */
export function addMonths(date: string, months: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const target = new Date(Date.UTC(y, m - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, lastDay));
  return target.toISOString().slice(0, 10);
}

/** Eléri-e most a teljes Videótárat. */
export function hasVideoAccess(m: Pick<Member, 'videoAccess' | 'accessUntil' | 'blocked'>): boolean {
  if (m.blocked || !m.videoAccess) return false;
  return !m.accessUntil || m.accessUntil >= todayHu();
}

export function toPublic(m: Member): PublicMember {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...rest } = m;
  return rest;
}

export const isStoragePersistent = () => isDatabaseConfigured() || Boolean(process.env.DATA_DIR);

/* ------------------------------------------------------------------ */
/* Postgres                                                            */
/* ------------------------------------------------------------------ */

const COLS = `id::text, name, email, phone, password_hash, created_at, last_login_at, video_access,
  to_char(access_until, 'YYYY-MM-DD') as access_until, access_changed_at, blocked, note`;

type Row = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  password_hash: string;
  created_at: Date;
  last_login_at: Date | null;
  video_access: boolean;
  access_until: string | null;
  access_changed_at: Date | null;
  blocked: boolean;
  note: string | null;
};

const fromRow = (r: Row): Member => ({
  id: r.id,
  name: r.name,
  email: r.email,
  phone: r.phone || undefined,
  passwordHash: r.password_hash,
  createdAt: r.created_at.toISOString(),
  lastLoginAt: r.last_login_at?.toISOString(),
  videoAccess: r.video_access,
  accessUntil: r.access_until,
  accessChangedAt: r.access_changed_at?.toISOString(),
  blocked: r.blocked,
  note: r.note || undefined
});

const dbColumn: Record<string, string> = {
  name: 'name',
  email: 'email',
  phone: 'phone',
  passwordHash: 'password_hash',
  lastLoginAt: 'last_login_at',
  videoAccess: 'video_access',
  accessUntil: 'access_until',
  accessChangedAt: 'access_changed_at',
  blocked: 'blocked',
  note: 'note'
};

const isUniqueViolation = (e: unknown) => (e as { code?: string })?.code === '23505';

/* ------------------------------------------------------------------ */
/* JSON fájl (helyi fejlesztés)                                         */
/* ------------------------------------------------------------------ */

const MEMBERS_KEY = 'felhasznalok';
const SETTINGS_KEY = 'videotar-beallitasok';

async function readFileMembers(): Promise<Member[]> {
  const list = await readJSON<Member[]>(MEMBERS_KEY, []);
  return Array.isArray(list) ? list : [];
}

/* ------------------------------------------------------------------ */
/* Közös műveletek                                                     */
/* ------------------------------------------------------------------ */

export async function listMembers(): Promise<Member[]> {
  if (isDatabaseConfigured()) {
    return (await query<Row>(`select ${COLS} from ff_members order by created_at desc`)).map(fromRow);
  }
  return (await readFileMembers()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getMember(id: string): Promise<Member | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  if (isDatabaseConfigured()) {
    const rows = await query<Row>(`select ${COLS} from ff_members where id = $1`, [id]);
    return rows[0] ? fromRow(rows[0]) : null;
  }
  return (await readFileMembers()).find((m) => m.id === id) || null;
}

export async function findMemberByEmail(email: string): Promise<Member | null> {
  const e = normalizeEmail(email);
  if (isDatabaseConfigured()) {
    const rows = await query<Row>(`select ${COLS} from ff_members where email = $1`, [e]);
    return rows[0] ? fromRow(rows[0]) : null;
  }
  return (await readFileMembers()).find((m) => m.email === e) || null;
}

export async function createMember(input: {
  name: string;
  email: string;
  phone?: string;
  password: string;
  videoAccess?: boolean;
  accessUntil?: string | null;
  note?: string;
}): Promise<Member> {
  const member: Member = {
    id: randomUUID(),
    name: input.name.trim(),
    email: normalizeEmail(input.email),
    phone: input.phone?.trim() || undefined,
    passwordHash: hashPassword(input.password),
    createdAt: new Date().toISOString(),
    videoAccess: Boolean(input.videoAccess),
    accessUntil: input.videoAccess ? input.accessUntil || null : null,
    accessChangedAt: input.videoAccess ? new Date().toISOString() : undefined,
    blocked: false,
    note: input.note?.trim() || undefined
  };
  const duplicate = new Error('Ezzel az e-mail címmel már van fiók.');

  if (isDatabaseConfigured()) {
    try {
      await query(
        `insert into ff_members (id, name, email, phone, password_hash, created_at, video_access, access_until, access_changed_at, blocked, note)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, false, $10)`,
        [
          member.id,
          member.name,
          member.email,
          member.phone || null,
          member.passwordHash,
          member.createdAt,
          member.videoAccess,
          member.accessUntil,
          member.accessChangedAt || null,
          member.note || null
        ]
      );
    } catch (e) {
      if (isUniqueViolation(e)) throw duplicate;
      throw e;
    }
    return member;
  }

  const list = await readFileMembers();
  if (list.some((m) => m.email === member.email)) throw duplicate;
  list.push(member);
  await writeJSON(MEMBERS_KEY, list);
  return member;
}

export type MemberPatch = Partial<Omit<Member, 'id' | 'createdAt'>>;

export async function updateMember(id: string, patch: MemberPatch): Promise<Member | null> {
  if (patch.email) patch.email = normalizeEmail(patch.email);
  const duplicate = new Error('Ezzel az e-mail címmel már van másik fiók.');

  if (isDatabaseConfigured()) {
    const sets: string[] = [];
    const values: unknown[] = [];
    for (const [key, value] of Object.entries(patch)) {
      const col = dbColumn[key];
      if (!col) continue;
      values.push(value === undefined || value === '' ? null : value);
      sets.push(`${col} = $${values.length}`);
    }
    if (sets.length === 0) return getMember(id);
    values.push(id);
    try {
      const rows = await query<Row>(`update ff_members set ${sets.join(', ')} where id = $${values.length} returning ${COLS}`, values);
      return rows[0] ? fromRow(rows[0]) : null;
    } catch (e) {
      if (isUniqueViolation(e)) throw duplicate;
      throw e;
    }
  }

  const list = await readFileMembers();
  const i = list.findIndex((m) => m.id === id);
  if (i < 0) return null;
  if (patch.email && list.some((m) => m.email === patch.email && m.id !== id)) throw duplicate;
  list[i] = { ...list[i], ...patch };
  await writeJSON(MEMBERS_KEY, list);
  return list[i];
}

/** Hozzáférés megadása / visszavonása több felhasználónál egyszerre. */
export async function setAccessMany(ids: string[], videoAccess: boolean, accessUntil: string | null): Promise<number> {
  const now = new Date().toISOString();
  const until = videoAccess ? accessUntil : null;
  if (isDatabaseConfigured()) {
    const rows = await query(
      `update ff_members set video_access = $1, access_until = $2, access_changed_at = $3 where id = any($4::uuid[]) returning id`,
      [videoAccess, until, now, ids]
    );
    return rows.length;
  }
  const list = await readFileMembers();
  let n = 0;
  for (const m of list) {
    if (ids.includes(m.id)) {
      m.videoAccess = videoAccess;
      m.accessUntil = until;
      m.accessChangedAt = now;
      n++;
    }
  }
  await writeJSON(MEMBERS_KEY, list);
  return n;
}

export async function deleteMember(id: string): Promise<void> {
  if (isDatabaseConfigured()) {
    await query('delete from ff_members where id = $1', [id]);
    return;
  }
  const list = await readFileMembers();
  await writeJSON(
    MEMBERS_KEY,
    list.filter((m) => m.id !== id)
  );
}

export async function getVideotarSettings(): Promise<VideotarSettings> {
  let s: Partial<VideotarSettings> = {};
  if (isDatabaseConfigured()) {
    const rows = await query<{ value: Partial<VideotarSettings> }>('select value from ff_settings where key = $1', [SETTINGS_KEY]);
    s = rows[0]?.value || {};
  } else {
    s = await readJSON<Partial<VideotarSettings>>(SETTINGS_KEY, {});
  }
  return { previewIds: s.previewIds || {} };
}

export async function saveVideotarSettings(s: VideotarSettings) {
  if (isDatabaseConfigured()) {
    await query(
      `insert into ff_settings (key, value) values ($1, $2::jsonb)
       on conflict (key) do update set value = excluded.value`,
      [SETTINGS_KEY, JSON.stringify(s)]
    );
    return;
  }
  await writeJSON(SETTINGS_KEY, s);
}
