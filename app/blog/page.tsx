import type { Metadata } from "next";
import { BlogShell, PostCard } from "../components/blog";
import { getContent, getPosts } from "../lib/data";

export async function generateMetadata(): Promise<Metadata> {
  const { blog } = await getContent();
  return { title: "Blog", description: blog.intro || undefined, alternates: { canonical: "/blog" } };
}

export default async function BlogPage() {
  const [content, posts] = await Promise.all([getContent(), getPosts()]);
  const { heading, headingRed, intro } = content.blog;
  return (
    <BlogShell content={content}>
      <main className="shell min-h-[70svh] pb-12 pt-36 lg:pt-44">
        <h1 className="font-display text-[clamp(64px,12vw,190px)] font-black uppercase leading-[0.88]">
          {heading} <span className="text-red">{headingRed}</span>
        </h1>
        {intro && <p className="mt-7 max-w-[560px] text-xl leading-relaxed text-soft">{intro}</p>}
        {posts.length ? (
          <ul className="mt-16 grid gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <li key={post.id}>
                <PostCard post={post} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-16 text-xl">The first post is on its way.</p>
        )}
      </main>
    </BlogShell>
  );
}
