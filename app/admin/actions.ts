"use server";

import { refresh, updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { defaults } from "../content";
import { addAttempt, endSession, hasLogin, isLogin, requireAdmin, startSession, tooManyAttempts } from "../lib/auth";
import { deleteSetting, isId, readContent, resetContent, saveContent, saveSetting, type Post } from "../lib/data";
import { hasDatabase, query } from "../lib/db";
import { CONNECTION, inspectUrl, listProperties, parseKeyFile, readConnection, submitSitemap, type Inspection } from "../lib/google";
import { runSpeedTest } from "../lib/pagespeed";
import { checkTogether, clean, findSection, isImage } from "../lib/schema";

type Result<T = object> = { errors: string[] } | ({ errors?: undefined } & T);

// Every action below can be called by anyone who knows its address, so each
// one checks the session itself.

export async function login(_: string, data: FormData): Promise<string> {
  if (!hasLogin() || !hasDatabase) return "The admin panel is not set up yet.";
  const visitor = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (await tooManyAttempts(visitor)) return "Too many wrong tries. Please wait 15 minutes.";

  // Counted before the check, so many tries at the same moment cannot slip through.
  await addAttempt(visitor);
  const [email, password] = [data.get("email"), data.get("password")];
  // One message for both, so a wrong guess does not reveal which part was right.
  if (typeof email !== "string" || typeof password !== "string" || !isLogin(email, password)) return "That email or password is not right.";

  await query("delete from login_attempts where visitor = $1", [visitor]);
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

export async function saveSection(key: string, input: unknown): Promise<Result<{ value: Record<string, unknown> }>> {
  await requireAdmin();
  const section = findSection(key);
  if (!section) return { errors: ["This page does not exist."] };
  const errors: string[] = [];
  const value = clean(section.fields, input, (await readContent())[section.key], errors);
  if (!errors.length) checkTogether(section.key, value, errors);
  if (errors.length) return { errors };
  await saveContent(section.key, value);
  updateTag("content");
  return { value };
}

export async function resetSection(key: string): Promise<Result<{ value: Record<string, unknown> }>> {
  await requireAdmin();
  const section = findSection(key);
  if (!section) return { errors: ["This page does not exist."] };
  await resetContent(section.key);
  updateTag("content");
  return { value: defaults[section.key] };
}

const toSlug = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");

export type PostInput = Omit<Post, "id" | "updated_at">;

export async function savePost(id: string | null, input: PostInput): Promise<Result<{ id: string; slug: string }>> {
  await requireAdmin();
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  const title = text(input.title);
  const slug = toSlug(text(input.slug) || title);
  const excerpt = text(input.excerpt);
  const cover = text(input.cover);
  const body = typeof input.body === "string" ? input.body.replaceAll("\r\n", "\n") : "";
  const day = text(input.published_on);
  const published = input.published === true;
  const seoTitle = text(input.seo_title);
  const seoDescription = text(input.seo_description).replace(/\s+/g, " ");
  const keyword = text(input.focus_keyword).replace(/\s+/g, " ");
  const canonical = text(input.canonical);
  const noindex = input.noindex === true;
  const socialImage = text(input.social_image);
  const coverAlt = text(input.cover_alt);
  const tags = [...new Set((Array.isArray(input.tags) ? input.tags : []).filter((tag) => typeof tag === "string").map((tag) => tag.trim().replace(/\s+/g, " ")).filter(Boolean))];

  const errors: string[] = [];
  if (!title) errors.push("The post needs a title.");
  else if (!slug) errors.push("Write the web address using English letters or numbers.");
  if (title.length > 160) errors.push("The title is too long (160 characters at most).");
  if (excerpt.length > 400) errors.push("The summary is too long (400 characters at most).");
  if (body.length > 200_000) errors.push("The post is too long.");
  if (published && !body.trim()) errors.push("Write something before publishing.");
  if (cover && !isImage(cover)) errors.push("Choose the cover from your pictures.");
  if (socialImage && !isImage(socialImage)) errors.push("Choose the social picture from your pictures.");
  if (seoTitle.length > 120) errors.push("The SEO title is too long (120 characters at most).");
  if (seoDescription.length > 320) errors.push("The meta description is too long (320 characters at most).");
  if (keyword.length > 80) errors.push("The focus keyword is too long (80 characters at most).");
  if (coverAlt.length > 200) errors.push("The cover description is too long (200 characters at most).");
  if (canonical && (!/^https?:\/\/[^\s]+$/i.test(canonical) || canonical.length > 300)) errors.push("The canonical address must be a full address starting with https://.");
  if (tags.length > 10 || tags.some((tag) => tag.length > 30)) errors.push("Use up to 10 tags of 30 characters or fewer.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(day))) errors.push("Choose a date.");
  if (id && !isId(id)) errors.push("This post does not exist.");
  if (errors.length) return { errors };

  const [taken] = await query<{ id: string }>("select id from posts where slug = $1", [slug]);
  if (taken && taken.id !== id) return { errors: [`Another post already uses the address /blog/${slug}.`] };

  const values = [slug, title, excerpt, cover, body, published, day, seoTitle, seoDescription, keyword, canonical, noindex, socialImage, coverAlt, JSON.stringify(tags)];
  const columns = "slug, title, excerpt, cover, body, published, published_on, seo_title, seo_description, focus_keyword, canonical, noindex, social_image, cover_alt, tags";
  const [row] = id
    ? await query<{ id: string }>(
        `update posts set (${columns}, updated_at) = ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15::text::jsonb, now())
         where id = $16 returning id`,
        [...values, id],
      )
    : await query<{ id: string }>(
        `insert into posts (${columns}) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15::text::jsonb) returning id`,
        values,
      );
  if (!row) return { errors: ["This post was deleted."] };
  updateTag("posts");
  return { id: row.id, slug };
}

export async function deletePost(id: string) {
  await requireAdmin();
  if (isId(id)) await query("delete from posts where id = $1", [id]);
  updateTag("posts");
  redirect("/admin/posts");
}

export async function markMessage(id: string, isRead: boolean) {
  await requireAdmin();
  if (isId(id)) await query("update messages set is_read = $2 where id = $1", [id, isRead === true]);
  updateTag("messages");
}

export async function deleteMessage(id: string) {
  await requireAdmin();
  if (isId(id)) await query("delete from messages where id = $1", [id]);
  updateTag("messages");
}

/** Deletes a picture, unless the site still shows it. */
export async function deleteMedia(id: string): Promise<Result> {
  await requireAdmin();
  if (!isId(id)) return {};
  const places = [
    ...(await query<{ name: string }>("select key as name from content where strpos(value::text, $1) > 0", [id])).map(
      ({ name }) => findSection(name)?.label ?? name,
    ),
    ...(await query<{ name: string }>("select title as name from posts where cover like '%' || $1 || '%' or strpos(body, $1) > 0", [id])).map(
      ({ name }) => `the post “${name}”`,
    ),
  ];
  if (places.length) return { errors: [`This picture is still used in ${places.join(", ")}. Take it out there first.`] };
  await query("delete from media where id = $1", [id]);
  updateTag("media");
  return {};
}

/** Tests one page of the live site with PageSpeed Insights, on phones and computers. */
export async function runSpeed(path: string): Promise<Result> {
  await requireAdmin();
  if (!/^\/(blog(\/[a-z0-9-]{1,80})?)?$/.test(path)) return { errors: ["Choose a page of your site."] };
  const { seo } = await readContent();
  try {
    await runSpeedTest(seo.siteUrl + path);
  } catch (error) {
    return { errors: [(error as Error).message] };
  }
  refresh();
  return {};
}

export async function connectSearchConsole(_: string, data: FormData): Promise<string> {
  await requireAdmin();
  const property = String(data.get("property") ?? "").trim();
  const key = parseKeyFile(String(data.get("key") ?? ""));
  if (typeof key === "string") return key;
  if (!/^(sc-domain:[a-z0-9.-]+|https?:\/\/\S+\/)$/i.test(property))
    return "Write the property as it appears in Search Console: sc-domain:zaids.dev for a domain property, or https://zaids.dev/ with the / at the end.";
  let found;
  try {
    found = (await listProperties(key)).find(({ siteUrl }) => siteUrl.toLowerCase() === property.toLowerCase());
  } catch (error) {
    return (error as Error).message;
  }
  if (!found) return `The key works, but ${key.email} cannot see ${property} yet. In Search Console, open Settings, then Users and permissions, and add that email as a Full user. Then try again.`;
  if (found.permissionLevel === "siteUnverifiedUser") return "Search Console says this property is not verified yet. Verify it first, then connect.";
  await saveSetting(CONNECTION, { property: found.siteUrl, ...key, connectedAt: new Date().toISOString() });
  updateTag("search-console");
  redirect("/admin/search");
}

export async function disconnectSearchConsole() {
  await requireAdmin();
  await deleteSetting(CONNECTION);
  updateTag("search-console");
  redirect("/admin/search");
}

export async function refreshSearch() {
  await requireAdmin();
  updateTag("search-console");
}

export async function sendSitemap(): Promise<Result<{ done: string }>> {
  await requireAdmin();
  const connection = await readConnection();
  if (!connection) return { errors: ["Connect Search Console first."] };
  const url = `${(await readContent()).seo.siteUrl}/sitemap.xml`;
  try {
    await submitSitemap(connection, url);
  } catch (error) {
    return { errors: [(error as Error).message] };
  }
  updateTag("search-console");
  return { done: `Sent ${url} to Google.` };
}

export async function inspect(path: string): Promise<Result<{ result: Inspection }>> {
  await requireAdmin();
  const connection = await readConnection();
  if (!connection) return { errors: ["Connect Search Console first."] };
  const { seo } = await readContent();
  const url = /^https?:\/\//.test(path) ? path : seo.siteUrl + (path.startsWith("/") ? path : `/${path}`);
  if ((url !== seo.siteUrl && !url.startsWith(`${seo.siteUrl}/`)) || url.length > 500) return { errors: [`Check addresses of your own site, starting with ${seo.siteUrl}.`] };
  try {
    return { result: await inspectUrl(connection, url) };
  } catch (error) {
    return { errors: [(error as Error).message] };
  }
}
