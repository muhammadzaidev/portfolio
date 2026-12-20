"use client";

import {
  Bold,
  Code,
  Columns2,
  ExternalLink,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  LoaderCircle,
  Minus,
  PenLine,
  Quote,
  Trash2,
  Eye,
  X,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, useTransition, type ChangeEvent, type KeyboardEvent } from "react";
import { Article } from "../../../../components/article";
import type { Media, Post } from "../../../../lib/data";
import { analysePost, postStats, scoreLabel, scoreStatus } from "../../../../lib/seo";
import { deletePost, savePost, type PostInput } from "../../../actions";
import { Badge, button, Errors, inputStyle, overline, PageHeading, StatusIcon } from "../../../ui";
import { PicturePicker } from "../../picture-picker";
import { SaveBar } from "../../save-bar";
import { upload } from "../../upload";
import { InspectForm } from "../../search/tools";
import { Meter } from "../../viz";
import { SeoPanel } from "./seo-panel";

type Tool = { name: string; icon: LucideIcon; before: string; after?: string; sample: string; line?: boolean; key?: string };

const tools: Tool[] = [
  { name: "Heading", icon: Heading2, before: "## ", sample: "Heading", line: true },
  { name: "Subheading", icon: Heading3, before: "### ", sample: "Subheading", line: true },
  { name: "Bold", icon: Bold, before: "**", after: "**", sample: "bold text", key: "b" },
  { name: "Italic", icon: Italic, before: "_", after: "_", sample: "italic text", key: "i" },
  { name: "Link", icon: Link2, before: "[", after: "](https://)", sample: "link text", key: "k" },
  { name: "List", icon: List, before: "- ", sample: "List item", line: true },
  { name: "Numbered list", icon: ListOrdered, before: "1. ", sample: "First item", line: true },
  { name: "Quote", icon: Quote, before: "> ", sample: "Quote", line: true },
  { name: "Code", icon: Code, before: "```\n", after: "\n```", sample: "code", line: true },
  { name: "Divider", icon: Minus, before: "---", sample: "", line: true },
];

type Props = { post: Post | null; today: string; media: Media[]; site: string; author: string; searchConnected: boolean };

export function PostEditor({ post, today, media, site, author, searchConnected }: Props) {
  const empty: PostInput = {
    slug: "",
    title: "",
    excerpt: "",
    cover: "",
    body: "",
    published: false,
    published_on: today,
    seo_title: "",
    seo_description: "",
    focus_keyword: "",
    canonical: "",
    noindex: false,
    social_image: "",
    cover_alt: "",
    tags: [],
  };
  // Only the fields that are edited here
  const start_ = post ? (Object.fromEntries(Object.keys(empty).map((key) => [key, post[key as keyof PostInput]])) as PostInput) : empty;
  const [draft, setDraft] = useState<PostInput>(start_);
  const [last, setLast] = useState<PostInput>(start_);
  const [errors, setErrors] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [view, setView] = useState<"write" | "preview" | "split">("write");
  const [busy, start] = useTransition();
  const [sending, setSending] = useState(false);
  const [tag, setTag] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);
  const router = useRouter();
  const changed = JSON.stringify(draft) !== JSON.stringify(last);
  const stats = useMemo(() => postStats(draft.body), [draft.body]);
  const { score, checks } = useMemo(() => analysePost(draft, author, site), [draft, author, site]);
  const order = { bad: 0, warn: 1, good: 2 };
  const sorted = [...checks].sort((a, b) => order[a.status] - order[b.status]);

  const set = (change: Partial<PostInput>) => {
    setDraft((now) => ({ ...now, ...change }));
    setNote("");
  };

  function insert(before: string, sample: string, after = "", line = false) {
    const el = area.current;
    const from = el?.selectionStart ?? draft.body.length;
    const to = el?.selectionEnd ?? from;
    const chosen = draft.body.slice(from, to) || sample;
    const gap = line && from > 0 && !draft.body.slice(0, from).endsWith("\n\n") ? (draft.body[from - 1] === "\n" ? "\n" : "\n\n") : "";
    set({ body: draft.body.slice(0, from) + gap + before + chosen + after + draft.body.slice(to) });
    requestAnimationFrame(() => {
      const at = from + gap.length + before.length;
      el?.focus();
      el?.setSelectionRange(at, at + chosen.length);
    });
  }

  function shortcut(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (!(e.ctrlKey || e.metaKey)) return;
    const tool = tools.find(({ key }) => key === e.key.toLowerCase());
    if (!tool) return;
    e.preventDefault();
    insert(tool.before, tool.sample, tool.after, tool.line);
  }

  async function addPicture(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setSending(true);
    try {
      const src = await upload(file);
      insert("![", "Describe the picture", `](${src})`, true);
      setErrors([]);
    } catch (problem) {
      setErrors([(problem as Error).message]);
    }
    setSending(false);
    input.value = "";
  }

  function addTag(text: string) {
    const clean = text.trim().replace(/\s+/g, " ").slice(0, 30);
    if (clean && !draft.tags.some((t) => t.toLowerCase() === clean.toLowerCase()) && draft.tags.length < 10) set({ tags: [...draft.tags, clean] });
    setTag("");
  }

  function save(published: boolean) {
    const next = { ...draft, published };
    start(async () => {
      const result = await savePost(post?.id ?? null, next);
      setErrors(result.errors ?? []);
      if (result.errors) {
        window.scrollTo({ top: 0 });
        return;
      }
      if (!post) {
        // Leaves this page clean for the next new post.
        setDraft(empty);
        setLast(empty);
        router.replace(`/admin/posts/${result.id}`);
        return;
      }
      const saved = { ...next, slug: result.slug };
      setDraft(saved);
      setLast(saved);
      setNote(published ? "Published." : "Saved as a draft.");
    });
  }

  const live = post && last.published;
  const writing = (
    <div className={view === "split" ? "min-w-0" : ""}>
      <textarea
        ref={area}
        id="post-body"
        value={draft.body}
        onKeyDown={shortcut}
        onChange={(e) => set({ body: e.target.value })}
        placeholder="Start writing. Use the buttons above for headings, links and pictures."
        className="field-sizing-content block min-h-[460px] w-full resize-none bg-transparent px-5 py-4 font-mono text-[15px] leading-[1.75] text-fg outline-none placeholder:text-muted"
      />
    </div>
  );
  const preview = (
    <div className={`min-w-0 px-6 py-5 ${view === "split" ? "border-l border-line" : ""}`}>
      {draft.body.trim() ? <Article body={draft.body} /> : <p className="text-muted">Nothing written yet.</p>}
    </div>
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(draft.published);
      }}
      className="grid gap-6"
    >
      <PageHeading
        title={post ? "Edit post" : "New post"}
        about={live ? (draft.noindex ? "This post is on your blog, hidden from search engines." : "This post is on your site.") : "Only you can see this until you publish it."}
      >
        {live ? <Badge tone="good">Published</Badge> : <Badge tone="neutral">Draft</Badge>}
        {live && (
          <a href={`/blog/${last.slug}`} target="_blank" className={button.quiet}>
            <ExternalLink aria-hidden />
            View post
          </a>
        )}
      </PageHeading>
      <Errors errors={errors} />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid min-w-0 gap-6">
          <section className="rounded-xl border border-line bg-surface shadow-xs">
            <label className="block border-b border-line px-5 pb-4 pt-4">
              <span className="text-sm font-medium text-soft">Title</span>
              <input
                value={draft.title}
                required
                maxLength={160}
                placeholder="A clear title that says what the reader gets"
                onChange={(e) => set({ title: e.target.value })}
                className="mt-1 block w-full bg-transparent text-[26px] font-semibold leading-tight tracking-tight outline-none placeholder:text-muted/70"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
              <label htmlFor="post-body" className="sr-only">
                Text
              </label>
              <div role="toolbar" aria-label="Formatting" className={`flex flex-wrap items-center gap-0.5 ${view === "preview" ? "invisible" : ""}`}>
                {tools.map(({ name, icon: Icon, before, after, sample, line, key }) => (
                  <button
                    key={name}
                    type="button"
                    title={key ? `${name} (Ctrl+${key.toUpperCase()})` : name}
                    aria-label={name}
                    onClick={() => insert(before, sample, after, line)}
                    className="grid size-8 cursor-pointer place-items-center rounded-md text-soft transition hover:bg-fg/7 hover:text-fg"
                  >
                    <Icon aria-hidden className="size-4" />
                  </button>
                ))}
                <span aria-hidden className="mx-1 h-5 w-px bg-line" />
                <label title="Add a picture" className="grid size-8 cursor-pointer place-items-center rounded-md text-soft transition hover:bg-fg/7 hover:text-fg has-focus-visible:ring-3 has-focus-visible:ring-red/30">
                  {sending ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : <ImagePlus aria-hidden className="size-4" />}
                  <span className="sr-only">{sending ? "Uploading..." : "Picture"}</span>
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" disabled={sending} onChange={addPicture} className="sr-only" />
                </label>
              </div>
              <div role="tablist" aria-label="View" className="flex rounded-lg border border-line p-0.5">
                {(
                  [
                    ["write", "Write", PenLine],
                    ["split", "Side by side", Columns2],
                    ["preview", "Preview", Eye],
                  ] as const
                ).map(([key, label, Icon]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={view === key}
                    onClick={() => setView(key)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-sm text-soft transition hover:text-fg aria-selected:bg-fg/8 aria-selected:font-medium aria-selected:text-fg ${key === "split" ? "max-lg:hidden" : ""}`}
                  >
                    <Icon aria-hidden className="size-3.5" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {view === "write" && writing}
            {view === "preview" && preview}
            {view === "split" && (
              <div className="grid grid-cols-2">
                {writing}
                {preview}
              </div>
            )}

            <p className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line px-5 py-2.5 text-xs text-muted">
              <span>{stats.words.toLocaleString("en")} words</span>
              <span>{stats.minutes} min read</span>
              <span>{stats.headings} headings</span>
              <span>{stats.links} links</span>
              <span>{stats.images} pictures</span>
              <span className="ml-auto max-sm:hidden">Markdown · Ctrl+B bold · Ctrl+I italic · Ctrl+K link</span>
            </p>
          </section>

          <SeoPanel draft={draft} set={set} site={site} author={author} media={media} />
        </div>

        <aside className="grid gap-6 xl:sticky xl:top-22">
          <section className="rounded-xl border border-line bg-surface p-5 shadow-xs">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold tracking-tight">SEO score</h2>
              <Badge tone={scoreStatus(score)}>{scoreLabel(score)}</Badge>
            </div>
            <p className="mt-3 flex items-baseline gap-1">
              <span className="text-[40px] font-semibold leading-none tracking-tight">{score}</span>
              <span className="text-muted">/ 100</span>
            </p>
            <div className="mt-3">
              <Meter value={score} level={scoreStatus(score)} label={`SEO score: ${score} of 100`} />
            </div>
            <ul className="mt-4 grid max-h-[340px] gap-2.5 overflow-y-auto pr-1 text-sm">
              {sorted.map(({ id, status, text }) => (
                <li key={id} className="flex gap-2.5 leading-snug">
                  <StatusIcon status={status} className="mt-px size-4" />
                  <span className={status === "good" ? "text-soft" : ""}>{text}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="grid gap-4 rounded-xl border border-line bg-surface p-5 shadow-xs">
            <h2 className="font-semibold tracking-tight">Publishing</h2>
            <label className="grid gap-1.5 text-sm font-medium">
              Date
              <input type="date" value={draft.published_on} required onChange={(e) => set({ published_on: e.target.value })} className={inputStyle} />
            </label>
            {live && searchConnected && (
              <div className="grid gap-2">
                <p className={overline}>Google index</p>
                <InspectForm site={site} initial={`/blog/${last.slug}`} compact />
              </div>
            )}
          </section>

          <section className="grid gap-3 rounded-xl border border-line bg-surface p-5 shadow-xs">
            <label className="grid gap-1.5 text-sm font-medium">
              <span className="font-semibold">Summary</span>
              <textarea value={draft.excerpt} rows={3} maxLength={400} onChange={(e) => set({ excerpt: e.target.value })} className={inputStyle} />
              <span className="font-normal leading-relaxed text-muted">Shown under the title and in the list of posts. Also used in Google when there is no meta description.</span>
            </label>
          </section>

          <section className="grid gap-4 rounded-xl border border-line bg-surface p-5 shadow-xs">
            <PicturePicker label="Cover picture" value={draft.cover} media={media} canClear onChange={(cover) => set({ cover })} />
            {draft.cover && (
              <label className="grid gap-1.5 text-sm font-medium">
                Cover description (alt text)
                <input value={draft.cover_alt} maxLength={200} placeholder="What the picture shows" onChange={(e) => set({ cover_alt: e.target.value })} className={inputStyle} />
              </label>
            )}
          </section>

          <section className="grid gap-3 rounded-xl border border-line bg-surface p-5 shadow-xs">
            <h2 className="font-semibold tracking-tight">Tags</h2>
            {draft.tags.length > 0 && (
              <ul className="flex flex-wrap gap-1.5">
                {draft.tags.map((name) => (
                  <li key={name} className="inline-flex items-center gap-1 rounded-full bg-fg/7 py-0.5 pl-2.5 pr-1 text-sm">
                    {name}
                    <button type="button" aria-label={`Remove tag ${name}`} onClick={() => set({ tags: draft.tags.filter((t) => t !== name) })} className="grid size-5 cursor-pointer place-items-center rounded-full hover:bg-fg/10">
                      <X aria-hidden className="size-3" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <input
              aria-label="Add a tag"
              value={tag}
              placeholder="Type a tag and press Enter"
              onChange={(e) => (e.target.value.endsWith(",") ? addTag(e.target.value.slice(0, -1)) : setTag(e.target.value))}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTag(tag);
                }
              }}
              onBlur={() => tag && addTag(tag)}
              className={inputStyle}
            />
          </section>
        </aside>
      </div>

      <SaveBar busy={busy} changed={changed} note={note} label={live ? "Save changes" : "Save draft"}>
        <button type="button" disabled={busy || !draft.title.trim()} onClick={() => save(!last.published)} className={button.quiet}>
          {live ? "Unpublish" : "Publish"}
        </button>
        {post && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (window.confirm(`Delete “${last.title}” for good?`)) start(() => deletePost(post.id));
            }}
            className={button.danger}
          >
            <Trash2 aria-hidden />
            Delete
          </button>
        )}
      </SaveBar>
    </form>
  );
}
