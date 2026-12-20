import { Gauge, Lightbulb, Monitor, Smartphone } from "lucide-react";
import Link from "next/link";
import { requireAdmin } from "../../../lib/auth";
import { readContent, readPosts } from "../../../lib/data";
import { hasSpeedKey, latest, readSpeedRuns, type SpeedRun } from "../../../lib/pagespeed";
import { ago, Badge, Card, Empty, Notice, overline, PageHeading, StatusIcon } from "../../ui";
import { SpeedButton } from "../speed-button";
import { Score, scoreLevel } from "../viz";
import { PagePicker } from "./page-picker";

// A speed test can take a minute.
export const maxDuration = 120;

const fieldTone = { FAST: "good", AVERAGE: "warn", SLOW: "bad" } as const;
const fieldName = { FAST: "Good", AVERAGE: "Needs work", SLOW: "Poor" } as const;

export default async function SpeedPage({ searchParams }: PageProps<"/admin/speed">) {
  await requireAdmin();
  const asked = await searchParams;
  const [{ seo }, posts, runs] = await Promise.all([readContent(), readPosts(), readSpeedRuns(80)]);
  const pages = [
    { path: "/", label: "Home page" },
    ...(posts.some(({ published }) => published) ? [{ path: "/blog", label: "Blog" }] : []),
    ...posts.filter(({ published }) => published).map(({ slug, title }) => ({ path: `/blog/${slug}`, label: `Post: ${title}` })),
  ];
  const path = pages.find(({ path }) => path === asked.page)?.path ?? "/";
  const device = asked.device === "desktop" ? "desktop" : "mobile";
  const url = seo.siteUrl + path;
  const results = latest(runs, url);
  const run = results[device];

  return (
    <div className="grid gap-6">
      <PageHeading title="PageSpeed" about="Google loads your page on a phone and on a computer, then scores how fast, accessible and search-friendly it is.">
        <PagePicker pages={pages} value={path} />
        <SpeedButton path={path} label={run ? "Test again" : "Run test"} />
      </PageHeading>

      {!hasSpeedKey() && <Notice tone="info">Add PAGESPEED_API_KEY to the server settings. Without a key Google allows only a few tests.</Notice>}

      {results.mobile || results.desktop ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="Device" className="flex rounded-lg border border-line bg-surface p-0.5 shadow-xs">
              {(
                [
                  ["mobile", "Phone", <Smartphone key="p" aria-hidden className="size-4" />],
                  ["desktop", "Computer", <Monitor key="c" aria-hidden className="size-4" />],
                ] as const
              ).map(([key, label, icon]) => (
                <Link
                  key={key}
                  href={`/admin/speed?page=${encodeURIComponent(path)}&device=${key}`}
                  aria-current={device === key ? "page" : undefined}
                  className="inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-sm text-soft transition hover:text-fg aria-[current]:bg-fg/8 aria-[current]:font-medium aria-[current]:text-fg"
                >
                  {icon}
                  {label}
                </Link>
              ))}
            </nav>
            {run && (
              <p className="text-sm text-muted">
                <a href={url} target="_blank" className="underline underline-offset-4">
                  {url}
                </a>{" "}
                · tested {ago(run.created_at)}
              </p>
            )}
          </div>
          {run ? <Result run={run} /> : <Notice tone="info">The last test on this device did not finish. Run it again.</Notice>}
        </>
      ) : (
        <Card>
          <Empty icon={<Gauge />} title="This page has not been tested yet">
            Press Run test. Google scores four things out of 100: performance, accessibility, best practices and SEO.
          </Empty>
        </Card>
      )}

      <Card title="Past tests" pad={false}>
        {runs.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-y border-line text-left text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-5 py-2 font-medium">When</th>
                  <th className="px-3 py-2 font-medium">Page</th>
                  <th className="px-3 py-2 font-medium">Device</th>
                  <th className="px-3 py-2 text-right font-medium">Performance</th>
                  <th className="px-3 py-2 text-right font-medium">Accessibility</th>
                  <th className="px-3 py-2 text-right font-medium">Best practices</th>
                  <th className="py-2 pl-3 pr-5 text-right font-medium">SEO</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {runs.slice(0, 20).map(({ id, url, strategy, created_at, result }) => (
                  <tr key={id} className="hover:bg-fg/3">
                    <td className="whitespace-nowrap px-5 py-2.5 text-soft">{ago(created_at)}</td>
                    <td className="max-w-[240px] truncate px-3 py-2.5">{url.replace(seo.siteUrl, "") || "/"}</td>
                    <td className="px-3 py-2.5 text-soft">{strategy === "mobile" ? "Phone" : "Computer"}</td>
                    {[result.scores.performance, result.scores.accessibility, result.scores.bestPractices, result.scores.seo].map((score, i) => (
                      <td key={i} className={`py-2.5 text-right tabular-nums ${i === 3 ? "pl-3 pr-5" : "px-3"}`}>
                        {score === null ? (
                          "–"
                        ) : (
                          <span className="inline-flex items-center gap-1.5">
                            <StatusIcon status={scoreLevel(score)} className="size-3.5" />
                            {score}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-5 pb-5 text-sm text-muted">No tests yet.</p>
        )}
      </Card>
    </div>
  );
}

function Result({ run: { result } }: { run: SpeedRun }) {
  return (
    <>
      <Card>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_200px]">
          <div className="grid content-start gap-6">
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
              <Score label="Performance" score={result.scores.performance} />
              <Score label="Accessibility" score={result.scores.accessibility} />
              <Score label="Best practices" score={result.scores.bestPractices} />
              <Score label="SEO" score={result.scores.seo} />
            </div>
            <div>
              <p className={overline}>Measured in the test</p>
              <ul className="mt-3 grid gap-x-6 sm:grid-cols-2">
                {result.metrics.map(({ id, label, display, score }) => (
                  <li key={id} className="flex items-center justify-between gap-3 border-b border-line py-2.5 text-sm">
                    <span className="flex items-center gap-2">
                      <StatusIcon status={score === null ? "info" : score >= 0.9 ? "good" : score >= 0.5 ? "warn" : "bad"} />
                      {label}
                    </span>
                    <span className="font-semibold tabular-nums">{display}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {result.screenshot && (
            // A small picture from Google's test, already inline data
            // eslint-disable-next-line @next/next/no-img-element
            <img src={result.screenshot} alt="The page as Google saw it" className="mx-auto max-h-[360px] rounded-lg border border-line object-contain object-top" />
          )}
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Real visitors" about="Core Web Vitals from Chrome users over the last 28 days.">
          {result.field?.metrics.length ? (
            <div className="grid gap-3">
              {result.field.overall && (
                <p className="text-sm">
                  Overall:{" "}
                  <Badge tone={fieldTone[result.field.overall as keyof typeof fieldTone] ?? "neutral"}>
                    {fieldName[result.field.overall as keyof typeof fieldName] ?? result.field.overall}
                  </Badge>
                </p>
              )}
              <ul>
                {result.field.metrics.map(({ id, label, display, category }) => (
                  <li key={id} className="flex items-center justify-between gap-3 border-b border-line py-2.5 text-sm last:border-0">
                    <span>{label}</span>
                    <span className="flex items-center gap-2.5">
                      <span className="font-semibold tabular-nums">{display}</span>
                      <Badge tone={fieldTone[category as keyof typeof fieldTone] ?? "neutral"}>{fieldName[category as keyof typeof fieldName] ?? category}</Badge>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-sm leading-relaxed text-muted">Not enough Chrome visitors yet for Google to report real-world speed. The test results above still apply.</p>
          )}
        </Card>

        <Card title="How to make it faster" about="Google’s biggest suggestions first.">
          {result.opportunities.length ? (
            <ul className="divide-y divide-line">
              {result.opportunities.map(({ id, title, display }) => (
                <li key={id} className="flex items-start gap-3 py-2.5 text-sm first:pt-0">
                  <Lightbulb aria-hidden className="mt-0.5 size-4 shrink-0 text-warn" />
                  <span className="flex-1">{title}</span>
                  <span className="shrink-0 text-muted">{display}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-2 text-sm">
              <StatusIcon status="good" /> No big improvements left.
            </p>
          )}
        </Card>
      </div>

      {result.failed.length > 0 && (
        <Card title="Checks that did not pass">
          <div className="grid gap-6 md:grid-cols-3">
            {result.failed.map(({ category, items }) => (
              <div key={category}>
                <p className={overline}>{category}</p>
                <ul className="mt-2 grid gap-2 text-sm">
                  {items.map((item) => (
                    <li key={item} className="flex gap-2">
                      <StatusIcon status="bad" className="mt-0.5 size-4" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Card>
      )}
    </>
  );
}
