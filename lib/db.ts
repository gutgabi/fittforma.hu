import 'server-only';
import { Pool } from 'pg';

/**
 * PostgreSQL kapcsolat (Railway Postgres). A DATABASE_URL környezeti változóból jön:
 * Railway-en a Postgres szolgáltatás hozzáadása után a weboldal szolgáltatásnál
 * állítsd be: DATABASE_URL = ${{Postgres.DATABASE_URL}}
 *
 * A táblákat a program az első használatkor magától létrehozza, külön migrációt nem kell futtatni.
 */
export const isDatabaseConfigured = () => Boolean(process.env.DATABASE_URL);

const globalForDb = globalThis as unknown as { ffPool?: Pool; ffSchema?: Promise<void> };

function useSsl(url: string) {
  // A Railway belső hálózata (…railway.internal) nem használ SSL-t; a nyilvános proxy-n és más szolgáltatóknál igen.
  if (process.env.DATABASE_SSL === 'false') return false;
  if (process.env.DATABASE_SSL === 'true') return { rejectUnauthorized: false };
  if (/sslmode=require/.test(url)) return { rejectUnauthorized: false };
  return /\.railway\.internal|localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false };
}

function getPool(): Pool {
  if (!globalForDb.ffPool) {
    const url = process.env.DATABASE_URL as string;
    globalForDb.ffPool = new Pool({ connectionString: url, ssl: useSsl(url), max: 5 });
  }
  return globalForDb.ffPool;
}

const SCHEMA = `
create table if not exists ff_members (
  id uuid primary key,
  name text not null,
  email text not null unique,
  phone text,
  password_hash text not null,
  created_at timestamptz not null default now(),
  last_login_at timestamptz,
  video_access boolean not null default false,
  access_until date,
  access_changed_at timestamptz,
  blocked boolean not null default false,
  note text
);
create index if not exists ff_members_created_idx on ff_members (created_at desc);
create table if not exists ff_settings (
  key text primary key,
  value jsonb not null
);
create table if not exists ff_sections (
  id text primary key,
  draft jsonb,
  published jsonb,
  updated_at timestamptz,
  published_at timestamptz
);
create table if not exists ff_messages (
  id uuid primary key,
  name text not null,
  email text not null,
  phone text,
  topic text,
  message text not null,
  created_at timestamptz not null default now()
);
create table if not exists ff_media (
  id uuid primary key,
  name text not null,
  mime text not null,
  size integer not null,
  width integer,
  height integer,
  data bytea not null,
  created_at timestamptz not null default now()
);
`;

async function ensureSchema() {
  if (!globalForDb.ffSchema) {
    globalForDb.ffSchema = getPool()
      .query(SCHEMA)
      .then(() => undefined)
      .catch((err) => {
        globalForDb.ffSchema = undefined;
        throw err;
      });
  }
  return globalForDb.ffSchema;
}

export async function query<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  await ensureSchema();
  const res = await getPool().query(text, params);
  return res.rows as T[];
}
