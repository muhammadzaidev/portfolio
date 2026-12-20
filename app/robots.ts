import type { MetadataRoute } from "next";
import { getContent } from "./lib/data";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { seo } = await getContent();
  return {
    rules: seo.index ? { userAgent: "*", disallow: ["/admin", "/api"] } : { userAgent: "*", disallow: "/" },
    sitemap: `${seo.siteUrl}/sitemap.xml`,
  };
}
