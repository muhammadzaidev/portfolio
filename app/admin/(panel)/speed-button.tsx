"use client";

import { LoaderCircle, Play } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { runSpeed } from "../actions";
import { button } from "../ui";

/** Starts a PageSpeed test. It takes up to a minute, so it counts the seconds. */
export function SpeedButton({ path, label = "Run test", quiet = false }: { path: string; label?: string; quiet?: boolean }) {
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!busy) return;
    const timer = setInterval(() => setSeconds((now) => now + 1), 1000);
    return () => clearInterval(timer);
  }, [busy]);

  return (
    <span className="inline-grid justify-items-end gap-1.5">
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          setSeconds(0);
          start(async () => {
            const result = await runSpeed(path);
            setError(result.errors?.[0] ?? "");
          });
        }}
        className={quiet ? button.quiet : button.main}
      >
        {busy ? <LoaderCircle aria-hidden className="animate-spin" /> : <Play aria-hidden />}
        {busy ? `Testing… ${seconds}s` : label}
      </button>
      {busy && <span className="text-xs text-muted">Google loads the page on a phone and a computer. This takes about a minute.</span>}
      {error && (
        <span role="alert" className="max-w-[360px] text-right text-sm text-bad-text">
          {error}
        </span>
      )}
    </span>
  );
}
