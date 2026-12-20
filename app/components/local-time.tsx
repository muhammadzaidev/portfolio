"use client";

import { useMemo, useSyncExternalStore } from "react";

function subscribe(tick: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  // Waits for the start of the next second, so the clock never drifts or skips.
  const next = () => {
    timer = setTimeout(() => {
      tick();
      next();
    }, 1000 - (Date.now() % 1000));
  };
  next();
  return () => clearTimeout(timer);
}

/** The time where Zaid is, whatever the visitor's own time zone. */
export function LocalTime({ timeZone, className = "" }: { timeZone: string; className?: string }) {
  const clock = useMemo(
    () => new Intl.DateTimeFormat("en-US", { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit" }),
    [timeZone],
  );
  const time = useSyncExternalStore(
    subscribe,
    () => clock.format(new Date()),
    () => "--:--:-- --", // the server cannot know when the page will be read
  );
  return <span className={`local-time whitespace-nowrap tabular-nums ${className}`}>{time}</span>;
}
