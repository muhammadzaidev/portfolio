"use client";

import { ArrowDownRight, ArrowUpRight, Table2 } from "lucide-react";
import { useState, type PointerEvent } from "react";

type MetricKey = "clicks" | "impressions" | "ctr" | "position";
type Totals = Record<MetricKey, number>;
type Day = Totals & { date: string };

const metrics: { key: MetricKey; label: string; format: (value: number) => string; lowerIsBetter?: boolean }[] = [
  { key: "clicks", label: "Clicks", format: (value) => Math.round(value).toLocaleString("en") },
  { key: "impressions", label: "Impressions", format: (value) => Math.round(value).toLocaleString("en") },
  { key: "ctr", label: "Average CTR", format: (value) => `${(value * 100).toFixed(1)}%` },
  { key: "position", label: "Average position", format: (value) => (value ? value.toFixed(1) : "–"), lowerIsBetter: true },
];

const shortDay = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** A round number at or above `value`: 1, 2 or 5 times a power of ten. */
function niceMax(value: number) {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  return ([1, 2, 5, 10].find((step) => step * power >= value) ?? 10) * power;
}

/** Search Console's four numbers as tiles; the chosen tile draws its trend below. */
export function SearchTrend({ totals, previous, daily, days }: { totals: Totals; previous: Totals; daily: Day[]; days: number }) {
  const [chosen, setChosen] = useState<MetricKey>("clicks");
  const metric = metrics.find(({ key }) => key === chosen)!;
  return (
    <div>
      <div role="tablist" aria-label="Measure" className="grid grid-cols-2 gap-px overflow-clip rounded-t-xl border-b border-line bg-line md:grid-cols-4">
        {metrics.map(({ key, label, format, lowerIsBetter }) => {
          const now = totals[key];
          const before = previous[key];
          const change = before ? (now - before) / before : 0;
          const better = lowerIsBetter ? change < 0 : change > 0;
          const shown = key === "position" ? Math.abs(now - before).toFixed(1) : `${Math.abs(change * 100).toFixed(0)}%`;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={chosen === key}
              onClick={() => setChosen(key)}
              className="group relative isolate cursor-pointer bg-surface px-5 py-4 text-left"
            >
              {/* Solid tiles over the grid lines; the tint sits on top */}
              <span aria-hidden className={`absolute inset-0 -z-10 transition ${chosen === key ? "bg-series/7" : "group-hover:bg-fg/3"}`} />
              {chosen === key && <span aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-series" />}
              <span className="block text-sm text-soft">{label}</span>
              <span className="mt-1 block text-[26px] font-semibold leading-tight tracking-tight">{format(now)}</span>
              <span className="mt-1 flex items-center gap-1 text-[13px]">
                {before && Math.abs(change) >= 0.005 ? (
                  <span className={`inline-flex items-center gap-0.5 font-medium ${better ? "text-good-text" : "text-bad-text"}`}>
                    {(lowerIsBetter ? change < 0 : change > 0) ? <ArrowUpRight aria-hidden className="size-3.5" /> : <ArrowDownRight aria-hidden className="size-3.5" />}
                    <span className="sr-only">{better ? "Better by" : "Worse by"} </span>
                    {shown}
                  </span>
                ) : (
                  <span className="text-muted">No change</span>
                )}
                <span className="text-muted">vs previous {days} days</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="p-5">
        <TrendChart key={chosen} daily={daily.map(({ date, ...row }) => ({ date, value: row[chosen] }))} label={metric.label} format={metric.format} inverted={metric.lowerIsBetter} />
      </div>
    </div>
  );
}

function TrendChart({
  daily,
  label,
  format,
  inverted = false,
}: {
  daily: { date: string; value: number }[];
  label: string;
  format: (value: number) => string;
  inverted?: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const values = daily.map(({ value }) => value);
  const present = inverted ? values.filter(Boolean) : values;
  const top = niceMax(Math.max(0, ...present));
  const low = inverted ? Math.max(1, Math.floor(Math.min(...present, top))) : 0;
  const span = top - low || 1;
  // 0 is the top of the plot, 100 the bottom
  const y = (value: number) => (inverted ? ((Math.max(value, low) - low) / span) * 100 : 100 - (value / top) * 100);
  const x = (i: number) => (daily.length > 1 ? (i / (daily.length - 1)) * 100 : 50);
  const points = daily.map(({ value }, i) => (inverted && !value ? "" : `${x(i)},${y(value)}`));
  const line = points.reduce((path, point, i) => (point ? `${path}${!path || !points[i - 1] ? "M" : "L"}${point}` : path), "");
  const area = inverted ? "" : `${line}L100,100L0,100Z`;
  const ticks = [0, 0.5, 1].map((share) => (inverted ? low + span * share : top * (1 - share)));

  function move(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    setHover(Math.max(0, Math.min(daily.length - 1, Math.round(((e.clientX - box.left) / box.width) * (daily.length - 1)))));
  }

  const shown = hover === null ? null : daily[hover];
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-medium">{label} per day</p>
        <button type="button" aria-pressed={table} onClick={() => setTable(!table)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-[13px] text-soft hover:bg-fg/6 hover:text-fg">
          <Table2 aria-hidden className="size-3.5" />
          {table ? "Show chart" : "Show table"}
        </button>
      </div>
      {table ? (
        <div className="max-h-[260px] overflow-y-auto rounded-lg border border-line">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-surface text-left text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Day</th>
                <th className="px-3 py-2 text-right font-medium">{label}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {[...daily].reverse().map(({ date, value }) => (
                <tr key={date}>
                  <td className="px-3 py-1.5">{shortDay(date)}</td>
                  <td className="px-3 py-1.5 text-right tabular-nums">{format(value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
          <div className="relative h-[220px] w-10 text-right text-xs tabular-nums text-muted">
            {ticks.map((tick, i) => (
              <span key={i} className="absolute right-0 -translate-y-1/2" style={{ top: `${i * 50}%` }}>
                {format(tick)}
              </span>
            ))}
          </div>
          <div
            role="img"
            aria-label={`${label} per day, ${daily.length} days. Choose Show table to read every value.`}
            onPointerMove={move}
            onPointerLeave={() => setHover(null)}
            className="relative h-[220px] touch-pan-y"
          >
            {[0, 50].map((top) => (
              <div key={top} className="absolute inset-x-0 border-t border-grid" style={{ top: `${top}%` }} />
            ))}
            <div className="absolute inset-x-0 bottom-0 border-t border-axis" />
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden>
              {area && <path d={area} className="fill-series/10" />}
              <path d={line} fill="none" className="stroke-series" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
            </svg>
            {shown && (
              <>
                <div className="pointer-events-none absolute inset-y-0 border-l border-axis" style={{ left: `${x(hover!)}%` }} />
                {!(inverted && !shown.value) && (
                  <div
                    className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-series"
                    style={{ left: `${x(hover!)}%`, top: `${y(shown.value)}%` }}
                  />
                )}
                <div
                  className="pointer-events-none absolute top-2 z-10 rounded-lg border border-line bg-surface px-3 py-2 text-sm shadow-lg"
                  style={x(hover!) > 60 ? { right: `${100 - x(hover!) + 2}%` } : { left: `${x(hover!) + 2}%` }}
                >
                  <p className="text-muted">{shortDay(shown.date)}</p>
                  <p className="font-semibold tabular-nums">
                    {inverted && !shown.value ? "No data" : format(shown.value)} <span className="font-normal text-soft">{label.toLowerCase()}</span>
                  </p>
                </div>
              </>
            )}
          </div>
          <div />
          <div className="mt-2 flex justify-between text-xs text-muted">
            <span>{daily[0] && shortDay(daily[0].date)}</span>
            <span>{daily.length > 2 && shortDay(daily[Math.floor(daily.length / 2)].date)}</span>
            <span>{daily.at(-1) && shortDay(daily.at(-1)!.date)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
