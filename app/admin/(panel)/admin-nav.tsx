"use client";

import {
  Bot,
  BriefcaseBusiness,
  Building2,
  ChartNoAxesCombined,
  ClipboardList,
  ExternalLink,
  FileText,
  Gauge,
  HandHeart,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LayoutList,
  Layers,
  LogOut,
  Menu as MenuIcon,
  MessageCircleQuestion,
  Newspaper,
  Palette,
  PanelTop,
  Route,
  Search,
  Sparkles,
  Star,
  UserRound,
  Wrench,
  X,
  Contact,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeToggle } from "../../components/theme-toggle";
import { logout } from "../actions";

export type NavLink = { href: string; label: string; icon: string; count?: number; flag?: string };
export type NavGroup = { title: string; links: NavLink[] };

const icons: Record<string, LucideIcon> = {
  overview: LayoutDashboard,
  search: ChartNoAxesCombined,
  speed: Gauge,
  posts: FileText,
  messages: Inbox,
  media: ImageIcon,
  hero: PanelTop,
  about: UserRound,
  projects: BriefcaseBusiness,
  experience: Building2,
  services: Layers,
  process: Route,
  why: Sparkles,
  reviews: Star,
  faq: MessageCircleQuestion,
  form: ClipboardList,
  contact: Contact,
  blog: Newspaper,
  layout: LayoutList,
  appearance: Palette,
  seo: Search,
  site: HandHeart,
  chat: Bot,
  maintenance: Wrench,
};

export function AdminNav({ groups, name, logo }: { groups: NavGroup[]; name: string; logo: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const isCurrent = (href: string) => (href === "/admin" ? path === href : path === href || path.startsWith(`${href}/`));
  const current = groups.flatMap(({ title, links }) => links.map((link) => ({ ...link, group: title }))).find(({ href }) => isCurrent(href));

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {open && <div aria-hidden onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden" />}
      <aside
        className={`${open ? "max-lg:translate-x-0" : "max-lg:-translate-x-full"} fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-line bg-surface transition-transform max-lg:shadow-2xl lg:sticky lg:top-0 lg:row-span-2 lg:h-svh lg:w-auto`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line px-5">
          <Link href="/admin" onClick={() => setOpen(false)} className="flex items-center gap-2.5">
            <span aria-hidden className="grid size-8 place-items-center rounded-lg bg-red font-display text-lg font-black text-onred">
              {logo.slice(0, 1)}
            </span>
            <span className="leading-tight">
              <span className="block font-semibold tracking-tight">{logo}.</span>
              <span className="block text-xs text-muted">Admin panel</span>
            </span>
          </Link>
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="grid size-9 cursor-pointer place-items-center rounded-lg hover:bg-fg/6 lg:hidden">
            <X aria-hidden className="size-5" />
          </button>
        </div>

        <nav aria-label="Admin" className="flex-1 overflow-y-auto overscroll-contain px-3 pb-4">
          {groups.map(({ title, links }) => (
            <div key={title} className="mt-5">
              <h2 className="px-3 pb-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-muted">{title}</h2>
              <ul className="grid gap-0.5">
                {links.map(({ href, label, icon, count, flag }) => {
                  const Icon = icons[icon] ?? Layers;
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        onClick={() => setOpen(false)}
                        aria-current={isCurrent(href) ? "page" : undefined}
                        className="group flex items-center gap-3 rounded-lg px-3 py-[7px] text-[15px] text-soft transition hover:bg-fg/5 hover:text-fg aria-[current]:bg-red/10 aria-[current]:font-medium aria-[current]:text-fg"
                      >
                        <Icon aria-hidden className="size-[18px] shrink-0 text-muted transition group-hover:text-fg group-aria-[current]:text-red" />
                        <span className="flex-1 truncate">{label}</span>
                        {!!count && (
                          <span className="rounded-full bg-red px-2 text-xs font-semibold leading-5 text-onred">
                            {count}
                            <span className="sr-only"> unread</span>
                          </span>
                        )}
                        {flag && <span className="rounded-full bg-warn/20 px-2 text-xs font-semibold leading-5 text-warn-text">{flag}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="flex items-center gap-3 border-t border-line p-4">
          <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-fg/8 text-sm font-semibold">
            {initials}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{name}</span>
            <span className="block text-xs text-muted">Administrator</span>
          </span>
          <form action={logout}>
            <button type="submit" title="Sign out" className="grid size-9 cursor-pointer place-items-center rounded-lg text-soft hover:bg-fg/6 hover:text-fg">
              <LogOut aria-hidden className="size-[18px]" />
              <span className="sr-only">Sign out</span>
            </button>
          </form>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-ink/85 px-5 backdrop-blur-md lg:px-10">
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className="grid size-9 cursor-pointer place-items-center rounded-lg border border-line bg-surface lg:hidden"
        >
          <MenuIcon aria-hidden className="size-5" />
        </button>
        <p className="min-w-0 truncate text-sm">
          <span className="text-muted max-sm:hidden">{current?.group ?? "Admin"}</span>
          <span aria-hidden className="mx-2 text-muted max-sm:hidden">
            /
          </span>
          <span className="font-medium">{current?.label ?? "Admin"}</span>
        </p>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <a
            href="/"
            target="_blank"
            className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium shadow-xs transition hover:bg-fg/5"
          >
            <ExternalLink aria-hidden className="size-4" />
            <span className="max-sm:hidden">View site</span>
            <span className="sr-only sm:hidden">View site</span>
          </a>
        </div>
      </header>
    </>
  );
}

