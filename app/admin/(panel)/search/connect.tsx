"use client";

import { ArrowRight, FileKey2, LoaderCircle, PlugZap } from "lucide-react";
import Link from "next/link";
import { useActionState, useState } from "react";
import { connectSearchConsole } from "../../actions";
import { button, inputStyle } from "../../ui";

const steps = [
  <>
    Open{" "}
    <a href="https://console.cloud.google.com/apis/library/searchconsole.googleapis.com" target="_blank" rel="noreferrer" className="font-medium text-fg underline underline-offset-4">
      Google Cloud
    </a>
    , create or pick a project, and press <b>Enable</b> on the Google Search Console API.
  </>,
  <>
    Go to <b>IAM &amp; Admin → Service accounts</b>, create one, then open it and choose <b>Keys → Add key → JSON</b>. A .json file downloads.
  </>,
  <>
    In{" "}
    <a href="https://search.google.com/search-console" target="_blank" rel="noreferrer" className="font-medium text-fg underline underline-offset-4">
      Search Console
    </a>
    , open <b>Settings → Users and permissions → Add user</b>. Paste the service account’s email (it ends in iam.gserviceaccount.com) and choose <b>Full</b>.
  </>,
  <>Fill in the property and choose the .json file below, then press Connect.</>,
];

/** How to connect Search Console, and the form that does it. */
export function SearchConnect({ compact = false, property = "" }: { compact?: boolean; property?: string }) {
  const [error, action, busy] = useActionState(connectSearchConsole, "");
  const [key, setKey] = useState("");
  const [file, setFile] = useState("");

  if (compact)
    return (
      <div className="grid justify-items-start gap-4 rounded-xl border border-dashed border-line p-6">
        <span aria-hidden className="grid size-11 place-items-center rounded-full bg-series/12 text-series">
          <PlugZap className="size-5" />
        </span>
        <div>
          <p className="font-medium">Connect Google Search Console</p>
          <p className="mt-1 max-w-[520px] text-sm leading-relaxed text-soft">
            See how many people find your site on Google, what they search for, your position, and whether each page is indexed.
          </p>
        </div>
        <Link href="/admin/search" className={button.main}>
          Set it up <ArrowRight aria-hidden />
        </Link>
      </div>
    );

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <ol className="grid content-start gap-4">
        {steps.map((step, i) => (
          <li key={i} className="flex gap-3.5 leading-relaxed text-soft">
            <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-fg/8 text-sm font-semibold text-fg">
              {i + 1}
            </span>
            <span className="pt-0.5">{step}</span>
          </li>
        ))}
      </ol>

      <form action={action} className="grid content-start gap-5 rounded-xl border border-line bg-ink/50 p-5">
        <label className="grid gap-1.5 text-sm font-medium">
          Property
          <input name="property" required defaultValue={property} placeholder="sc-domain:zaids.dev" className={inputStyle} />
          <span className="font-normal leading-relaxed text-muted">
            For a domain property write <b>sc-domain:</b> and the domain. For a URL prefix property write the full address ending in /.
          </span>
        </label>
        <div className="grid gap-1.5 text-sm font-medium">
          <span id="key-label">Service account key</span>
          <label className={`${button.quiet} justify-start has-focus-visible:ring-3 has-focus-visible:ring-red/30`}>
            <FileKey2 aria-hidden />
            <span className="truncate">{file || "Choose the .json file"}</span>
            <input
              type="file"
              accept="application/json,.json"
              aria-labelledby="key-label"
              className="sr-only"
              onChange={async (e) => {
                const chosen = e.currentTarget.files?.[0];
                if (!chosen) return;
                setFile(chosen.name);
                setKey(await chosen.text());
              }}
            />
          </label>
          <details className="font-normal text-muted">
            <summary className="cursor-pointer">Or paste the file’s text</summary>
            <textarea
              aria-label="Key file text"
              value={key}
              onChange={(e) => {
                setKey(e.target.value);
                setFile("");
              }}
              rows={4}
              spellCheck={false}
              className={`${inputStyle} mt-2 font-mono !text-xs`}
            />
          </details>
          <input type="hidden" name="key" value={key} />
          <span className="font-normal leading-relaxed text-muted">The key stays on your server. It is never shown again or sent to visitors.</span>
        </div>
        <button type="submit" disabled={busy || !key} className={`${button.main} justify-self-start`}>
          {busy ? <LoaderCircle aria-hidden className="animate-spin" /> : <PlugZap aria-hidden />}
          {busy ? "Connecting…" : "Connect"}
        </button>
        <p role="alert" className="text-sm leading-relaxed text-bad-text empty:hidden">
          {error}
        </p>
      </form>
    </div>
  );
}
