import { notFound } from "next/navigation";
import { requireAdmin } from "../../../../lib/auth";
import { readContent, readMedia } from "../../../../lib/data";
import { findSection } from "../../../../lib/schema";
import { PageHeading } from "../../../ui";
import { Editor } from "./editor";

export default async function EditPage({ params }: PageProps<"/admin/edit/[section]">) {
  await requireAdmin();
  const section = findSection((await params).section);
  if (!section) notFound();
  const [content, media] = await Promise.all([readContent(), readMedia()]);
  return (
    <>
      <PageHeading title={section.label} about={section.about} />
      <Editor key={section.key} section={section} saved={content[section.key]} media={media} />
    </>
  );
}
