import { notFound } from "next/navigation";
import { requireAdmin } from "../../../../lib/auth";
import { readContent, readMedia, readPost } from "../../../../lib/data";
import { readConnection } from "../../../../lib/google";
import { PostEditor } from "./post-editor";

export default async function PostPage({ params }: PageProps<"/admin/posts/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const [post, media, { contact, seo }, connection] = await Promise.all([id === "new" ? null : readPost(id), readMedia(), readContent(), readConnection()]);
  if (post === undefined) notFound();
  // Today where the author is, as YYYY-MM-DD
  const today = new Date().toLocaleDateString("en-CA", { timeZone: contact.timeZone });
  return <PostEditor key={id} post={post} today={today} media={media} site={seo.siteUrl} author={seo.author} searchConnected={Boolean(connection)} />;
}
