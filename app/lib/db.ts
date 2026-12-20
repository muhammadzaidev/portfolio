import "server-only";

/**
 * One small wrapper over Postgres. With DATABASE_URL it uses that database;
 * while developing without one it uses a local database in the .data folder.
 */
type Row = Record<string, unknown>;
type Db = { query: <T = Row>(text: string, values?: unknown[]) => Promise<T[]>; exec: (text: string) => Promise<unknown> };

/** Raise this whenever `tables` changes, so a running server updates its database too. */
const SCHEMA = 2;

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;

/** False on a server that has no database yet: the site then shows the text in content.ts. */
export const hasDatabase = Boolean(url) || process.env.NODE_ENV === "development";

const tables = `
  begin;
  select pg_advisory_xact_lock(727401);
  create table if not exists content (
    key text primary key,
    value jsonb not null,
    updated_at timestamptz not null default now()
  );
  create table if not exists posts (
    id uuid primary key default gen_random_uuid(),
    slug text not null unique,
    title text not null,
    excerpt text not null default '',
    cover text not null default '',
    body text not null default '',
    published boolean not null default false,
    published_on text not null,
    updated_at timestamptz not null default now()
  );
  create table if not exists messages (
    id uuid primary key default gen_random_uuid(),
    answers jsonb not null,
    is_read boolean not null default false,
    emailed boolean not null default false,
    created_at timestamptz not null default now()
  );
  create table if not exists media (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    width int not null,
    height int not null,
    bytes bytea not null,
    created_at timestamptz not null default now()
  );
  alter table posts add column if not exists seo_title text not null default '';
  alter table posts add column if not exists seo_description text not null default '';
  alter table posts add column if not exists focus_keyword text not null default '';
  alter table posts add column if not exists canonical text not null default '';
  alter table posts add column if not exists noindex boolean not null default false;
  alter table posts add column if not exists social_image text not null default '';
  alter table posts add column if not exists cover_alt text not null default '';
  alter table posts add column if not exists tags jsonb not null default '[]';
  create table if not exists settings (
    key text primary key,
    value jsonb not null,
    updated_at timestamptz not null default now()
  );
  create table if not exists speed_runs (
    id uuid primary key default gen_random_uuid(),
    url text not null,
    strategy text not null,
    result jsonb not null,
    created_at timestamptz not null default now()
  );
  create table if not exists login_attempts (
    visitor text not null,
    at timestamptz not null default now()
  );
  commit;
`;

async function connect(): Promise<Db> {
  if (url) {
    const { Pool } = await import("pg");
    const pool = new Pool({ connectionString: url, max: 3, idleTimeoutMillis: 5000, connectionTimeoutMillis: 10_000 });
    // An idle connection that drops must not take the whole server down.
    pool.on("error", (error) => console.error("Database connection lost:", error.message));
    return { query: async <T,>(text: string, values?: unknown[]) => (await pool.query(text, values)).rows as T[], exec: (text: string) => pool.query(text) };
  }
  if (process.env.NODE_ENV === "development") {
    const { PGlite } = await import("@electric-sql/pglite");
    const { mkdir } = await import("node:fs/promises");
    await mkdir(".data", { recursive: true });
    const local = await PGlite.create(".data/db");
    return { query: async <T,>(text: string, values?: unknown[]) => (await local.query<T>(text, values)).rows, exec: (text: string) => local.exec(text) };
  }
  throw new Error("No database. Set DATABASE_URL.");
}

// Kept on globalThis so that hot reloading does not open a second connection.
// The tables are created or updated once per server, and again after `SCHEMA` changes.
const store = globalThis as unknown as { portfolioDb?: Promise<Db>; portfolioSchema?: { version: number; done: Promise<unknown> } };

export async function query<T = Row>(text: string, values?: unknown[]): Promise<T[]> {
  store.portfolioDb ??= connect().catch((error) => {
    store.portfolioDb = undefined; // try again next time
    throw error;
  });
  const db = await store.portfolioDb;
  if (store.portfolioSchema?.version !== SCHEMA) {
    const done = db.exec(tables).catch((error) => {
      store.portfolioSchema = undefined;
      throw error;
    });
    store.portfolioSchema = { version: SCHEMA, done };
  }
  await store.portfolioSchema!.done;
  return db.query<T>(text, values);
}
