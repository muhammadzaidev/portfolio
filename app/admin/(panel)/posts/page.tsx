import { EyeOff, FileText, PenLine, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatDay } from "../../../components/blog";
import { requireAdmin } from "../../../lib/auth";
import { readContent, readPosts } from "../../../lib/data";
import { analysePost, postStats, scoreStatus } from "../../../lib/seo";
import { Badge, button, Card, Empty, inputStyle, PageHeading } from "../../ui";

const filters = [
  ["all", "All"],
  ["published", "Published"],
  ["drafts", "Drafts"],
] as const;

export default async function PostsPage({ searchParams }: PageProps<"/admin/posts">) {
  await requireAdmin();
  const asked = await searchParams;
  const show = filters.some(([key]) => key === asked.show) ? (asked.show as string) : "all";
  const find = typeof asked.q === "string" ? asked.q.trim().toLowerCase() : "";
  const [posts, { seo }] = await Promise.all([readPosts(), readContent()]);
  const rows = posts.map((post) => ({ post, score: analysePost(post, seo.author, seo.siteUrl).score, words: postStats(post.body).words }));
  const count = { all: posts.length, published: posts.filter((post) => post.published).length, drafts: posts.filter((post) => !post.published).length };
  const shown = rows.filter(
    ({ post }) =>
      (show === "all" || (show === "published") === post.published) &&
      (!find || `${post.title} ${post.tags.join(" ")} ${post.focus_keyword}`.toLowerCase().includes(find)),
  );
  const link = (key: string) => `/admin/posts?show=${key}${find ? `&q=${encodeURIComponent(find)}` : ""}`;

  return (
    <div className="grid gap-6">
      <PageHeading title="Blog posts" about="The blog appears on your site, and in the menu, once you publish the first post.">
        <Link href="/admin/posts/new" className={button.main}>
          <PenLine aria-hidden />
          Write a post
        </Link>
      </PageHeading>

      {posts.length ? (
        <Card pad={false}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
            <nav aria-label="Filter" className="flex gap-1">
              {filters.map(([key, label]) => (
                <Link
                  key={key}
                  href={link(key)}
                  aria-current={show === key ? "page" : undefined}
                  className="rounded-md px-3 py-1.5 text-sm text-soft transition hover:bg-fg/5 hover:text-fg aria-[current]:bg-fg/8 aria-[current]:font-medium aria-[current]:text-fg"
                >
                  {label} <span className="text-muted">{count[key]}</span>
                </Link>
              ))}
            </nav>
            <form action="/admin/posts" className="relative">
              <input type="hidden" name="show" value={show} />
              <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input type="search" name="q" defaultValue={find} aria-label="Search posts" placeholder="Search posts" className={`${inputStyle} !w-60 !py-2 !pl-9`} />
            </form>
          </div>
          {shown.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-5 py-2.5 font-medium">Post</th>
                    <th className="px-3 py-2.5 font-medium">Status</th>
                    <th className="px-3 py-2.5 font-medium">SEO</th>
                    <th className="px-3 py-2.5 text-right font-medium">Words</th>
                    <th className="py-2.5 pl-3 pr-5 text-right font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {shown.map(({ post, score, words }) => (
                    <tr key={post.id} className="group relative hover:bg-fg/3">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3.5">
                          <span className="relative grid size-11 shrink-0 place-items-center overflow-clip rounded-lg bg-fg/6 text-muted">
                            {post.cover ? <Image src={post.cover} alt="" fill sizes="44px" className="object-cover" /> : <FileText aria-hidden className="size-4" />}
                          </span>
                          <span className="min-w-0">
                            <Link href={`/admin/posts/${post.id}`} className="block max-w-[420px] truncate font-medium after:absolute after:inset-0 group-hover:text-red">
                              {post.title}
                            </Link>
                            <span className="block max-w-[420px] truncate text-xs text-muted">/blog/{post.slug}</span>
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span className="flex flex-wrap items-center gap-1.5">
                          {post.published ? <Badge tone="good">Published</Badge> : <Badge>Draft</Badge>}
                          {post.noindex && (
                            <span title="Hidden from search engines" className="text-muted">
                              <EyeOff aria-label="Hidden from search engines" className="size-4" />
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <Badge tone={scoreStatus(score)}>{score}</Badge>
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-soft">{words.toLocaleString("en")}</td>
                      <td className="whitespace-nowrap py-3 pl-3 pr-5 text-right text-soft">{formatDay(post.published_on)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-5">
              <Empty icon={<Search />} title="No posts match" />
            </div>
          )}
        </Card>
      ) : (
        <Empty icon={<FileText />} title="You have not written anything yet">
          <Link href="/admin/posts/new" className="font-medium text-fg underline underline-offset-4">
            Write your first post
          </Link>
          . Posts help people find you on Google.
        </Empty>
      )}
    </div>
  );
}
