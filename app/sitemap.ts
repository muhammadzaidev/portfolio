import type { MetadataRoute } from "next";
import { getContent, getPosts } from "./lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ seo }, posts] = await Promise.all([getContent(), getPosts()]);
  if (!seo.index) return [];
  // Posts hidden from search engines, or first published elsewhere, are left out.
  const listed = posts.filter(({ noindex, canonical }) => !noindex && !canonical);
  return [
    { url: seo.siteUrl, changeFrequency: "monthly", priority: 1 },
    ...(posts.length ? [{ url: `${seo.siteUrl}/blog`, lastModified: posts[0].updated_at, changeFrequency: "weekly" as const, priority: 0.8 }] : []),
    ...listed.map(({ slug, updated_at }) => ({ url: `${seo.siteUrl}/blog/${slug}`, lastModified: updated_at, priority: 0.7 })),
  ];
}
