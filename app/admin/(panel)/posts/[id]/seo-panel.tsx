"use client";

import { Globe, Monitor, Smartphone } from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import type { Media } from "../../../../lib/data";
import { searchDescription, searchTitle } from "../../../../lib/seo";
import type { PostInput } from "../../../actions";
import { inputStyle } from "../../../ui";
import { PicturePicker } from "../../picture-picker";

type Props = {
  draft: PostInput;
  set: (change: Partial<PostInput>) => void;
  site: string;
  author: string;
  media: Media[];
};

const formatDay = (day: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(day) ? new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "";

/** Shows a length against the range Google displays well. */
function Length({ value, min, max }: { value: number; min: number; max: number }) {
  const status = value === 0 ? "bad" : value >= min && value <= max ? "good" : "warn";
  const color = { good: "bg-good", warn: "bg-warn", bad: "bg-bad" }[status];
  const words = { good: "Good length", warn: value < min ? "A bit short" : "Too long", bad: "Empty" }[status];
  return (
    <span className="flex items-center gap-2.5 text-xs font-normal text-muted">
      <span className="h-1.5 flex-1 overflow-clip rounded-full bg-fg/8">
        <span className={`block h-full rounded-full ${color}`} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
      </span>
      <span className="shrink-0 tabular-nums">
        {value} / {max} · {words}
      </span>
    </span>
  );
}

function Field({ label, help, children }: { label: string; help?: ReactNode; children: ReactNode }) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      {label}
      {children}
      {help && <span className="text-[13px] font-normal leading-relaxed text-muted">{help}</span>}
    </label>
  );
}

export function SeoPanel({ draft, set, site, author, media }: Props) {
  const [tab, setTab] = useState<"google" | "social" | "advanced">("google");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const title = searchTitle(draft, author);
  const description = searchDescription(draft);
  const host = site.replace(/^https?:\/\//, "");
  const slug = draft.slug || "your-post";
  const picture = draft.social_image || draft.cover;

  const tabs = [
    ["google", "Google"],
    ["social", "Social sharing"],
    ["advanced", "Advanced"],
  ] as const;

  return (
    <section className="rounded-xl border border-line bg-surface shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 pt-4">
        <div className="pb-3">
          <h2 className="font-semibold tracking-tight">Search engine optimisation</h2>
          <p className="text-sm text-muted">How this post looks in Google and when shared.</p>
        </div>
        <div role="tablist" aria-label="SEO" className="-mb-px flex gap-1">
          {tabs.map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className="cursor-pointer border-b-2 border-transparent px-3 pb-3 pt-1 text-sm font-medium text-soft transition hover:text-fg aria-selected:border-red aria-selected:text-fg"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 p-5">
        {tab === "google" && (
          <>
            <div className="rounded-lg border border-line bg-ink/40 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">Google preview</p>
                <div className="flex rounded-md border border-line bg-surface p-0.5">
                  {(
                    [
                      ["desktop", Monitor],
                      ["mobile", Smartphone],
                    ] as const
                  ).map(([key, Icon]) => (
                    <button
                      key={key}
                      type="button"
                      aria-label={key === "desktop" ? "Computer preview" : "Phone preview"}
                      aria-pressed={device === key}
                      onClick={() => setDevice(key)}
                      className="grid size-7 cursor-pointer place-items-center rounded text-muted aria-pressed:bg-fg/8 aria-pressed:text-fg"
                    >
                      <Icon aria-hidden className="size-4" />
                    </button>
                  ))}
                </div>
              </div>
              {/* Google's own colours, so the preview looks like the real result */}
              <div className={`rounded-lg bg-white p-4 font-[arial,sans-serif] text-[#202124] ${device === "mobile" ? "max-w-[380px]" : "max-w-[640px]"}`}>
                <div className="flex items-center gap-3">
                  <span className="grid size-7 place-items-center rounded-full border border-[#dadce0] bg-[#f1f3f4]">
                    <Globe aria-hidden className="size-3.5 text-[#5f6368]" />
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate text-sm">{author || host}</span>
                    <span className="block truncate text-xs text-[#4d5156]">
                      {site} › blog › {slug}
                    </span>
                  </span>
                </div>
                <p className={`mt-2 truncate text-[#1a0dab] ${device === "mobile" ? "text-lg leading-snug" : "text-xl leading-[1.3]"}`}>{title}</p>
                <p className={`mt-1 text-sm leading-[1.58] text-[#4d5156] ${device === "mobile" ? "line-clamp-3" : "line-clamp-2"}`}>
                  {formatDay(draft.published_on) && <span className="text-[#70757a]">{formatDay(draft.published_on)} — </span>}
                  {description || "Google will pick some text from the post. Write a meta description to choose it yourself."}
                </p>
              </div>
            </div>

            <Field label="Focus keyword" help="The search you most want this post to appear for, such as “next.js website speed”.">
              <input value={draft.focus_keyword} maxLength={80} onChange={(e) => set({ focus_keyword: e.target.value })} className={inputStyle} />
            </Field>
            <Field label="SEO title" help={<Length value={title.length} min={30} max={60} />}>
              <input value={draft.seo_title} maxLength={120} placeholder={draft.title || "Same as the post title"} onChange={(e) => set({ seo_title: e.target.value })} className={inputStyle} />
            </Field>
            <Field label="Meta description" help={<Length value={description.length} min={120} max={160} />}>
              <textarea
                value={draft.seo_description}
                rows={3}
                maxLength={320}
                placeholder={draft.excerpt || "One or two sentences that make people want to click."}
                onChange={(e) => set({ seo_description: e.target.value })}
                className={inputStyle}
              />
            </Field>
            <Field label="Web address" help={<>The part after {host}/blog/. Short, lower case and with the focus keyword works best.</>}>
              <input value={draft.slug} maxLength={80} placeholder="Made from the title" onChange={(e) => set({ slug: e.target.value })} className={inputStyle} />
            </Field>
          </>
        )}

        {tab === "social" && (
          <>
            <div className="rounded-lg border border-line bg-ink/40 p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-muted">Facebook, LinkedIn, WhatsApp and X</p>
              <div className="max-w-[520px] overflow-clip rounded-lg border border-[#dadde1] bg-white font-[arial,sans-serif] text-[#1d2129]">
                <div className="relative aspect-[1.91/1] bg-[#e4e6eb]">
                  {picture ? (
                    <Image src={picture} alt="" fill sizes="520px" className="object-cover" />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center text-sm text-[#606770]">No picture: add a cover</span>
                  )}
                </div>
                <div className="border-t border-[#dadde1] bg-[#f2f3f5] px-3 py-2.5">
                  <p className="text-xs uppercase text-[#606770]">{host}</p>
                  <p className="mt-0.5 line-clamp-2 font-semibold leading-snug">{draft.seo_title || draft.title || "Post title"}</p>
                  <p className="mt-0.5 line-clamp-1 text-sm text-[#606770]">{description}</p>
                </div>
              </div>
            </div>
            <PicturePicker
              label="Social picture"
              value={draft.social_image}
              media={media}
              canClear
              onChange={(social_image) => set({ social_image })}
            />
            <p className="-mt-3 text-[13px] leading-relaxed text-muted">Optional. Without it the cover is used. 1200 × 630 pixels works best everywhere.</p>
          </>
        )}

        {tab === "advanced" && (
          <>
            <label className="flex cursor-pointer items-start gap-3.5">
              <input type="checkbox" role="switch" checked={!draft.noindex} onChange={(e) => set({ noindex: !e.target.checked })} className="peer sr-only" />
              <span
                aria-hidden
                className="mt-0.5 flex h-6 w-11 shrink-0 rounded-full bg-fg/20 p-0.5 transition after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-red peer-checked:after:translate-x-5 peer-focus-visible:ring-3 peer-focus-visible:ring-red/30"
              />
              <span className="grid gap-0.5">
                <span className="text-sm font-medium">Let search engines list this post</span>
                <span className="text-[13px] leading-relaxed text-muted">Turn off for posts that should not appear in Google, such as thank-you notes. They stay on your blog.</span>
              </span>
            </label>
            <Field label="Canonical address" help="Only if this post first appeared on another site: put that address here, so Google credits the original.">
              <input value={draft.canonical} maxLength={300} placeholder={`${site}/blog/${slug}`} onChange={(e) => set({ canonical: e.target.value })} className={inputStyle} />
            </Field>
          </>
        )}
      </div>
    </section>
  );
}
