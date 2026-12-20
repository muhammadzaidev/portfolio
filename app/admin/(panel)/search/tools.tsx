"use client";

import { ExternalLink, LoaderCircle, RefreshCw, ScanSearch, Send, Unplug } from "lucide-react";
import { useState, useTransition } from "react";
import type { Inspection } from "../../../lib/google";
import { disconnectSearchConsole, inspect, refreshSearch, sendSitemap } from "../../actions";
import { Badge, button, inputStyle } from "../../ui";

export function RefreshButton() {
  const [busy, start] = useTransition();
  return (
    <button type="button" disabled={busy} onClick={() => start(() => refreshSearch())} className={button.quiet}>
      <RefreshCw aria-hidden className={busy ? "animate-spin" : ""} />
      {busy ? "Refreshing…" : "Refresh"}
    </button>
  );
}

export function SitemapButton() {
  const [busy, start] = useTransition();
  const [note, setNote] = useState<{ text: string; ok: boolean } | null>(null);
  return (
    <div className="grid justify-items-start gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={() =>
          start(async () => {
            const result = await sendSitemap();
            setNote(result.errors ? { text: result.errors[0], ok: false } : { text: result.done, ok: true });
          })
        }
        className={button.quiet}
      >
        {busy ? <LoaderCircle aria-hidden className="animate-spin" /> : <Send aria-hidden />}
        Send sitemap to Google
      </button>
      {note && (
        <p role="status" className={`text-sm ${note.ok ? "text-good-text" : "text-bad-text"}`}>
          {note.text}
        </p>
      )}
    </div>
  );
}

export function DisconnectButton() {
  const [busy, start] = useTransition();
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => {
        if (window.confirm("Disconnect Search Console? You can connect it again with the same key.")) start(() => disconnectSearchConsole());
      }}
      className={button.danger}
    >
      <Unplug aria-hidden />
      Disconnect
    </button>
  );
}

const verdicts: Record<string, { tone: "good" | "warn" | "bad" | "neutral"; text: string }> = {
  PASS: { tone: "good", text: "On Google" },
  PARTIAL: { tone: "warn", text: "On Google, with problems" },
  FAIL: { tone: "bad", text: "Not on Google" },
  NEUTRAL: { tone: "neutral", text: "Not on Google" },
  VERDICT_UNSPECIFIED: { tone: "neutral", text: "Unknown" },
};

/** Asks Google whether a page is indexed. */
export function InspectForm({ site, initial = "/", compact = false }: { site: string; initial?: string; compact?: boolean }) {
  const [path, setPath] = useState(initial);
  const [busy, start] = useTransition();
  const [result, setResult] = useState<Inspection | null>(null);
  const [error, setError] = useState("");
  const verdict = result && (verdicts[result.verdict] ?? verdicts.VERDICT_UNSPECIFIED);
  // Not a <form>: this also sits inside the post editor, and forms cannot be nested.
  const ask = () =>
    start(async () => {
      const answer = await inspect(path);
      setError(answer.errors?.[0] ?? "");
      setResult("result" in answer && answer.result ? answer.result : null);
    });

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2.5">
        {!compact && (
          <label className="flex min-w-[240px] flex-1 items-center rounded-lg border border-line bg-surface shadow-xs focus-within:border-red focus-within:ring-3 focus-within:ring-red/20">
            <span className="pl-3.5 text-sm text-muted">{site}</span>
            <input
              aria-label="Page to check"
              value={path}
              onChange={(e) => setPath(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  ask();
                }
              }}
              className={`${inputStyle} !border-0 !pl-0.5 !shadow-none !ring-0`}
            />
          </label>
        )}
        <button type="button" disabled={busy} onClick={ask} className={button.quiet}>
          {busy ? <LoaderCircle aria-hidden className="animate-spin" /> : <ScanSearch aria-hidden />}
          {busy ? "Asking Google…" : "Check in Google"}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm leading-relaxed text-bad-text">
          {error}
        </p>
      )}
      {result && verdict && (
        <div role="status" className="grid gap-2.5 rounded-lg border border-line p-4 text-sm">
          <p className="flex flex-wrap items-center gap-2">
            <Badge tone={verdict.tone}>{verdict.text}</Badge>
            <span className="text-soft">{result.coverage}</span>
          </p>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-soft">
            <dt className="text-muted">Last crawled</dt>
            <dd>{result.lastCrawl ? new Date(result.lastCrawl).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "Never"}</dd>
            {result.crawledAs && (
              <>
                <dt className="text-muted">Crawled as</dt>
                <dd>{result.crawledAs === "MOBILE" ? "Phone" : "Computer"}</dd>
              </>
            )}
            {result.canonical && (
              <>
                <dt className="text-muted">Google’s canonical</dt>
                <dd className="truncate">{result.canonical}</dd>
              </>
            )}
          </dl>
          {result.link && (
            <a href={result.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-medium underline underline-offset-4">
              Open in Search Console <ExternalLink aria-hidden className="size-3.5" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
