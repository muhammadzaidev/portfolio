import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { defaults, type Content, type SectionKey } from "../content";
import { hasDatabase, query } from "./db";
import { clean, sections } from "./schema";

// Saving in the admin panel refreshes pages at once. The five minutes are a safety net.
const life = { stale: 300, revalidate: 300, expire: 604_800 };

/** Everything on the site: what was saved in /admin, over the text in content.ts. */
export async function getContent(): Promise<Content> {
  "use cache";
  cacheTag("content");
  cacheLife(life);
  return readContent();
}

/** The same, straight from the database, for the admin panel. */
export async function readContent(): Promise<Content> {
  if (!hasDatabase) return defaults;
  const rows = await query<{ key: string; value: unknown }>("select key, value from content");
  const saved = new Map(rows.map(({ key, value }) => [key, value]));
  return Object.fromEntries(
    sections.map(({ key, fields }) => [key, saved.has(key) ? clean(fields, saved.get(key), defaults[key], []) : defaults[key]]),
  ) as Content;
}

export async function saveContent(key: SectionKey, value: unknown) {
  await query(
    `insert into content (key, value) values ($1, $2::text::jsonb)
     on conflict (key) do update set value = excluded.value, updated_at = now()`,
    [key, JSON.stringify(value)],
  );
}

export const resetContent = (key: SectionKey) => query("delete from content where key = $1", [key]);

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  cover: string;
  body: string;
  published: boolean;
  published_on: string; // YYYY-MM-DD
  updated_at: string;
  seo_title: string;
  seo_description: string;
  focus_keyword: string;
  canonical: string;
  noindex: boolean;
  social_image: string;
  cover_alt: string;
  tags: string[];
};

const postColumns = `id, slug, title, excerpt, cover, body, published, published_on,
  to_char(updated_at at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as updated_at,
  seo_title, seo_description, focus_keyword, canonical, noindex, social_image, cover_alt, tags`;

/** Published posts, newest first. */
export async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheTag("posts");
  cacheLife(life);
  if (!hasDatabase) return [];
  return query<Post>(`select ${postColumns} from posts where published order by published_on desc, updated_at desc`);
}

export const readPosts = () => query<Post>(`select ${postColumns} from posts order by published_on desc, updated_at desc`);

export async function readPost(id: string) {
  if (!isId(id)) return undefined;
  return (await query<Post>(`select ${postColumns} from posts where id = $1`, [id]))[0];
}

/** Settings that only the admin panel reads, such as the Search Console connection. Never sent to visitors. */
export async function readSetting<T>(key: string): Promise<T | undefined> {
  if (!hasDatabase) return undefined;
  return (await query<{ value: T }>("select value from settings where key = $1", [key]))[0]?.value;
}

export const saveSetting = (key: string, value: unknown) =>
  query(
    `insert into settings (key, value) values ($1, $2::text::jsonb)
     on conflict (key) do update set value = excluded.value, updated_at = now()`,
    [key, JSON.stringify(value)],
  );

export const deleteSetting = (key: string) => query("delete from settings where key = $1", [key]);

export type Answer = { label: string; value: string };
export type Message = { id: string; answers: Answer[]; is_read: boolean; emailed: boolean; created_at: string };

export const readMessages = () =>
  query<Message>(
    "select id, answers, is_read, emailed, to_char(created_at at time zone 'utc', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') as created_at from messages order by messages.created_at desc limit 500",
  );

export async function countUnread() {
  const [row] = await query<{ count: number }>("select count(*)::int as count from messages where not is_read");
  return row.count;
}

export type Media = { id: string; name: string; width: number; height: number; size: number };

export const readMedia = () =>
  query<Media>("select id, name, width, height, length(bytes)::int as size from media order by created_at desc limit 500");

export const isId = (value: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
