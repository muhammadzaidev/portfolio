import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "../../lib/auth";
import { countUnread, readContent } from "../../lib/data";
import { sections } from "../../lib/schema";
import { AdminNav, type NavGroup } from "./admin-nav";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[264px_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
      <Suspense
        fallback={
          <>
            <div className="border-line bg-surface max-lg:hidden lg:row-span-2 lg:h-svh lg:border-r" />
            <div className="h-16 border-b border-line bg-ink/80" />
          </>
        }
      >
        <Menu />
      </Suspense>
      <main className="min-w-0 px-5 pb-40 pt-8 lg:px-10 lg:pt-10">
        <div className="mx-auto max-w-[1180px]">{children}</div>
      </main>
    </div>
  );
}

async function Menu() {
  await requireAdmin();
  const [unread, { maintenance, hero, site }] = await Promise.all([countUnread(), readContent()]);
  const edit = (group: string) => sections.filter((section) => section.group === group).map(({ key, label }) => ({ href: `/admin/edit/${key}`, label, icon: key }));
  const groups: NavGroup[] = [
    {
      title: "Dashboard",
      links: [
        { href: "/admin", label: "Overview", icon: "overview" },
        { href: "/admin/search", label: "Search Console", icon: "search" },
        { href: "/admin/speed", label: "PageSpeed", icon: "speed" },
      ],
    },
    {
      title: "Content",
      links: [
        { href: "/admin/posts", label: "Blog posts", icon: "posts" },
        { href: "/admin/messages", label: "Messages", icon: "messages", count: unread },
        { href: "/admin/media", label: "Pictures", icon: "media" },
      ],
    },
    { title: "Home page", links: edit("Home page") },
    { title: "Settings", links: edit("Settings").map((link) => (link.icon === "maintenance" && maintenance.on ? { ...link, flag: "On" } : link)) },
  ];
  return <AdminNav groups={groups} name={`${hero.firstName} ${hero.lastName}`.trim()} logo={site.logo} />;
}
