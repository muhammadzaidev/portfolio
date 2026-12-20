import "server-only";
import { query } from "./db";

/** Google PageSpeed Insights: a Lighthouse test from Google's servers, plus real visitor data when Google has enough. */

type Strategy = "mobile" | "desktop";
type Metric = { id: string; label: string; display: string; score: number | null };
type FieldMetric = { id: string; label: string; display: string; category: string };
type SpeedResult = {
  url: string;
  strategy: Strategy;
  fetchedAt: string;
  scores: { performance: number | null; accessibility: number | null; bestPractices: number | null; seo: number | null };
  metrics: Metric[];
  field: { overall: string | null; metrics: FieldMetric[] } | null;
  opportunities: { id: string; title: string; display: string; savings: number }[];
  failed: { category: string; items: string[] }[];
  screenshot: string | null;
};
export type SpeedRun = { id: string; url: string; strategy: Strategy; result: SpeedResult; created_at: string };

export const hasSpeedKey = () => Boolean(process.env.PAGESPEED_API_KEY);

const labMetrics: [string, string][] = [
  ["first-contentful-paint", "First Contentful Paint"],
  ["largest-contentful-paint", "Largest Contentful Paint"],
  ["total-blocking-time", "Total Blocking Time"],
  ["cumulative-layout-shift", "Cumulative Layout Shift"],
  ["speed-index", "Speed Index"],
];

const fieldMetrics: [string, string, (value: number) => string][] = [
  ["LARGEST_CONTENTFUL_PAINT_MS", "Largest Contentful Paint", (ms) => `${(ms / 1000).toFixed(1)} s`],
  ["INTERACTION_TO_NEXT_PAINT", "Interaction to Next Paint", (ms) => `${Math.round(ms)} ms`],
  ["CUMULATIVE_LAYOUT_SHIFT_SCORE", "Cumulative Layout Shift", (value) => (value / 100).toFixed(2)],
  ["FIRST_CONTENTFUL_PAINT_MS", "First Contentful Paint", (ms) => `${(ms / 1000).toFixed(1)} s`],
  ["EXPERIMENTAL_TIME_TO_FIRST_BYTE", "Time to First Byte", (ms) => `${(ms / 1000).toFixed(1)} s`],
];

type Audit = { id: string; title: string; score: number | null; displayValue?: string; metricSavings?: Record<string, number> };
type Category = { score: number | null; auditRefs: { id: string; weight: number }[] };

const percent = (score: number | null | undefined) => (typeof score === "number" ? Math.round(score * 100) : null);
const plain = (text: string) => text.replace(/`/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");

async function test(url: string, strategy: Strategy): Promise<SpeedResult> {
  const address = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
  address.searchParams.set("url", url);
  address.searchParams.set("strategy", strategy);
  for (const category of ["performance", "accessibility", "best-practices", "seo"]) address.searchParams.append("category", category);
  if (process.env.PAGESPEED_API_KEY) address.searchParams.set("key", process.env.PAGESPEED_API_KEY);

  const response = await fetch(address, { signal: AbortSignal.timeout(110_000) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`PageSpeed Insights could not test ${url}: ${data?.error?.message ?? response.status}`);

  const lighthouse = data.lighthouseResult as { audits: Record<string, Audit & { details?: { data?: string } }>; categories: Record<string, Category>; fetchTime: string };
  const { audits, categories } = lighthouse;
  const experience = data.loadingExperience as { overall_category?: string; metrics?: Record<string, { percentile: number; category: string }> } | undefined;
  const field = experience?.metrics
    ? {
        overall: experience.overall_category ?? null,
        metrics: fieldMetrics
          .filter(([id]) => experience.metrics?.[id])
          .map(([id, label, show]) => ({ id, label, display: show(experience.metrics![id].percentile), category: experience.metrics![id].category })),
      }
    : null;

  const savings = (audit: Audit) => Object.values(audit.metricSavings ?? {}).reduce((total, value) => total + value, 0);
  const opportunities = Object.values(audits)
    .filter((audit) => audit.metricSavings && audit.score !== null && audit.score < 0.9 && audit.displayValue)
    .sort((a, b) => savings(b) - savings(a))
    .slice(0, 8)
    .map((audit) => ({ id: audit.id, title: plain(audit.title), display: audit.displayValue ?? "", savings: savings(audit) }));

  const failed = (
    [
      ["accessibility", "Accessibility"],
      ["best-practices", "Best practices"],
      ["seo", "SEO"],
    ] as const
  )
    .map(([key, category]) => ({
      category,
      items: (categories[key]?.auditRefs ?? [])
        .filter(({ id, weight }) => weight > 0 && audits[id] && audits[id].score !== null && audits[id].score! < 1)
        .map(({ id }) => plain(audits[id].title)),
    }))
    .filter(({ items }) => items.length);

  return {
    url,
    strategy,
    fetchedAt: lighthouse.fetchTime ?? new Date().toISOString(),
    scores: {
      performance: percent(categories.performance?.score),
      accessibility: percent(categories.accessibility?.score),
      bestPractices: percent(categories["best-practices"]?.score),
      seo: percent(categories.seo?.score),
    },
    metrics: labMetrics.map(([id, label]) => ({ id, label, display: audits[id]?.displayValue ?? "–", score: audits[id]?.score ?? null })),
    field,
    opportunities,
    failed,
    screenshot: audits["final-screenshot"]?.details?.data ?? null,
  };
}

/** Tests a page on phones and computers at the same time, and keeps the results. */
export async function runSpeedTest(url: string) {
  const results = await Promise.allSettled((["mobile", "desktop"] as const).map((strategy) => test(url, strategy)));
  for (const result of results)
    if (result.status === "fulfilled") await query("insert into speed_runs (url, strategy, result) values ($1, $2, $3::text::jsonb)", [url, result.value.strategy, JSON.stringify(result.value)]);
  await query("delete from speed_runs where id not in (select id from speed_runs order by created_at desc limit 120)");
  const failed = results.find((result) => result.status === "rejected");
  if (failed) throw (failed as PromiseRejectedResult).reason;
}

export const readSpeedRuns = (limit = 60) =>
  query<SpeedRun>(
    `select id, url, strategy, result, to_char(created_at at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as created_at
     from speed_runs order by created_at desc limit $1`,
    [limit],
  );

/** The newest result per page and device. */
export function latest(runs: SpeedRun[], url: string) {
  return {
    mobile: runs.find((run) => run.url === url && run.strategy === "mobile"),
    desktop: runs.find((run) => run.url === url && run.strategy === "desktop"),
  };
}
