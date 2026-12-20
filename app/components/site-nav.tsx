"use client";

import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "./theme-toggle";

/** Floating menu. It stays in view and marks the section being read. */
type NavLink = { label: string; href: string };

export function SiteNav({ logo, button, links, start, home = "#top" }: { logo: string; button: string; links: NavLink[]; start: string; home?: string }) {
  const [current, setCurrent] = useState("");
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // A thin line across the middle of the screen: whichever section crosses it is current.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          const href = `#${target.id}`;
          if (isIntersecting) setCurrent(href);
          else setCurrent((now) => (now === href ? "" : now));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const { href } of links) {
      if (!href.startsWith("#") || href === "#") continue;
      const section = document.getElementById(href.slice(1));
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [links]);

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-4 top-4 z-40 mx-auto flex max-w-[960px] items-center justify-between gap-4 rounded-full bg-surface/80 p-2 pl-5 shadow-[0_12px_40px_rgb(0_0_0/var(--shade))] sm:pl-6 backdrop-blur-xl"
    >
      <a href={home} aria-label={`${logo}, back to top`} className="font-display text-2xl font-black leading-none">
        {logo}<span className="text-red">.</span>
      </a>

      <ul className="hidden items-center lg:flex">
        {links.map(({ label, href }) => (
          <li key={href}>
            <a
              href={href}
              aria-current={current === href ? "true" : undefined}
              className="block rounded-full px-4 py-2.5 text-sm text-soft transition hover:text-fg aria-[current]:bg-fg/12 aria-[current]:text-fg whitespace-nowrap"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <a href={start} className="btn px-4 py-2.5 text-sm max-[379px]:hidden sm:px-5">
          {button}
        </a>
        <button
          type="button"
          popoverTarget="menu"
          className="cursor-pointer rounded-full bg-fg/10 px-4 py-2.5 text-sm font-medium lg:hidden"
        >
          Menu
        </button>
      </div>

      <div
        ref={menu}
        id="menu"
        popover="auto"
        data-lenis-prevent
        className="menu-sheet fixed inset-x-3 bottom-auto top-3 m-0 w-auto rounded-[28px] bg-red p-7 text-onred"
      >
        <button
          type="button"
          popoverTarget="menu"
          popoverTargetAction="hide"
          className="ml-auto block cursor-pointer rounded-full bg-black px-4 py-2.5 text-sm font-medium text-white"
        >
          Close
        </button>
        <ul className="mt-4">
          {[...links, { label: "Contact", href: "#contact" }].map(({ label, href }) => (
            <li key={href}>
              <a
                href={href}
                onClick={() => menu.current?.hidePopover()}
                className="block py-1.5 font-display text-6xl font-black uppercase leading-none"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
