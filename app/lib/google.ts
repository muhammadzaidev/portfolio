import "server-only";
import { createSign } from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import { readSetting } from "./data";

/**
 * Google Search Console, read through a service account: a robot Google
 * account whose email the owner adds as a user of the property.
 */

type SearchConnection = { property: string; email: string; privateKey: string; connectedAt: string };
export const CONNECTION = "search_console";

const API = "https://searchconsole.googleapis.com";
const SCOPE = "https://www.googleapis.com/auth/webmasters";

const base64url = (data: string | Buffer) => Buffer.from(data).toString("base64url");

/** Reads the key file Google gives for a service account. */
export function parseKeyFile(text: string): { email: string; privateKey: string } | string {
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    return "That is not the key file. Paste everything in the .json file Google gave you.";
  }
  const { client_email: email, private_key: privateKey, type } = (file ?? {}) as Record<string, unknown>;
  if (type !== "service_account" || typeof email !== "string" || typeof privateKey !== "string" || !privateKey.includes("PRIVATE KEY"))
    return "That file is not a service account key. In Google Cloud, create a key of type JSON for a service account.";
  return { email, privateKey };
}

const tokens = new Map<string, { token: string; expires: number }>();

async function accessToken({ email, privateKey }: Pick<SearchConnection, "email" | "privateKey">) {
  const saved = tokens.get(email);
  if (saved && saved.expires > Date.now() + 60_000) return saved.token;
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }))}.${base64url(
    JSON.stringify({ iss: email, scope: SCOPE, aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }),
  )}`;
  let signature: string;
  try {
    signature = createSign("RSA-SHA256").update(unsigned).sign(privateKey, "base64url");
  } catch {
    throw new Error("The private key in the key file could not be read.");
  }
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${signature}` }),
    signal: AbortSignal.timeout(15_000),
  });
  const data = (await response.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error_description?: string };
  if (!response.ok || !data.access_token) throw new Error(`Google did not accept the key: ${data.error_description ?? response.status}.`);
  tokens.set(email, { token: data.access_token, expires: Date.now() + (data.expires_in ?? 3600) * 1000 });
  return data.access_token;
}

async function call<T>(connection: Pick<SearchConnection, "email" | "privateKey">, path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const response = await fetch(API + path, {
    method: init.method ?? (init.body ? "POST" : "GET"),
    headers: { Authorization: `Bearer ${await accessToken(connection)}`, ...(init.body ? { "Content-Type": "application/json" } : {}) },
    body: init.body ? JSON.stringify(init.body) : undefined,
    signal: AbortSignal.timeout(30_000),
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : {};
  if (!response.ok) {
    const message: string = data?.error?.message ?? `Error ${response.status}`;
    if (response.status === 403)
      throw new Error(`No access. In Search Console, open Settings, then Users and permissions, and add ${connection.email} as a Full user. (${message})`);
    throw new Error(message);
  }
  return data as T;
}

const site = (property: string) => `/webmasters/v3/sites/${encodeURIComponent(property)}`;

/** The properties this account can see, used to check a new connection. */
export async function listProperties(account: Pick<SearchConnection, "email" | "privateKey">) {
  const { siteEntry = [] } = await call<{ siteEntry?: { siteUrl: string; permissionLevel: string }[] }>(account, "/webmasters/v3/sites");
  return siteEntry;
}

export const readConnection = () => readSetting<SearchConnection>(CONNECTION);

type Totals = { clicks: number; impressions: number; ctr: number; position: number };
export type Day = Totals & { date: string };
export type Row = Totals & { key: string };
export type Sitemap = {
  path: string;
  lastSubmitted?: string;
  lastDownloaded?: string;
  isPending?: boolean;
  errors: number;
  warnings: number;
  submitted: number;
};
type SearchReport = {
  property: string;
  days: number;
  from: string;
  to: string;
  totals: Totals;
  previous: Totals;
  daily: Day[];
  queries: Row[];
  pages: Row[];
  devices: Row[];
  countries: Row[];
  sitemaps: Sitemap[];
  fetchedAt: string;
};

type ApiRow = { keys?: string[]; clicks: number; impressions: number; ctr: number; position: number };

const day = (time: number) => new Date(time).toISOString().slice(0, 10);

function sum(rows: (Totals & { date?: string })[]): Totals {
  const clicks = rows.reduce((total, row) => total + row.clicks, 0);
  const impressions = rows.reduce((total, row) => total + row.impressions, 0);
  const weighted = rows.reduce((total, row) => total + row.position * row.impressions, 0);
  return { clicks, impressions, ctr: impressions ? clicks / impressions : 0, position: impressions ? weighted / impressions : 0 };
}

/** Clicks, impressions, top searches and pages for the last `days` days, kept for three hours. */
export async function getSearchReport(days: number): Promise<SearchReport | { error: string } | null> {
  "use cache";
  cacheTag("search-console");
  cacheLife({ stale: 300, revalidate: 10_800, expire: 86_400 });
  const connection = await readConnection();
  if (!connection) return null;
  try {
    // Search Console needs a day or two to settle, so the range ends yesterday.
    const end = Date.now() - 86_400_000;
    const to = day(end);
    const from = day(end - (days - 1) * 86_400_000);
    const before = day(end - (2 * days - 1) * 86_400_000);
    const query = (dimensions: string[], startDate: string, rowLimit: number) =>
      call<{ rows?: ApiRow[] }>(connection, `${site(connection.property)}/searchAnalytics/query`, {
        body: { startDate, endDate: to, dimensions, rowLimit, dataState: "all" },
      }).then(({ rows = [] }) => rows.map(({ keys = [], ...row }) => ({ key: keys[0] ?? "", ...row })));

    const [dates, queries, pages, devices, countries, sitemaps] = await Promise.all([
      query(["date"], before, 1000),
      query(["query"], from, 10),
      query(["page"], from, 10),
      query(["device"], from, 5),
      query(["country"], from, 6),
      call<{ sitemap?: { path: string; lastSubmitted?: string; lastDownloaded?: string; isPending?: boolean; errors?: string; warnings?: string; contents?: { submitted?: string }[] }[] }>(
        connection,
        `${site(connection.property)}/sitemaps`,
      ).then(({ sitemap = [] }) => sitemap),
    ]);

    const byDate = new Map(dates.map((row) => [row.key, row]));
    const daily: Day[] = [];
    for (let time = Date.parse(before); time <= end; time += 86_400_000) {
      const date = day(time);
      const row = byDate.get(date);
      daily.push({ date, clicks: row?.clicks ?? 0, impressions: row?.impressions ?? 0, ctr: row?.ctr ?? 0, position: row?.position ?? 0 });
    }
    const current = daily.filter(({ date }) => date >= from);
    return {
      property: connection.property,
      days,
      from,
      to,
      totals: sum(current),
      previous: sum(daily.filter(({ date }) => date < from)),
      daily: current,
      queries,
      pages,
      devices,
      countries,
      sitemaps: sitemaps.map(({ path, lastSubmitted, lastDownloaded, isPending, errors, warnings, contents = [] }) => ({
        path,
        lastSubmitted,
        lastDownloaded,
        isPending,
        errors: Number(errors ?? 0),
        warnings: Number(warnings ?? 0),
        submitted: contents.reduce((total, content) => total + Number(content.submitted ?? 0), 0),
      })),
      fetchedAt: new Date().toISOString(),
    };
  } catch (error) {
    return { error: (error as Error).message };
  }
}

export async function submitSitemap(connection: SearchConnection, url: string) {
  await call(connection, `${site(connection.property)}/sitemaps/${encodeURIComponent(url)}`, { method: "PUT" });
}

export type Inspection = {
  verdict: string;
  coverage: string;
  lastCrawl?: string;
  canonical?: string;
  robots?: string;
  fetch?: string;
  crawledAs?: string;
  link?: string;
};

/** What Google knows about one page: whether it is indexed, and when it was last crawled. */
export async function inspectUrl(connection: SearchConnection, url: string): Promise<Inspection> {
  const { inspectionResult } = await call<{
    inspectionResult: {
      inspectionResultLink?: string;
      indexStatusResult?: {
        verdict?: string;
        coverageState?: string;
        lastCrawlTime?: string;
        googleCanonical?: string;
        robotsTxtState?: string;
        pageFetchState?: string;
        crawledAs?: string;
      };
    };
  }>(connection, "/v1/urlInspection/index:inspect", { body: { inspectionUrl: url, siteUrl: connection.property, languageCode: "en-GB" } });
  const status = inspectionResult.indexStatusResult ?? {};
  return {
    verdict: status.verdict ?? "VERDICT_UNSPECIFIED",
    coverage: status.coverageState ?? "Unknown",
    lastCrawl: status.lastCrawlTime,
    canonical: status.googleCanonical,
    robots: status.robotsTxtState,
    fetch: status.pageFetchState,
    crawledAs: status.crawledAs,
    link: inspectionResult.inspectionResultLink,
  };
}
