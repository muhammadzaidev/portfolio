"use client";

import { useEffect, useRef, useState } from "react";

const MIN_MS = 1100; // long enough to see the screen flood
const MAX_MS = 5000; // never hold a visitor on a slow connection longer than this

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const pageLoaded = () =>
  new Promise<void>((resolve) => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", () => resolve(), { once: true });
  });

/**
 * Red water floods the screen while the page loads, then lifts away like a
 * curtain. The level (--level, 0 to 1) waits just below the top until
 * everything has really loaded. The hero animations wait for it too, and
 * globals.css hides it after 8 seconds even if this script never runs.
 */
export function Preloader({ word, role }: { word: string; role: string }) {
  const [loading, setLoading] = useState(true);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = root.current;
    if (!box) return;
    const counters = box.querySelectorAll("[data-count]");
    const start = performance.now();
    let loaded = false;
    let level = 0;
    let last = start;
    let frame = 0;

    Promise.race([Promise.all([pageLoaded(), document.fonts.ready]), wait(MAX_MS)]).then(() => {
      loaded = true;
    });

    function tick(now: number) {
      const t = Math.min(Math.max(now - start, 0) / MIN_MS, 1);
      const goal = (loaded ? 1 : 0.88) * t * t * (3 - 2 * t);
      // Based on time, not frames, so slow devices do not wait longer.
      level += (goal - level) * (1 - Math.exp(-Math.max(now - last, 0) / 95));
      last = now;
      if (goal === 1 && level > 0.99) level = 1;
      box!.style.setProperty("--level", level.toFixed(4));
      for (const counter of counters) counter.textContent = String(Math.round(level * 100));
      if (level === 1) setLoading(false);
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      ref={root}
      className="preloader fixed inset-0 z-50 bg-ink"
      data-loading={loading ? "" : undefined}
      data-lenis-prevent
    >
      <p role="status" className="sr-only">
        {loading ? "Loading" : ""}
      </p>
      {/* The same face twice: dry, and under water. The wave decides which one shows. */}
      <Face word={word} role={role} className="text-fg" />
      <Face word={word} role={role} className="preloader-water bg-red text-onred" />
      <span aria-hidden className="preloader-edge absolute inset-x-0 top-full h-[60px]" />
    </div>
  );
}

function Face({ word, role, className }: { word: string; role: string; className: string }) {
  // Longer names get smaller letters, so the word always fits.
  const size = Math.min(56, 224 / Math.max(word.length, 1));
  return (
    <div aria-hidden className={`absolute inset-0 overflow-clip ${className}`}>
      <p className="absolute inset-0 grid place-items-center font-display font-black leading-none" style={{ fontSize: `min(${size}vw, 78vh)` }}>{word}</p>
      <p className="absolute bottom-6 left-5 font-display text-[clamp(64px,9vw,128px)] font-black leading-[0.8] tabular-nums lg:bottom-10 lg:left-10">
        <span data-count>0</span>
      </p>
      <p className="absolute bottom-6 right-5 max-w-[180px] text-right leading-snug lg:bottom-10 lg:right-10">
        {role}
      </p>
    </div>
  );
}
