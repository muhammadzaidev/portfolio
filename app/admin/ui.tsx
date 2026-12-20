import { CircleAlert, CircleCheck, CircleX, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

export const inputStyle =
  "w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-[15px] font-normal text-fg shadow-xs transition placeholder:text-muted hover:border-fg/30 focus:border-red focus:outline-none focus:ring-3 focus:ring-red/20 disabled:opacity-60";

const base =
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg text-[15px] font-medium transition disabled:cursor-default disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0";
export const button = {
  main: `${base} bg-red px-4 py-2.5 text-onred shadow-xs hover:enabled:brightness-110`,
  quiet: `${base} border border-line bg-surface px-4 py-2.5 text-fg shadow-xs hover:enabled:bg-fg/5`,
  ghost: `${base} px-3 py-2 text-soft hover:enabled:bg-fg/6 hover:enabled:text-fg`,
  small: `${base} border border-line bg-surface px-2.5 py-1.5 !text-sm shadow-xs hover:enabled:bg-fg/5 disabled:opacity-35`,
  danger: `${base} border border-line bg-surface px-4 py-2.5 text-bad-text shadow-xs hover:enabled:border-bad hover:enabled:bg-bad/8`,
};

/** Small uppercase label above a group of things. */
export const overline = "text-xs font-semibold uppercase tracking-[0.08em] text-muted";

export function PageHeading({ title, about, children }: { title: string; about?: ReactNode; children?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em]">{title}</h1>
        {about && <p className="mt-1.5 max-w-[620px] leading-relaxed text-soft">{about}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </header>
  );
}

export function Card({
  title,
  about,
  action,
  children,
  className = "",
  pad = true,
}: {
  title?: ReactNode;
  about?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
  className?: string;
  pad?: boolean;
}) {
  return (
    <section className={`min-w-0 rounded-xl border border-line bg-surface shadow-xs ${className}`}>
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-4.5">
          <div className="min-w-0">
            {title && <h2 className="font-semibold tracking-tight">{title}</h2>}
            {about && <p className="mt-0.5 text-sm leading-relaxed text-muted">{about}</p>}
          </div>
          {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
        </div>
      )}
      <div className={pad ? "p-5" : title || action ? "pt-3" : ""}>{children}</div>
    </section>
  );
}

type Tone = "good" | "warn" | "bad" | "neutral" | "accent";

const toneStyle: Record<Tone, string> = {
  good: "bg-good/12 text-good-text",
  warn: "bg-warn/18 text-warn-text",
  bad: "bg-bad/12 text-bad-text",
  neutral: "bg-fg/7 text-soft",
  accent: "bg-red/12 text-fg",
};

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[13px] font-medium ${toneStyle[tone]}`}>
      {tone !== "neutral" && tone !== "accent" && <StatusIcon status={tone} className="size-3.5" />}
      {children}
    </span>
  );
}

/** Status is never shown by colour alone: every status colour comes with its own icon. */
export function StatusIcon({ status, className = "size-4" }: { status: "good" | "warn" | "bad" | "info"; className?: string }) {
  if (status === "good") return <CircleCheck aria-hidden className={`${className} shrink-0 text-good`} />;
  if (status === "warn") return <TriangleAlert aria-hidden className={`${className} shrink-0 text-warn`} />;
  if (status === "bad") return <CircleX aria-hidden className={`${className} shrink-0 text-bad`} />;
  return <CircleAlert aria-hidden className={`${className} shrink-0 text-muted`} />;
}

export function Errors({ errors }: { errors: string[] }) {
  if (!errors.length) return null;
  return (
    <div role="alert" className="flex gap-3 rounded-xl border border-bad/40 bg-bad/6 px-4 py-3.5">
      <CircleX aria-hidden className="mt-0.5 size-5 shrink-0 text-bad" />
      <div>
        <p className="font-medium">Not saved yet:</p>
        <ul className="mt-1 list-disc pl-5 leading-relaxed">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Notice({ tone = "warn", children }: { tone?: "good" | "warn" | "bad" | "info"; children: ReactNode }) {
  const border = { good: "border-good/40 bg-good/6", warn: "border-warn/50 bg-warn/8", bad: "border-bad/40 bg-bad/6", info: "border-line bg-surface" }[tone];
  return (
    <div className={`flex gap-3 rounded-xl border px-4 py-3.5 leading-relaxed ${border}`}>
      <StatusIcon status={tone} className="mt-0.5 size-5" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function Empty({ icon, title, children }: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="grid justify-items-center gap-2 rounded-xl border border-dashed border-line px-6 py-12 text-center">
      {icon && <span className="mb-1 grid size-11 place-items-center rounded-full bg-fg/6 text-soft [&_svg]:size-5">{icon}</span>}
      <p className="font-medium">{title}</p>
      {children && <div className="max-w-[420px] text-sm leading-relaxed text-muted">{children}</div>}
    </div>
  );
}

/** Numbers such as 1,284 or 12.9K. */
export const compact = (value: number) =>
  value >= 10_000 ? new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(value) : value.toLocaleString("en");

/** "3 hours ago", counted from the moment of the request. */
export function ago(time: string) {
  const seconds = Math.max(0, (Date.now() - Date.parse(time)) / 1000);
  const units: [number, string][] = [
    [86_400, "day"],
    [3_600, "hour"],
    [60, "minute"],
  ];
  for (const [size, name] of units) if (seconds >= size) return `${Math.floor(seconds / size)} ${name}${Math.floor(seconds / size) === 1 ? "" : "s"} ago`;
  return "just now";
}
