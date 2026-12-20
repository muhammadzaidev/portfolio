import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Article } from "../../components/article";
import { BlogShell, PostCard, formatDay } from "../../components/blog";
import { getContent, getPosts } from "../../lib/data";
import { postStats } from "../../lib/seo";

// Drawn on every visit, from cached posts. A stored page could keep saying "not found"
// after a post is published, if somebody opened its address at that moment.
export const instant = false;

async function findPost(slug: string) {
  await connection();
  return (await getPosts()).find((post) => post.slug === slug);
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await findPost((await params).slug);
  if (!post) return { title: "Post not found" };
  const { seo } = await getContent();
  const title = post.seo_title || post.title;
  const description = post.seo_description || post.excerpt || undefined;
  const picture = post.social_image || post.cover;
  const images = picture ? [{ url: picture, alt: post.cover_alt || title }] : undefined;
  return {
    title,
    description,
    alternates: { canonical: post.canonical || `/blog/${post.slug}` },
    robots: post.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "article",
      url: `/blog/${post.slug}`,
      title,
      description,
      publishedTime: post.published_on,
      modifiedTime: post.updated_at,
      authors: [seo.author],
      tags: post.tags,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = await findPost(slug);
  if (!post) notFound();
  const [content, posts] = await Promise.all([getContent(), getPosts()]);
  const others = posts.filter(({ id }) => id !== post.id).slice(0, 3);
  const { seo } = content;
  const address = `${seo.siteUrl}/blog/${post.slug}`;
  const { words, minutes } = postStats(post.body);
  const picture = post.social_image || post.cover;
  // Tells Google what the page is: an article, its author and dates, and where it sits on the site.
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.seo_title || post.title,
      description: post.seo_description || post.excerpt || undefined,
      image: picture ? [new URL(picture, seo.siteUrl).href] : undefined,
      datePublished: post.published_on,
      dateModified: post.updated_at,
      author: { "@type": "Person", name: seo.author, url: seo.siteUrl },
      publisher: { "@type": "Person", name: seo.author, url: seo.siteUrl },
      mainEntityOfPage: { "@type": "WebPage", "@id": address },
      keywords: post.tags.length ? post.tags.join(", ") : undefined,
      wordCount: words,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: seo.siteUrl },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${seo.siteUrl}/blog` },
        { "@type": "ListItem", position: 3, name: post.title, item: address },
      ],
    },
  ];

  return (
    <BlogShell content={content}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      <main className="pb-12 pt-36 lg:pt-44">
        <article className="shell">
          <header className="mx-auto max-w-[920px]">
            <a href="/blog" className="underline decoration-red decoration-2 underline-offset-8 transition hover:text-red">
              All posts
            </a>
            <h1 className="mt-8 text-balance text-[clamp(38px,5.6vw,76px)] font-semibold leading-[1.04] tracking-[-0.035em]">{post.title}</h1>
            {post.excerpt && <p className="mt-6 text-xl leading-relaxed text-soft lg:text-2xl">{post.excerpt}</p>}
            <p className="mt-6 flex flex-wrap gap-x-3 text-soft">
              <span>{seo.author}</span>
              <span aria-hidden>·</span>
              <time dateTime={post.published_on}>{formatDay(post.published_on)}</time>
              <span aria-hidden>·</span>
              <span>{minutes} min read</span>
            </p>
          </header>
          {post.cover && (
            <div className="relative mx-auto mt-12 aspect-[16/9] max-w-[1200px] overflow-clip rounded-[28px] bg-surface lg:rounded-[40px]">
              <Image src={post.cover} alt={post.cover_alt} fill preload sizes="(min-width: 1280px) 1200px, 94vw" className="object-cover" />
            </div>
          )}
          <div className="mx-auto mt-14 max-w-[720px]">
            <Article body={post.body} />
            {post.tags.length > 0 && (
              <ul aria-label="Tags" className="mt-12 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <li key={tag} className="rounded-full border border-line px-3.5 py-1 text-sm text-soft">
                    {tag}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </article>

        {others.length > 0 && (
          <section className="shell mt-28">
            <h2 className="font-display text-[clamp(52px,6.4vw,96px)] font-black uppercase leading-[0.9]">
              Read <span className="text-red">next</span>
            </h2>
            <ul className="mt-10 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {others.map((other) => (
                <li key={other.id}>
                  <PostCard post={other} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </BlogShell>
  );
}
