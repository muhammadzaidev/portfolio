import { StatusIcon } from "../ui";

type Level = "good" | "warn" | "bad";

/** Lighthouse's bands: 90 and up is good, 50 to 89 needs work, below 50 is poor. */
export const scoreLevel = (score: number): Level => (score >= 90 ? "good" : score >= 50 ? "warn" : "bad");
const levelName: Record<Level, string> = { good: "Good", warn: "Needs work", bad: "Poor" };
const fill: Record<Level, string> = { good: "bg-good", warn: "bg-warn", bad: "bg-bad" };
const track: Record<Level, string> = { good: "bg-good/15", warn: "bg-warn/20", bad: "bg-bad/15" };

/** One ratio against its limit: the bar's fill carries the state, its track is a lighter step of the same colour. */
export function Meter({ value, max = 100, level, label }: { value: number; max?: number; level: Level; label: string }) {
  const share = Math.max(0, Math.min(1, value / max));
  return (
    <div role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className={`h-2 overflow-clip rounded-full ${track[level]}`}>
      <div className={`h-full rounded-full ${fill[level]}`} style={{ width: `${share * 100}%` }} />
    </div>
  );
}

/** A Lighthouse score, its band in words and an icon, and a meter. */
export function Score({ label, score }: { label: string; score: number | null }) {
  if (score === null)
    return (
      <div>
        <p className="text-sm text-muted">{label}</p>
        <p className="mt-1 text-[28px] font-semibold leading-none">–</p>
      </div>
    );
  const level = scoreLevel(score);
  return (
    <div className="grid gap-2">
      <p className="text-sm text-soft">{label}</p>
      <p className="flex items-baseline gap-2">
        <span className="text-[30px] font-semibold leading-none tracking-tight">{score}</span>
        <span className="inline-flex items-center gap-1 text-[13px] font-medium text-soft">
          <StatusIcon status={level} className="size-3.5" />
          {levelName[level]}
        </span>
      </p>
      <Meter value={score} level={level} label={`${label}: ${score} of 100`} />
    </div>
  );
}

/** Ranked bars for a list of named amounts, one colour, largest first. */
export function RankedBars({ rows, format = (value: number) => value.toLocaleString("en") }: { rows: { name: string; value: number; note?: string }[]; format?: (value: number) => string }) {
  const max = Math.max(1, ...rows.map(({ value }) => value));
  return (
    <ul className="grid gap-3">
      {rows.map(({ name, value, note }) => (
        <li key={name} className="grid gap-1.5">
          <p className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate">{name}</span>
            <span className="shrink-0 tabular-nums text-soft">
              {format(value)}
              {note && <span className="text-muted"> · {note}</span>}
            </span>
          </p>
          <div className="h-2 rounded-full bg-fg/6">
            <div className="h-full rounded-full bg-series" style={{ width: `${Math.max(1.5, (value / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
