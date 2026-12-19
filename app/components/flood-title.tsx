"use client";

import { useEffect, useRef } from "react";

/** A wave 2000 wide that repeats every 500, so sliding it by 500 loops cleanly. */
const wave = (height: number) =>
  `M0 0Q125 ${-height} 250 0T500 0T750 0T1000 0T1250 0T1500 0T1750 0T2000 0V520H0Z`;

const POINTS = 80; // columns of water across the word
const STEP_MS = 1000 / 60;

/**
 * The giant background word, filling with red liquid that ripples when the
 * pointer moves through it. It is decoration, so screen readers skip it.
 * The filling itself lives in globals.css; this only moves the surface.
 */
export function FloodTitle({ text, className = "" }: { text: string; className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const surface = useRef<SVGPathElement>(null);

  useEffect(() => {
    const box = svg.current;
    const path = surface.current;
    if (!box || !path || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const height = new Float32Array(POINTS + 1);
    const speed = new Float32Array(POINTS + 1);
    let frame = 0;
    let last = 0;
    let owed = 0;

    // Each column is a spring that also pulls on its neighbours.
    function step() {
      for (let i = 0; i <= POINTS; i++) {
        const left = height[Math.max(i - 1, 0)];
        const right = height[Math.min(i + 1, POINTS)];
        speed[i] = (speed[i] - 0.012 * height[i] + 0.22 * (left + right - 2 * height[i])) * 0.975;
      }
      for (let i = 0; i <= POINTS; i++) {
        height[i] = Math.max(-55, Math.min(55, height[i] + speed[i]));
      }
    }

    function draw(now: number) {
      owed = Math.min(owed + now - (last || now), 60);
      last = now;
      for (; owed >= STEP_MS; owed -= STEP_MS) step();
      let d = "";
      for (let i = 0; i <= POINTS; i++) {
        const x = (i / POINTS) * 1000;
        const swell = 16 * Math.sin((x / 500 + now / 4000) * Math.PI * 2);
        d += `${i ? "L" : "M"}${x} ${(swell + height[i]).toFixed(1)}`;
      }
      path!.setAttribute("d", `${d}V520H0Z`);
      frame = requestAnimationFrame(draw);
    }

    function splash(e: PointerEvent) {
      const r = box!.getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom) return;
      const at = ((e.clientX - r.left) / r.width) * POINTS;
      const force = Math.min(Math.hypot(e.movementX, e.movementY), 50) * 0.09;
      for (let i = 0; i <= POINTS; i++) speed[i] -= force * Math.exp(-((i - at) ** 2) / 14);
    }

    // Only simulate while the title is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    path.classList.remove("flood-wave");
    observer.observe(box);
    window.addEventListener("pointermove", splash, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", splash);
    };
  }, []);

  const letters = {
    x: 0,
    y: 209,
    fontSize: 260,
    textLength: 1000,
    lengthAdjust: "spacingAndGlyphs",
    transform: "scale(1 2.05)",
  } as const;

  return (
    <svg ref={svg} aria-hidden viewBox="0 0 1000 440" className={`font-display font-black ${className}`}>
      <defs>
        <clipPath id="flood-letters">
          <text {...letters}>{text}</text>
        </clipPath>
        <linearGradient id="flood-liquid" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="400">
          <stop offset="0" style={{ stopColor: "var(--water-1)" }} />
          <stop offset="0.5" style={{ stopColor: "var(--water-2)" }} />
          <stop offset="1" style={{ stopColor: "var(--water-3)" }} />
        </linearGradient>
      </defs>

      {/* The empty letters */}
      <text {...letters} className="fill-(--vessel)">
        {text}
      </text>

      {/* The liquid, only visible inside the letters */}
      <g clipPath="url(#flood-letters)">
        <g className="flood-level">
          <path className="flood-wave-back fill-(--water-back)" d={wave(60)} />
          <path ref={surface} className="flood-surface flood-wave" d={wave(38)} fill="url(#flood-liquid)" />
        </g>
      </g>
    </svg>
  );
}
