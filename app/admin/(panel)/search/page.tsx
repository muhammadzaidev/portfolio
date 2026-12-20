import { CircleCheck, FileSearch } from "lucide-react";
import Link from "next/link";
import { requireAdmin } from "../../../lib/auth";
import { readContent } from "../../../lib/data";
import { getSearchReport, readConnection, type Row } from "../../../lib/google";
import { ago, Badge, Card, compact, Empty, Notice, PageHeading } from "../../ui";
import { SearchTrend } from "../trend-chart";
import { RankedBars } from "../viz";
import { SearchConnect } from "./connect";
import { DisconnectButton, InspectForm, RefreshButton, SitemapButton } from "./tools";

const ranges = [7, 28, 90];

export default async function SearchPage({ searchParams }: PageProps<"/admin/search">) {
  await requireAdmin();
  const asked = Number((await searchParams).days);
  const days = ranges.includes(asked) ? asked : 28;
  const [{ seo }, connection] = await Promise.all([readContent(), readConnection()]);
  const host = seo.siteUrl.replace(/^https?:\/\//, "");

  if (!connection)
    return (
      <div className="grid gap-6">
        <PageHeading title="Search Console" about="Connect Google Search Console to see your clicks, searches and positions here, and to check whether Google has indexed each page." />
        <Card title="Connect in four steps" about="It takes about five minutes, once.">
          <SearchConnect property={`sc-domain:${host}`} />
        </Card>
      </div>
    );

  const report = await getSearchReport(days);
  return (
    <div className="grid gap-6">
      <PageHeading title="Search Console" about={<>How people find {host} on Google.</>}>
        <nav aria-label="Period" className="flex rounded-lg border border-line bg-surface p-0.5 shadow-xs">
          {ranges.map((range) => (
            <Link
              key={range}
              href={`/admin/search?days=${range}`}
              aria-current={range === days ? "page" : undefined}
              className="rounded-md px-3 py-1.5 text-sm text-soft transition hover:text-fg aria-[current]:bg-fg/8 aria-[current]:font-medium aria-[current]:text-fg"
            >
              {range === 90 ? "3 months" : `${range} days`}
            </Link>
          ))}
        </nav>
        <RefreshButton />
      </PageHeading>

      {!report || "error" in report ? (
        <Notice tone="bad">Search Console did not answer: {report && "error" in report ? report.error : "no data"}</Notice>
      ) : (
        <>
          <Card pad={false}>
            <SearchTrend totals={report.totals} previous={report.previous} daily={report.daily} days={report.days} />
            <p className="border-t border-line px-5 py-2.5 text-xs text-muted">
              {report.from} to {report.to} · updated {ago(report.fetchedAt)} · Google needs about two days to count the latest searches
            </p>
          </Card>

          <div className="grid gap-6 xl:grid-cols-2">
            <Card title="Top searches" about="What people typed before they saw or clicked your site." pad={false}>
              <Table rows={report.queries} name="Search" />
            </Card>
            <Card title="Top pages" about="Your pages that appear most in Google." pad={false}>
              <Table rows={report.pages.map((row) => ({ ...row, key: row.key.replace(/^https?:\/\/[^/]+/, "") || "/" }))} name="Page" />
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card title="Devices" about="Clicks by device">
              {report.devices.length ? (
                <RankedBars rows={report.devices.map(({ key, clicks, impressions }) => ({ name: key[0] + key.slice(1).toLowerCase(), value: clicks, note: `${compact(impressions)} views` }))} />
              ) : (
                <p className="text-sm text-muted">No clicks yet.</p>
              )}
            </Card>
            <Card title="Countries" about="Clicks by country">
              {report.countries.length ? (
                <RankedBars rows={report.countries.map(({ key, clicks, impressions }) => ({ name: key.toUpperCase(), value: clicks, note: `${compact(impressions)} views` }))} />
              ) : (
                <p className="text-sm text-muted">No clicks yet.</p>
              )}
            </Card>
            <Card title="Sitemaps" about="The list of pages you give Google.">
              <div className="grid gap-4">
                {report.sitemaps.length ? (
                  <ul className="grid gap-3 text-sm">
                    {report.sitemaps.map((sitemap) => (
                      <li key={sitemap.path} className="grid gap-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="truncate font-medium">{sitemap.path.replace(/^https?:\/\/[^/]+/, "")}</span>
                          {sitemap.errors ? (
                            <Badge tone="bad">{sitemap.errors} errors</Badge>
                          ) : sitemap.isPending ? (
                            <Badge tone="warn">Waiting for Google</Badge>
                          ) : (
                            <Badge tone="good">Read by Google</Badge>
                          )}
                        </span>
                        <span className="text-muted">
                          {sitemap.submitted} pages · {sitemap.lastDownloaded ? `read ${ago(sitemap.lastDownloaded)}` : "not read yet"}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted">No sitemap sent yet. Sending it helps Google find new posts sooner.</p>
                )}
                <SitemapButton />
              </div>
            </Card>
          </div>
        </>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card title="Check a page" about="Ask Google whether a page is indexed and when it last visited.">
          <InspectForm site={seo.siteUrl} />
        </Card>
        <Card title="Connection">
          <div className="grid gap-4 text-sm">
            <p className="flex items-start gap-2.5">
              <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-good" />
              <span>
                Connected to <b className="break-all">{connection.property}</b> {ago(connection.connectedAt)}.
              </span>
            </p>
            <p className="break-all text-muted">Reading as {connection.email}</p>
            <DisconnectButton />
          </div>
        </Card>
      </div>
    </div>
  );
}

function Table({ rows, name }: { rows: Row[]; name: string }) {
  if (!rows.length)
    return (
      <div className="p-5">
        <Empty icon={<FileSearch />} title="Nothing yet">
          Google has not shown your site for any searches in this period.
        </Empty>
      </div>
    );
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="border-y border-line text-left text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-5 py-2 font-medium">{name}</th>
            <th className="px-3 py-2 text-right font-medium">Clicks</th>
            <th className="px-3 py-2 text-right font-medium">Views</th>
            <th className="px-3 py-2 text-right font-medium">CTR</th>
            <th className="py-2 pl-3 pr-5 text-right font-medium">Position</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line tabular-nums">
          {rows.map(({ key, clicks, impressions, ctr, position }) => (
            <tr key={key} className="hover:bg-fg/3">
              <td className="max-w-[260px] truncate px-5 py-2.5" title={key}>
                {key}
              </td>
              <td className="px-3 py-2.5 text-right">{compact(clicks)}</td>
              <td className="px-3 py-2.5 text-right text-soft">{compact(impressions)}</td>
              <td className="px-3 py-2.5 text-right text-soft">{(ctr * 100).toFixed(1)}%</td>
              <td className="py-2.5 pl-3 pr-5 text-right text-soft">{position.toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
