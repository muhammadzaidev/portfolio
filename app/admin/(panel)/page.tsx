import { ArrowRight, FileText, Image as ImageIcon, Inbox, PenLine, Plus, SearchCheck } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { formatDay } from "../../components/blog";
import { requireAdmin } from "../../lib/auth";
import { readContent, readMedia, readMessages, readPosts } from "../../lib/data";
import { getSearchReport } from "../../lib/google";
import { hasSpeedKey, latest, readSpeedRuns } from "../../lib/pagespeed";
import { analysePost, scoreLabel, scoreStatus } from "../../lib/seo";
import { ago, Badge, button, Card, compact, Empty, Notice, overline, PageHeading, StatusIcon } from "../ui";
import { formatTime } from "./format";
import { SearchConnect } from "./search/connect";
import { SpeedButton } from "./speed-button";
import { SearchTrend } from "./trend-chart";
import { Score } from "./viz";

// A speed test can take a minute.
export const maxDuration = 120;

export default async function Overview() {
  await requireAdmin();
  const [content, messages, posts, media] = await Promise.all([readContent(), readMessages(), readPosts(), readMedia()]);
  const { seo, contact, maintenance, hero } = content;
  const unread = messages.filter((message) => !message.is_read);
  const published = posts.filter(({ published }) => published);
  const scored = posts.map((post) => ({ post, ...analysePost(post, seo.author, seo.siteUrl) }));
  const average = scored.length ? Math.round(scored.reduce((sum, { score }) => sum + score, 0) / scored.length) : null;
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: contact.timeZone }).format(new Date()));
  const greeting = hour < 5 ? "Good evening" : hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: contact.timeZone });
  const bytes = media.reduce((sum, { size }) => sum + size, 0);

  const tiles = [
    { label: "Unread messages", value: unread.length, note: `${messages.length} in total`, href: "/admin/messages", icon: <Inbox /> },
    { label: "Published posts", value: published.length, note: `${posts.length - published.length} drafts`, href: "/admin/posts", icon: <FileText /> },
    { label: "Average SEO score", value: average ?? "–", note: average === null ? "No posts yet" : scoreLabel(average), href: "/admin/posts", icon: <SearchCheck /> },
    { label: "Pictures", value: media.length, note: `${(bytes / 1_048_576).toFixed(1)} MB stored`, href: "/admin/media", icon: <ImageIcon /> },
  ];

  return (
    <div className="grid gap-6">
      <PageHeading title={`${greeting}, ${hero.firstName}`} about={`${today}. Here is how your site is doing.`}>
        <Link href="/admin/edit/projects" className={button.quiet}>
          <Plus aria-hidden />
          Add a project
        </Link>
        <Link href="/admin/posts/new" className={button.main}>
          <PenLine aria-hidden />
          Write a post
        </Link>
      </PageHeading>

      {maintenance.on && (
        <Notice tone="warn">
          Maintenance mode is on, so visitors cannot see the site.{" "}
          <Link href="/admin/edit/maintenance" className="font-medium underline underline-offset-4">
            Turn it off
          </Link>
        </Notice>
      )}
      {!seo.index && (
        <Notice tone="bad">
          Search engines are told not to list your site.{" "}
          <Link href="/admin/edit/seo" className="font-medium underline underline-offset-4">
            Change it in SEO settings
          </Link>
        </Notice>
      )}

      <ul className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {tiles.map(({ label, value, note, href, icon }) => (
          <li key={label}>
            <Link href={href} className="group flex h-full items-start justify-between gap-3 rounded-xl border border-line bg-surface p-5 shadow-xs transition hover:border-fg/25">
              <span>
                <span className="block text-sm text-soft">{label}</span>
                <span className="mt-1 block text-[28px] font-semibold leading-tight tracking-tight">{value}</span>
                <span className="mt-0.5 block text-[13px] text-muted">{note}</span>
              </span>
              <span aria-hidden className="grid size-9 place-items-center rounded-lg bg-fg/6 text-soft transition group-hover:text-fg [&_svg]:size-[18px]">
                {icon}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 xl:grid-cols-3">
        <Suspense fallback={<Loading className="xl:col-span-2" title="Google Search" />}>
          <SearchSummary />
        </Suspense>
        <Suspense fallback={<Loading title="PageSpeed" />}>
          <SpeedSummary site={seo.siteUrl} />
        </Suspense>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card
          title="Latest messages"
          action={
            <Link href="/admin/messages" className={button.ghost}>
              All messages <ArrowRight aria-hidden />
            </Link>
          }
          pad={false}
        >
          {messages.length ? (
            <ul className="divide-y divide-line">
              {messages.slice(0, 5).map(({ id, answers, created_at, is_read }) => (
                <li key={id}>
                  <Link href="/admin/messages" className="flex gap-3 px-5 py-3.5 transition hover:bg-fg/3">
                    <span aria-hidden className={`mt-2 size-2 shrink-0 rounded-full ${is_read ? "bg-transparent" : "bg-red"}`} />
                    <span className="min-w-0 flex-1">
                      <span className="flex justify-between gap-3">
                        <span className={`truncate ${is_read ? "" : "font-semibold"}`}>{answers[0]?.value || "No name"}</span>
                        <span className="shrink-0 text-xs text-muted">{formatTime(created_at, contact.timeZone)}</span>
                      </span>
                      <span className="mt-0.5 line-clamp-1 text-sm text-soft">{answers.at(-1)?.value}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-5">
              <Empty icon={<Inbox />} title="No messages yet">
                Messages from your contact form appear here.
              </Empty>
            </div>
          )}
        </Card>

        <Card
          title="Blog posts"
          action={
            <Link href="/admin/posts" className={button.ghost}>
              All posts <ArrowRight aria-hidden />
            </Link>
          }
          pad={false}
        >
          {scored.length ? (
            <ul className="divide-y divide-line">
              {scored.slice(0, 5).map(({ post, score }) => (
                <li key={post.id}>
                  <Link href={`/admin/posts/${post.id}`} className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-fg/3">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{post.title}</span>
                      <span className="text-xs text-muted">{post.published ? formatDay(post.published_on) : "Draft"}</span>
                    </span>
                    <Badge tone={scoreStatus(score)}>SEO {score}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-5">
              <Empty icon={<FileText />} title="No posts yet">
                <Link href="/admin/posts/new" className="font-medium text-fg underline underline-offset-4">
                  Write your first post
                </Link>
              </Empty>
            </div>
          )}
        </Card>

        <Suspense fallback={<Loading title="Site health" />}>
          <Health content={content} posts={scored.map(({ post, score }) => ({ title: post.title, published: post.published, score }))} />
        </Suspense>
      </div>
    </div>
  );
}

function Loading({ title, className = "" }: { title: string; className?: string }) {
  return (
    <Card title={title} className={className}>
      <div className="grid gap-3" aria-label="Loading">
        <div className="h-24 animate-pulse rounded-lg bg-fg/5" />
        <div className="h-40 animate-pulse rounded-lg bg-fg/5" />
      </div>
    </Card>
  );
}

async function SearchSummary() {
  const report = await getSearchReport(28);
  const link = (
    <Link href="/admin/search" className={button.ghost}>
      Full report <ArrowRight aria-hidden />
    </Link>
  );
  if (!report)
    return (
      <Card title="Google Search" about="Clicks, searches and your place in Google, from Search Console." className="xl:col-span-2">
        <SearchConnect compact />
      </Card>
    );
  if ("error" in report)
    return (
      <Card title="Google Search" action={link} className="xl:col-span-2">
        <Notice tone="bad">Search Console did not answer: {report.error}</Notice>
      </Card>
    );
  return (
    <Card title="Google Search" about={`Last 28 days · ${report.property}`} action={link} className="xl:col-span-2" pad={false}>
      <div className="border-t border-line">
        <SearchTrend totals={report.totals} previous={report.previous} daily={report.daily} days={report.days} />
      </div>
      {report.queries.length > 0 && (
        <div className="border-t border-line px-5 py-4">
          <p className={overline}>Top searches</p>
          <ul className="mt-2 divide-y divide-line text-sm">
            {report.queries.slice(0, 5).map(({ key, clicks, impressions, position }) => (
              <li key={key} className="flex items-center justify-between gap-4 py-2">
                <span className="truncate">{key}</span>
                <span className="shrink-0 tabular-nums text-soft">
                  {compact(clicks)} clicks · {compact(impressions)} views · #{position.toFixed(1)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

async function SpeedSummary({ site }: { site: string }) {
  const runs = await readSpeedRuns(20);
  const { mobile, desktop } = latest(runs, `${site}/`);
  return (
    <Card
      title="PageSpeed"
      about={mobile ? `Home page · tested ${ago(mobile.created_at)}` : "How fast your home page loads, measured by Google."}
      action={
        <Link href="/admin/speed" className={button.ghost}>
          Details <ArrowRight aria-hidden />
        </Link>
      }
    >
      {!hasSpeedKey() && (
        <div className="mb-4">
          <Notice tone="info">Add PAGESPEED_API_KEY to the server settings for reliable tests. Without it Google allows only a few.</Notice>
        </div>
      )}
      {mobile || desktop ? (
        <div className="grid gap-5">
          {(
            [
              ["Phone", mobile],
              ["Computer", desktop],
            ] as const
          ).map(([name, run]) =>
            run ? (
              <div key={name}>
                <p className={overline}>{name}</p>
                <div className="mt-3 grid grid-cols-2 gap-x-5 gap-y-4">
                  <Score label="Performance" score={run.result.scores.performance} />
                  <Score label="Accessibility" score={run.result.scores.accessibility} />
                  <Score label="Best practices" score={run.result.scores.bestPractices} />
                  <Score label="SEO" score={run.result.scores.seo} />
                </div>
              </div>
            ) : null,
          )}
          {mobile?.result.field && (
            <p className="flex items-center gap-2 text-sm text-soft">
              <StatusIcon status={mobile.result.field.overall === "FAST" ? "good" : mobile.result.field.overall === "SLOW" ? "bad" : "warn"} />
              Real visitors: Core Web Vitals {mobile.result.field.overall === "FAST" ? "passed" : "need work"}
            </p>
          )}
          <SpeedButton path="/" label="Test again" quiet />
        </div>
      ) : (
        <div className="grid justify-items-start gap-4">
          <p className="text-sm leading-relaxed text-soft">
            No test yet. Google will load {site} and score its speed, accessibility, best practices and SEO, each out of 100.
          </p>
          <SpeedButton path="/" label="Run first test" />
        </div>
      )}
    </Card>
  );
}

async function Health({ content, posts }: { content: Awaited<ReturnType<typeof readContent>>; posts: { title: string; published: boolean; score: number }[] }) {
  const { seo, site, chat } = content;
  const report = await getSearchReport(28);
  const connected = report && !("error" in report);
  const weak = posts.filter(({ published, score }) => published && score < 50);
  const items: { ok: boolean | "warn"; text: string; href: string }[] = [
    { ok: seo.index, text: seo.index ? "Search engines may list the site" : "Search engines are blocked", href: "/admin/edit/seo" },
    { ok: Boolean(seo.googleVerification) || Boolean(connected), text: seo.googleVerification ? "Google verification code is set" : "Add your Google verification code", href: "/admin/edit/seo" },
    { ok: Boolean(connected), text: connected ? "Search Console is connected" : "Connect Search Console", href: "/admin/search" },
    {
      ok: connected ? (report.sitemaps.length ? true : "warn") : "warn",
      text: connected && report.sitemaps.length ? "Sitemap is sent to Google" : "Send your sitemap to Google",
      href: "/admin/search",
    },
    {
      ok: site.description.length >= 50 && site.description.length <= 160 ? true : "warn",
      text: `Site description is ${site.description.length} characters`,
      href: "/admin/edit/site",
    },
    { ok: site.shareImage ? true : "warn", text: site.shareImage ? "Picture for shared links is set" : "Add a picture for shared links", href: "/admin/edit/site" },
    {
      ok: weak.length ? "warn" : true,
      text: weak.length ? `${weak.length} published ${weak.length === 1 ? "post has" : "posts have"} a poor SEO score` : "Published posts pass the SEO checks",
      href: "/admin/posts",
    },
    {
      ok: Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_TO),
      text: process.env.RESEND_API_KEY ? "Form messages are emailed to you" : "Form messages are only kept here (email is not set up)",
      href: "/admin/messages",
    },
    ...(chat.on ? [{ ok: Boolean(process.env.GROQ_API_KEY), text: process.env.GROQ_API_KEY ? "Chatbot is working" : "Chatbot has no API key", href: "/admin/edit/chat" }] : []),
  ];
  const good = items.filter(({ ok }) => ok === true).length;
  return (
    <Card title="Site health" about={`${good} of ${items.length} checks passed`} pad={false}>
      <ul className="divide-y divide-line">
        {items.map(({ ok, text, href }) => (
          <li key={text}>
            <Link href={href} className="flex items-center gap-3 px-5 py-2.5 text-sm transition hover:bg-fg/3">
              <StatusIcon status={ok === true ? "good" : ok === "warn" ? "warn" : "bad"} />
              <span className="flex-1">{text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

