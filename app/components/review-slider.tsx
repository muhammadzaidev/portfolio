"use client";

import { useRef } from "react";
import type { Content } from "../content";
import { Icon } from "./svg-icons";

export function ReviewSlider({ reviews }: { reviews: Content["reviews"]["items"] }) {
  const track = useRef<HTMLDivElement>(null);

  // Move by one card, wrapping round at either end.
  function move(direction: 1 | -1) {
    const el = track.current;
    if (!el) return;
    const [first, second] = el.children as unknown as HTMLElement[];
    if (!second) return;
    const step = second.offsetLeft - first.offsetLeft;
    const max = el.scrollWidth - el.clientWidth;
    const atEdge = direction === 1 ? el.scrollLeft >= max - 5 : el.scrollLeft <= 5;
    const left = atEdge ? (direction === 1 ? 0 : max) : el.scrollLeft + direction * step;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <div className="reveal">
      <div
        ref={track}
        role="region"
        aria-label="Client reviews"
        tabIndex={0}
        className="full-track relative mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto [scrollbar-width:none] lg:mt-20"
      >
        {reviews.map(({ name, text, stars }, i) => (
          <figure
            key={i}
            className="flex w-[86vw] max-w-[600px] shrink-0 snap-start flex-col rounded-[28px] bg-surface p-8 lg:rounded-[40px] lg:p-11"
          >
            <blockquote className="text-lg leading-relaxed tracking-tight lg:text-[22px] lg:leading-[1.5]">{text}</blockquote>
            <figcaption className="mt-auto flex items-center justify-between gap-4 pt-10">
              <span className="font-semibold">{name}</span>
              <span role="img" aria-label={`${stars} out of 5 stars`} className="text-sm tracking-widest text-red">
                {"★".repeat(Number(stars))}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="shell mt-8 flex gap-3">
        <button type="button" aria-label="Previous review" onClick={() => move(-1)} className={button}>
          <Icon name="arrow" className="size-5 rotate-180" />
        </button>
        <button type="button" aria-label="Next review" onClick={() => move(1)} className={button}>
          <Icon name="arrow" />
        </button>
      </div>
    </div>
  );
}

const button =
  "grid size-16 cursor-pointer place-items-center rounded-full bg-surface transition hover:bg-red hover:text-onred";
