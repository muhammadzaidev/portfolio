import Image from "next/image";
import type { ReactNode } from "react";
import type { Content } from "../content";
import type { Post } from "../lib/data";
import { fromElsewhere, menuLinks, startLink } from "../lib/links";
import { Footer } from "./footer";
import { SiteGate } from "./site-gate";
import { SiteNav } from "./site-nav";

export const formatDay = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function PostCard({ post }: { post: Post }) {
  return (
    <a href={`/blog/${post.slug}`} className="group block">
      <span className="relative block aspect-[4/3] overflow-clip rounded-[28px] bg-red">
        {post.cover ? (
          <Image
            src={post.cover}
            alt=""
            fill
            sizes="(min-width: 1024px) 440px, (min-width: 768px) 50vw, 92vw"
            className="object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <span aria-hidden className="absolute inset-0 overflow-clip p-6 font-display text-[64px] font-black uppercase leading-[0.86] text-onred">
            {post.title}
          </span>
        )}
      </span>
      <time dateTime={post.published_on} className="mt-5 block text-soft">
        {formatDay(post.published_on)}
      </time>
      <h3 className="mt-1.5 text-2xl font-semibold leading-tight tracking-tight transition group-hover:text-red">{post.title}</h3>
      {post.excerpt && <p className="mt-2 line-clamp-3 leading-relaxed text-soft">{post.excerpt}</p>}
    </a>
  );
}

/** The menu and footer around the blog pages. */
export function BlogShell({ content, children }: { content: Content; children: ReactNode }) {
  const { site, contact } = content;
  const links = menuLinks(content, true).map(({ label, href }) => ({ label, href: fromElsewhere(href) }));
  return (
    <SiteGate>
      <div id="top" />
      <SiteNav logo={site.logo} button={site.button} links={links} start={fromElsewhere(startLink(content))} home="/" />
      {children}
      <Footer contact={contact} />
    </SiteGate>
  );
}
